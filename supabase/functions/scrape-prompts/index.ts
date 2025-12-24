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

    console.log('Starting to scrape prompts from youmind.com...');

    // Use Firecrawl's crawl endpoint to get all prompt pages
    const crawlResponse = await fetch('https://api.firecrawl.dev/v1/crawl', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        url: 'https://youmind.com',
        limit: 100,
        scrapeOptions: {
          formats: ['markdown'],
          onlyMainContent: true,
        },
        includePaths: ['/*-prompts*'],
        excludePaths: ['/blog/*', '/pricing/*', '/about/*', '/contact/*'],
      }),
    });

    const crawlData = await crawlResponse.json();
    console.log('Crawl initiated:', crawlData);

    if (!crawlData.success && !crawlData.id) {
      throw new Error('Failed to start crawl: ' + JSON.stringify(crawlData));
    }

    // Poll for crawl completion
    const crawlId = crawlData.id;
    let crawlResult = null;
    let attempts = 0;
    const maxAttempts = 30;

    while (attempts < maxAttempts) {
      console.log(`Polling crawl status (attempt ${attempts + 1})...`);
      
      const statusResponse = await fetch(`https://api.firecrawl.dev/v1/crawl/${crawlId}`, {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
        },
      });
      
      const statusData = await statusResponse.json();
      console.log('Crawl status:', statusData.status);
      
      if (statusData.status === 'completed') {
        crawlResult = statusData;
        break;
      } else if (statusData.status === 'failed') {
        throw new Error('Crawl failed: ' + statusData.error);
      }
      
      attempts++;
      await new Promise(resolve => setTimeout(resolve, 5000));
    }

    if (!crawlResult) {
      throw new Error('Crawl timed out');
    }

    console.log(`Crawl completed. Found ${crawlResult.data?.length || 0} pages`);

    const prompts: any[] = [];
    const pages = crawlResult.data || [];

    for (const page of pages) {
      const url = page.metadata?.sourceURL || '';
      const content = page.markdown || '';
      
      // Skip non-prompt pages
      if (!url.includes('prompts') || content.length < 100) {
        continue;
      }

      console.log(`Processing: ${url}`);
      
      const parsed = parseYouMindPrompt(content, url);
      if (parsed) {
        prompts.push(parsed);
      }
    }

    console.log(`Successfully parsed ${prompts.length} prompts`);

    // Insert prompts into database
    if (prompts.length > 0) {
      const { error: insertError } = await supabase
        .from('engineering_prompts')
        .upsert(prompts, { onConflict: 'title' });

      if (insertError) {
        console.error('Insert error:', insertError);
        throw insertError;
      }
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: `Scraped and saved ${prompts.length} prompts from youmind.com`,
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

function parseYouMindPrompt(content: string, url: string): any | null {
  try {
    // Extract title from URL or content
    const urlSlug = url.split('/').pop()?.replace(/-prompts?$/i, '').replace(/-/g, ' ') || '';
    const titleFromUrl = urlSlug.split(' ').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
    
    // Try to get title from content
    const titleMatch = content.match(/^#\s*(.+?)[\n\r]/m) ||
                       content.match(/##\s*(.+?)[\n\r]/m);
    const title = titleMatch ? titleMatch[1].trim() : titleFromUrl || 'AI Prompt';
    
    // Extract prompts from the content
    const promptBlocks: string[] = [];
    
    // Look for numbered prompts
    const numberedPrompts = content.match(/\d+\.\s*\*\*([^*]+)\*\*[:\s]*([^\n]+)/g);
    if (numberedPrompts) {
      promptBlocks.push(...numberedPrompts.map(p => p.replace(/\d+\.\s*\*\*|\*\*/g, '').trim()));
    }
    
    // Look for bullet point prompts
    const bulletPrompts = content.match(/[-•]\s*([^\n]+)/g);
    if (bulletPrompts && bulletPrompts.length > 0) {
      promptBlocks.push(...bulletPrompts.slice(0, 5).map(p => p.replace(/^[-•]\s*/, '').trim()));
    }

    // Get prompt example from content blocks
    const promptExample = promptBlocks.slice(0, 3).join('\n\n') || 
                          content.substring(0, 500).replace(/[#*]/g, '').trim();

    // Determine category from URL or content
    const category = detectCategory(url, content);
    
    // Create Arabic translations
    const title_ar = translateToArabic(title);
    const prompt_example_ar = translateToArabic(promptExample);
    
    // Extract description/purpose
    const purposeMatch = content.match(/(?:^|\n)([^#\n*-][^\n]{50,200})/m);
    const purpose = purposeMatch ? purposeMatch[1].trim() : `AI prompts for ${title.toLowerCase()}`;
    
    return {
      title,
      title_ar,
      purpose,
      purpose_ar: translateToArabic(purpose),
      prompt_example: promptExample,
      prompt_example_ar,
      structure: 'Use these prompts directly or customize for your specific needs',
      structure_ar: 'استخدم هذه الأوامر مباشرة أو خصصها لاحتياجاتك',
      expected_outcome: 'High-quality AI-generated content tailored to your requirements',
      expected_outcome_ar: 'محتوى عالي الجودة من الذكاء الاصطناعي مصمم لمتطلباتك',
      category,
      target_audience: ['Content Creators', 'Marketers', 'Professionals'],
      target_audience_ar: ['صناع المحتوى', 'المسوقون', 'المحترفون'],
      supported_languages: ['English', 'العربية'],
      compatible_tools: ['ChatGPT', 'Claude', 'Gemini', 'Copilot'],
      featured: false,
      published: true,
    };
  } catch (err) {
    console.error('Parse error:', err);
    return null;
  }
}

function detectCategory(url: string, content: string): string {
  const urlLower = url.toLowerCase();
  const contentLower = content.toLowerCase();
  
  const categoryMap: Record<string, string[]> = {
    'تسويق': ['marketing', 'advertising', 'brand', 'campaign', 'social media'],
    'كتابة': ['writing', 'copywriting', 'blog', 'article', 'story', 'content'],
    'برمجة': ['coding', 'programming', 'developer', 'code', 'software'],
    'تعليم': ['education', 'learning', 'teaching', 'student', 'course'],
    'أعمال': ['business', 'entrepreneur', 'startup', 'company', 'sales'],
    'تصميم': ['design', 'creative', 'art', 'visual', 'graphic'],
    'إنتاجية': ['productivity', 'efficiency', 'workflow', 'automation'],
    'صحة': ['health', 'wellness', 'fitness', 'mental', 'medical'],
  };
  
  for (const [category, keywords] of Object.entries(categoryMap)) {
    for (const keyword of keywords) {
      if (urlLower.includes(keyword) || contentLower.includes(keyword)) {
        return category;
      }
    }
  }
  
  return 'عام';
}

function translateToArabic(text: string): string {
  // Simple placeholder - in production, use a translation API
  const commonTranslations: Record<string, string> = {
    'prompts': 'أوامر',
    'ai': 'الذكاء الاصطناعي',
    'marketing': 'التسويق',
    'writing': 'الكتابة',
    'business': 'الأعمال',
    'education': 'التعليم',
    'productivity': 'الإنتاجية',
    'creative': 'الإبداعي',
    'professional': 'المحترف',
  };
  
  let result = text;
  for (const [en, ar] of Object.entries(commonTranslations)) {
    result = result.replace(new RegExp(en, 'gi'), ar);
  }
  
  return result;
}
