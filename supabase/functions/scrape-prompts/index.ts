import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const apiKey = Deno.env.get('FIRECRAWL_API_KEY');
    if (!apiKey) {
      return new Response(
        JSON.stringify({ success: false, error: 'Firecrawl API key not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    console.log('Starting to scrape prompts from ai.belarabi.me...');

    // Scrape the main listing page
    const listResponse = await fetch('https://api.firecrawl.dev/v1/scrape', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        url: 'https://ai.belarabi.me/explore/?type=prompt',
        formats: ['markdown', 'links'],
        onlyMainContent: true,
        waitFor: 3000,
      }),
    });

    const listData = await listResponse.json();
    console.log('Scraped listing page');

    // Extract prompt links
    const links = listData.data?.links || [];
    const promptLinks = links.filter((link: string) => link.includes('/prompt/'));
    
    console.log(`Found ${promptLinks.length} prompt links`);

    const prompts: any[] = [];
    
    // Scrape individual prompt pages (limit to avoid rate limits)
    const linksToScrape = promptLinks.slice(0, 50);
    
    for (const link of linksToScrape) {
      try {
        console.log(`Scraping: ${link}`);
        
        const promptResponse = await fetch('https://api.firecrawl.dev/v1/scrape', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            url: link,
            formats: ['markdown'],
            onlyMainContent: true,
            waitFor: 2000,
          }),
        });

        const promptData = await promptResponse.json();
        const content = promptData.data?.markdown || '';
        
        // Parse the content to extract structured data
        const parsed = parsePromptContent(content, link);
        if (parsed) {
          prompts.push(parsed);
        }
        
        // Small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 500));
      } catch (err) {
        console.error(`Error scraping ${link}:`, err);
      }
    }

    console.log(`Successfully parsed ${prompts.length} prompts`);

    // Insert prompts into database
    if (prompts.length > 0) {
      const { error: insertError } = await supabase
        .from('engineering_prompts')
        .upsert(prompts, { onConflict: 'title_ar' });

      if (insertError) {
        console.error('Insert error:', insertError);
        throw insertError;
      }
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: `Scraped and saved ${prompts.length} prompts`,
        count: prompts.length 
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

function parsePromptContent(content: string, url: string): any | null {
  try {
    // Extract title
    const titleMatch = content.match(/امر هندسي[:\s]*(.+?)[\n\r]/i) || 
                       content.match(/^#\s*(.+?)[\n\r]/m);
    const title_ar = titleMatch ? titleMatch[1].trim() : 'أمر هندسي';
    
    // Extract purpose
    const purposeMatch = content.match(/الغرض[:\s]*\n*(.+?)(?=\n\n|مثال|تركيبة)/is);
    const purpose_ar = purposeMatch ? purposeMatch[1].trim() : '';
    
    // Extract prompt example
    const promptMatch = content.match(/مثال للأمر[:\s]*\n*```?([\s\S]+?)```?(?=\n\n|تركيبة|النتيجة)/i) ||
                       content.match(/الأمر[:\s]*\n*(.+?)(?=\n\n|تركيبة|النتيجة)/is);
    const prompt_example_ar = promptMatch ? promptMatch[1].trim() : content.substring(0, 500);
    
    // Extract structure
    const structureMatch = content.match(/تركيبة الأمر[:\s]*\n*([\s\S]+?)(?=\n\n|النتيجة|$)/i);
    const structure_ar = structureMatch ? structureMatch[1].trim() : '';
    
    // Extract expected outcome
    const outcomeMatch = content.match(/النتيجة المتوقعة[:\s]*\n*([\s\S]+?)(?=\n\n|$)/i);
    const expected_outcome_ar = outcomeMatch ? outcomeMatch[1].trim() : '';
    
    // Extract category from URL or content
    const categoryMatch = url.match(/category[=\/]([^&\/]+)/i);
    const category = categoryMatch ? decodeURIComponent(categoryMatch[1]) : 'تسويق';
    
    // Extract target audience
    const audienceMatches = content.match(/المستفيدون[:\s]*([^\n]+)/i) ||
                           content.match(/مفيد لـ[:\s]*([^\n]+)/i);
    const target_audience_ar = audienceMatches 
      ? audienceMatches[1].split(/[،,]/).map((s: string) => s.trim()).filter(Boolean)
      : ['المسوقون', 'صناع المحتوى'];

    return {
      title: title_ar,
      title_ar,
      purpose: purpose_ar,
      purpose_ar,
      prompt_example: prompt_example_ar,
      prompt_example_ar,
      structure: structure_ar,
      structure_ar,
      expected_outcome: expected_outcome_ar,
      expected_outcome_ar,
      category,
      target_audience: target_audience_ar.map((t: string) => translateAudience(t)),
      target_audience_ar,
      supported_languages: ['العربية', 'الإنجليزية'],
      compatible_tools: ['ChatGPT', 'Claude', 'Gemini'],
      featured: false,
      published: true,
    };
  } catch (err) {
    console.error('Parse error:', err);
    return null;
  }
}

function translateAudience(ar: string): string {
  const map: Record<string, string> = {
    'المسوقون': 'Marketers',
    'صناع المحتوى': 'Content Creators',
    'رواد الأعمال': 'Entrepreneurs',
    'الباحثون': 'Researchers',
    'الطلاب': 'Students',
    'المطورون': 'Developers',
    'المصممون': 'Designers',
    'المعلمون': 'Teachers',
    'الكتاب': 'Writers',
  };
  return map[ar] || ar;
}
