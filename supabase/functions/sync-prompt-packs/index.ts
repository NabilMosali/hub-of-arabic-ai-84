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

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const FIRECRAWL_API_KEY = Deno.env.get('FIRECRAWL_API_KEY');
    const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');

    if (!FIRECRAWL_API_KEY) {
      return new Response(
        JSON.stringify({ success: false, error: 'Firecrawl API key not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      return new Response(
        JSON.stringify({ success: false, error: 'Supabase credentials not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    console.log('Starting Prompt Packs sync from OpenAI Academy...');

    // Step 1: Scrape the OpenAI Academy Prompt Packs page
    const scrapeUrl = 'https://academy.openai.com/public/tags/prompt-packs-6849a0f98c613939acef841c';
    
    console.log('Scraping URL:', scrapeUrl);
    
    const scrapeResponse = await fetch('https://api.firecrawl.dev/v1/scrape', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${FIRECRAWL_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        url: scrapeUrl,
        formats: ['markdown', 'links'],
        onlyMainContent: true,
      }),
    });

    const scrapeData = await scrapeResponse.json();

    if (!scrapeResponse.ok || !scrapeData.success) {
      console.error('Firecrawl scrape failed:', scrapeData);
      return new Response(
        JSON.stringify({ success: false, error: 'Failed to scrape OpenAI Academy', details: scrapeData }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Scrape successful, processing content...');

    const markdown = scrapeData.data?.markdown || '';
    const links = scrapeData.data?.links || [];

    // Extract prompt pack links
    const promptPackLinks = links.filter((link: string) => 
      link.includes('academy.openai.com') && 
      (link.includes('/courses/') || link.includes('/lessons/'))
    );

    console.log(`Found ${promptPackLinks.length} potential prompt pack links`);

    // Use AI to extract and translate prompts from the content
    let extractedPacks: PromptPack[] = [];

    if (LOVABLE_API_KEY && markdown) {
      console.log('Using AI to extract and translate prompts...');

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
              content: `You are an expert at extracting structured data from web content. 
Extract all Prompt Packs from the provided content and return them in JSON format.
For each pack, provide both English and Arabic translations.
The Arabic translation should be professional and suitable for business use.`
            },
            {
              role: 'user',
              content: `Extract Prompt Packs from this content and return as JSON array:

${markdown}

Links found: ${promptPackLinks.slice(0, 20).join('\n')}

Return JSON in this exact format:
{
  "packs": [
    {
      "title": "Pack Title in English",
      "title_ar": "عنوان الحزمة بالعربية",
      "description": "Description in English",
      "description_ar": "الوصف بالعربية",
      "source_url": "https://...",
      "prompts": [
        {
          "title": "Prompt Title",
          "title_ar": "عنوان الأمر",
          "content": "The full prompt content",
          "content_ar": "محتوى الأمر بالعربية",
          "sub_category": "Category like Marketing, Coding, etc",
          "use_case": "When to use this prompt",
          "use_case_ar": "متى يستخدم هذا الأمر"
        }
      ]
    }
  ]
}

If you cannot find specific prompt content, create a reasonable structure based on the pack titles.`
            }
          ],
          temperature: 0.3,
        }),
      });

      if (aiResponse.ok) {
        const aiData = await aiResponse.json();
        const content = aiData.choices?.[0]?.message?.content || '';
        
        // Extract JSON from response
        const jsonMatch = content.match(/\{[\s\S]*"packs"[\s\S]*\}/);
        if (jsonMatch) {
          try {
            const parsed = JSON.parse(jsonMatch[0]);
            extractedPacks = parsed.packs || [];
            console.log(`AI extracted ${extractedPacks.length} prompt packs`);
          } catch (e) {
            console.error('Failed to parse AI response:', e);
          }
        }
      } else {
        console.error('AI extraction failed:', await aiResponse.text());
      }
    }

    // If AI extraction failed or returned empty, create sample packs from the scraped content
    if (extractedPacks.length === 0) {
      console.log('Creating sample packs from scraped links...');
      
      // Create packs from links
      for (const link of promptPackLinks.slice(0, 10)) {
        const packName = link.split('/').pop()?.replace(/-/g, ' ') || 'Prompt Pack';
        extractedPacks.push({
          title: packName.charAt(0).toUpperCase() + packName.slice(1),
          title_ar: `حزمة ${packName}`,
          description: `Prompt pack for ${packName}`,
          description_ar: `حزمة أوامر لـ ${packName}`,
          source_url: link,
          prompts: []
        });
      }
    }

    // Step 2: Insert data into database
    let newRecords = 0;
    let updatedRecords = 0;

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
        notes: `Synced ${extractedPacks.length} packs from OpenAI Academy`,
      });

    console.log(`Sync completed: ${newRecords} new, ${updatedRecords} updated`);

    return new Response(
      JSON.stringify({
        success: true,
        new_records: newRecords,
        updated_records: updatedRecords,
        total_packs: extractedPacks.length,
        source: 'OpenAI Academy',
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in sync-prompt-packs:', error);
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});