import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface PromptPack {
  title: string;
  title_ar: string;
  description: string;
  description_ar: string;
  source_url: string;
  prompts: {
    title: string;
    title_ar: string;
    content: string;
    content_ar: string;
    sub_category: string;
    use_case: string;
    use_case_ar: string;
  }[];
}

async function scrapeWithFirecrawl(url: string, apiKey: string): Promise<{ markdown: string; links: string[] }> {
  try {
    const response = await fetch('https://api.firecrawl.dev/v1/scrape', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        url,
        formats: ['markdown', 'links'],
        onlyMainContent: true,
        waitFor: 2000,
      }),
    });

    const data = await response.json();
    
    if (!response.ok || !data.success) {
      console.error('Scrape failed for:', url);
      return { markdown: '', links: [] };
    }

    return {
      markdown: data.data?.markdown || '',
      links: data.data?.links || [],
    };
  } catch (e) {
    console.error('Scrape error:', e);
    return { markdown: '', links: [] };
  }
}

async function extractPromptsWithAI(markdown: string, packTitle: string, apiKey: string): Promise<any[]> {
  try {
    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          {
            role: 'system',
            content: `You are an expert at extracting prompts from web content. 
Extract ALL individual prompts from the provided content.
Each prompt should have both English and Arabic translations.
Be thorough and extract every single prompt you can find.`
          },
          {
            role: 'user',
            content: `Extract ALL prompts from this "${packTitle}" content:

${markdown.substring(0, 15000)}

Return JSON array:
{
  "prompts": [
    {
      "title": "Short title",
      "title_ar": "عنوان قصير",
      "content": "The full prompt content exactly as written",
      "content_ar": "محتوى الأمر بالعربية",
      "sub_category": "Category",
      "use_case": "When to use",
      "use_case_ar": "متى يستخدم"
    }
  ]
}

Extract EVERY prompt. Do not skip any.`
          }
        ],
        temperature: 0.2,
        max_tokens: 8000,
      }),
    });

    if (!response.ok) {
      console.error('AI extraction failed');
      return [];
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '';
    
    const jsonMatch = content.match(/\{[\s\S]*"prompts"[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return parsed.prompts || [];
    }
    
    return [];
  } catch (e) {
    console.error('Error extracting prompts:', e);
    return [];
  }
}

async function processPacksInBackground(
  packInfoList: any[], 
  FIRECRAWL_API_KEY: string, 
  LOVABLE_API_KEY: string,
  supabase: any
) {
  console.log(`Starting background processing of ${packInfoList.length} packs...`);
  
  let newRecords = 0;
  let updatedRecords = 0;
  let totalPrompts = 0;

  for (const packInfo of packInfoList) {
    if (!packInfo.url) continue;
    
    try {
      console.log(`Processing pack: ${packInfo.title}`);
      
      const packPage = await scrapeWithFirecrawl(packInfo.url, FIRECRAWL_API_KEY);
      
      if (!packPage.markdown) {
        console.log(`No content for: ${packInfo.title}`);
        continue;
      }

      console.log(`Extracting prompts from: ${packInfo.title}`);
      const prompts = await extractPromptsWithAI(packPage.markdown, packInfo.title, LOVABLE_API_KEY);
      console.log(`Got ${prompts.length} prompts from ${packInfo.title}`);

      // Check if pack exists
      const { data: existingPack } = await supabase
        .from('prompt_packs')
        .select('id')
        .eq('source_url', packInfo.url)
        .maybeSingle();

      let packId: string;

      if (existingPack) {
        const { data: updated, error } = await supabase
          .from('prompt_packs')
          .update({
            title: packInfo.title,
            title_ar: packInfo.title_ar,
            description: packInfo.description,
            description_ar: packInfo.description_ar,
            prompts_count: prompts.length,
            updated_at: new Date().toISOString(),
          })
          .eq('id', existingPack.id)
          .select('id')
          .single();

        if (error) {
          console.error('Update error:', error);
          continue;
        }
        packId = updated.id;
        updatedRecords++;
      } else {
        const { data: inserted, error } = await supabase
          .from('prompt_packs')
          .insert({
            title: packInfo.title,
            title_ar: packInfo.title_ar,
            description: packInfo.description,
            description_ar: packInfo.description_ar,
            source: 'openai_academy',
            source_url: packInfo.url,
            prompts_count: prompts.length,
            published: true,
          })
          .select('id')
          .single();

        if (error) {
          console.error('Insert error:', error);
          continue;
        }
        packId = inserted.id;
        newRecords++;
      }

      // Insert prompts
      if (prompts.length > 0) {
        await supabase.from('pack_prompts').delete().eq('pack_id', packId);

        const promptsToInsert = prompts.map((prompt, index) => ({
          pack_id: packId,
          title: prompt.title,
          title_ar: prompt.title_ar,
          content: prompt.content,
          content_ar: prompt.content_ar,
          sub_category: prompt.sub_category || 'General',
          use_case: prompt.use_case,
          use_case_ar: prompt.use_case_ar,
          display_order: index,
        }));

        const { error: promptsError } = await supabase
          .from('pack_prompts')
          .insert(promptsToInsert);

        if (promptsError) {
          console.error('Prompts insert error:', promptsError);
        } else {
          totalPrompts += promptsToInsert.length;
          console.log(`Inserted ${promptsToInsert.length} prompts for ${packInfo.title}`);
        }
      }

      // Delay between packs
      await new Promise(resolve => setTimeout(resolve, 1000));
      
    } catch (e) {
      console.error(`Error processing ${packInfo.title}:`, e);
    }
  }

  // Log completion
  await supabase.from('prompt_pack_sync_logs').insert({
    source: 'openai_academy',
    status: 'completed',
    new_records: newRecords,
    updated_records: updatedRecords,
    notes: `Background sync: ${newRecords + updatedRecords} packs, ${totalPrompts} prompts`,
  });

  console.log(`Background sync completed: ${newRecords} new, ${updatedRecords} updated, ${totalPrompts} prompts`);
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const FIRECRAWL_API_KEY = Deno.env.get('FIRECRAWL_API_KEY');
    const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');

    if (!FIRECRAWL_API_KEY || !SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY || !LOVABLE_API_KEY) {
      return new Response(
        JSON.stringify({ success: false, error: 'Missing required API keys' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    console.log('Starting Prompt Packs sync...');

    // Log sync started
    await supabase.from('prompt_pack_sync_logs').insert({
      source: 'openai_academy',
      status: 'in_progress',
      notes: 'Sync started...',
    });

    // Scrape main page
    const mainUrl = 'https://academy.openai.com/public/tags/prompt-packs-6849a0f98c613939acef841c';
    console.log('Scraping main page...');
    
    const mainPage = await scrapeWithFirecrawl(mainUrl, FIRECRAWL_API_KEY);
    
    if (!mainPage.markdown) {
      return new Response(
        JSON.stringify({ success: false, error: 'Failed to scrape main page' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Main page scraped, extracting pack info...');

    // Extract pack info with AI
    const aiResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          {
            role: 'system',
            content: `Extract all Prompt Pack info from the content. Return JSON with both English and Arabic.`
          },
          {
            role: 'user',
            content: `Extract all Prompt Packs from this OpenAI Academy page:

${mainPage.markdown.substring(0, 20000)}

Links: ${mainPage.links.slice(0, 30).join('\n')}

Return JSON:
{
  "packs": [
    {
      "title": "Pack title",
      "title_ar": "عنوان الحزمة",
      "description": "Description",
      "description_ar": "الوصف",
      "url": "https://academy.openai.com/..."
    }
  ]
}

Extract ALL packs with their correct URLs.`
          }
        ],
        temperature: 0.2,
      }),
    });

    let packInfoList: any[] = [];
    
    if (aiResponse.ok) {
      const aiData = await aiResponse.json();
      const content = aiData.choices?.[0]?.message?.content || '';
      const jsonMatch = content.match(/\{[\s\S]*"packs"[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        packInfoList = parsed.packs || [];
      }
    }

    console.log(`Found ${packInfoList.length} packs`);

    if (packInfoList.length === 0) {
      return new Response(
        JSON.stringify({ success: false, error: 'No packs found on page' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Start background processing
    EdgeRuntime.waitUntil(
      processPacksInBackground(packInfoList, FIRECRAWL_API_KEY, LOVABLE_API_KEY, supabase)
    );

    return new Response(
      JSON.stringify({
        success: true,
        message: `Found ${packInfoList.length} packs. Syncing in background...`,
        packs_found: packInfoList.length,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

addEventListener('beforeunload', (ev) => {
  console.log('Function shutting down:', ev.detail?.reason);
});
