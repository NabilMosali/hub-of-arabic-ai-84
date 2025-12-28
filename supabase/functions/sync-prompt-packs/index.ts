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
      waitFor: 3000,
    }),
  });

  const data = await response.json();
  
  if (!response.ok || !data.success) {
    console.error('Scrape failed for:', url, data);
    return { markdown: '', links: [] };
  }

  return {
    markdown: data.data?.markdown || '',
    links: data.data?.links || [],
  };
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
Be thorough and extract every single prompt you can find.
The Arabic translation should be professional and accurate.`
          },
          {
            role: 'user',
            content: `Extract ALL prompts from this "${packTitle}" content:

${markdown}

Return JSON array in this exact format:
{
  "prompts": [
    {
      "title": "Short title describing the prompt",
      "title_ar": "عنوان قصير يصف الأمر",
      "content": "The full prompt content exactly as written",
      "content_ar": "محتوى الأمر بالعربية مترجم بدقة",
      "sub_category": "Category (Marketing, Writing, Coding, Analysis, etc)",
      "use_case": "When and how to use this prompt",
      "use_case_ar": "متى وكيف يستخدم هذا الأمر"
    }
  ]
}

IMPORTANT: Extract EVERY prompt you find in the content. Do not skip any.`
          }
        ],
        temperature: 0.2,
        max_tokens: 8000,
      }),
    });

    if (!response.ok) {
      console.error('AI extraction failed:', await response.text());
      return [];
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '';
    
    // Extract JSON from response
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

    console.log('Starting comprehensive Prompt Packs sync from OpenAI Academy...');

    // Step 1: Scrape the main Prompt Packs listing page
    const mainUrl = 'https://academy.openai.com/public/tags/prompt-packs-6849a0f98c613939acef841c';
    
    console.log('Scraping main listing page:', mainUrl);
    
    const mainPage = await scrapeWithFirecrawl(mainUrl, FIRECRAWL_API_KEY);
    
    if (!mainPage.markdown) {
      return new Response(
        JSON.stringify({ success: false, error: 'Failed to scrape main page' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Main page scraped, found links:', mainPage.links.length);

    // Step 2: Extract individual pack page URLs
    const packPageUrls = mainPage.links.filter((link: string) => 
      link.includes('academy.openai.com') && 
      !link.includes('/tags/') &&
      (link.includes('/courses/') || link.includes('/lessons/') || link.includes('/prompts/'))
    );

    // Also try to get pack links from the markdown content
    const markdownLinks = mainPage.markdown.match(/https:\/\/academy\.openai\.com[^\s\)"\]]+/g) || [];
    const allPackUrls = [...new Set([...packPageUrls, ...markdownLinks])].filter(url => 
      !url.includes('/tags/') && url !== mainUrl
    );

    console.log(`Found ${allPackUrls.length} potential pack URLs to scrape`);

    // Step 3: Use AI to extract pack titles and descriptions from main page
    const packInfoResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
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
            content: `Extract all Prompt Pack titles, descriptions, and their URLs from the content.
Return structured JSON with both English and Arabic translations.`
          },
          {
            role: 'user',
            content: `Extract all Prompt Packs from this OpenAI Academy page:

${mainPage.markdown}

Available URLs: ${allPackUrls.slice(0, 30).join('\n')}

Return JSON:
{
  "packs": [
    {
      "title": "Pack title in English",
      "title_ar": "عنوان الحزمة بالعربية",
      "description": "Description in English",
      "description_ar": "الوصف بالعربية",
      "url": "https://academy.openai.com/..."
    }
  ]
}

Extract ALL packs you can identify from the content.`
          }
        ],
        temperature: 0.2,
      }),
    });

    let packInfoList: any[] = [];
    
    if (packInfoResponse.ok) {
      const aiData = await packInfoResponse.json();
      const content = aiData.choices?.[0]?.message?.content || '';
      const jsonMatch = content.match(/\{[\s\S]*"packs"[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        packInfoList = parsed.packs || [];
      }
    }

    console.log(`AI identified ${packInfoList.length} packs from main page`);

    // If we didn't get pack info from AI, create from URLs
    if (packInfoList.length === 0 && allPackUrls.length > 0) {
      packInfoList = allPackUrls.slice(0, 20).map(url => {
        const name = url.split('/').pop()?.replace(/-/g, ' ') || 'Prompt Pack';
        return {
          title: name.charAt(0).toUpperCase() + name.slice(1),
          title_ar: `حزمة ${name}`,
          description: `Prompt pack from OpenAI Academy`,
          description_ar: `حزمة أوامر من أكاديمية OpenAI`,
          url
        };
      });
    }

    // Step 4: Scrape each pack's detail page and extract prompts
    const extractedPacks: PromptPack[] = [];
    
    for (const packInfo of packInfoList) {
      if (!packInfo.url) continue;
      
      console.log(`Scraping pack: ${packInfo.title}`);
      
      const packPage = await scrapeWithFirecrawl(packInfo.url, FIRECRAWL_API_KEY);
      
      if (packPage.markdown) {
        console.log(`Extracting prompts from: ${packInfo.title}`);
        
        const prompts = await extractPromptsWithAI(packPage.markdown, packInfo.title, LOVABLE_API_KEY);
        
        console.log(`Extracted ${prompts.length} prompts from ${packInfo.title}`);
        
        extractedPacks.push({
          title: packInfo.title,
          title_ar: packInfo.title_ar,
          description: packInfo.description,
          description_ar: packInfo.description_ar,
          source_url: packInfo.url,
          prompts: prompts,
        });
      }
      
      // Small delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    console.log(`Total extracted: ${extractedPacks.length} packs with prompts`);

    // Step 5: Save to database
    let newRecords = 0;
    let updatedRecords = 0;
    let totalPrompts = 0;

    for (const pack of extractedPacks) {
      // Check if pack already exists
      const { data: existingPack } = await supabase
        .from('prompt_packs')
        .select('id')
        .eq('source_url', pack.source_url)
        .maybeSingle();

      let packId: string;

      if (existingPack) {
        // Update existing pack
        const { data: updated, error: updateError } = await supabase
          .from('prompt_packs')
          .update({
            title: pack.title,
            title_ar: pack.title_ar,
            description: pack.description,
            description_ar: pack.description_ar,
            prompts_count: pack.prompts.length,
            updated_at: new Date().toISOString(),
          })
          .eq('id', existingPack.id)
          .select('id')
          .single();

        if (updateError) {
          console.error('Error updating pack:', updateError);
          continue;
        }
        packId = updated.id;
        updatedRecords++;
      } else {
        // Insert new pack
        const { data: inserted, error: insertError } = await supabase
          .from('prompt_packs')
          .insert({
            title: pack.title,
            title_ar: pack.title_ar,
            description: pack.description,
            description_ar: pack.description_ar,
            source: 'openai_academy',
            source_url: pack.source_url,
            prompts_count: pack.prompts.length,
            published: true,
          })
          .select('id')
          .single();

        if (insertError) {
          console.error('Error inserting pack:', insertError);
          continue;
        }
        packId = inserted.id;
        newRecords++;
      }

      // Insert prompts for this pack
      if (pack.prompts.length > 0) {
        // Delete existing prompts for this pack
        await supabase
          .from('pack_prompts')
          .delete()
          .eq('pack_id', packId);

        // Insert new prompts
        const promptsToInsert = pack.prompts.map((prompt, index) => ({
          pack_id: packId,
          title: prompt.title,
          title_ar: prompt.title_ar,
          content: prompt.content,
          content_ar: prompt.content_ar,
          sub_category: prompt.sub_category,
          use_case: prompt.use_case,
          use_case_ar: prompt.use_case_ar,
          display_order: index,
        }));

        const { error: promptsError } = await supabase
          .from('pack_prompts')
          .insert(promptsToInsert);

        if (promptsError) {
          console.error('Error inserting prompts:', promptsError);
        } else {
          totalPrompts += promptsToInsert.length;
        }
      }
    }

    // Log the sync operation
    await supabase
      .from('prompt_pack_sync_logs')
      .insert({
        source: 'openai_academy',
        status: 'completed',
        new_records: newRecords,
        updated_records: updatedRecords,
        notes: `Synced ${extractedPacks.length} packs with ${totalPrompts} total prompts from OpenAI Academy`,
      });

    console.log(`Sync completed: ${newRecords} new packs, ${updatedRecords} updated, ${totalPrompts} total prompts`);

    return new Response(
      JSON.stringify({
        success: true,
        new_records: newRecords,
        updated_records: updatedRecords,
        total_packs: extractedPacks.length,
        total_prompts: totalPrompts,
        source: 'OpenAI Academy',
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in sync-prompt-packs:', error);
    
    // Log failed sync
    try {
      const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
      const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
      if (SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY) {
        const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
        await supabase
          .from('prompt_pack_sync_logs')
          .insert({
            source: 'openai_academy',
            status: 'failed',
            notes: error.message,
          });
      }
    } catch (e) {
      console.error('Failed to log error:', e);
    }
    
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
