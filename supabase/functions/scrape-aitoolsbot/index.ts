import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface AITool {
  name: string;
  name_ar: string;
  description: string;
  description_ar: string;
  category: string;
  pricing: string;
  website: string;
  image: string | null;
  featured: boolean;
  arabic_support: boolean;
  rating: number | null;
  features: string[];
  use_cases: string[];
  use_cases_ar: string[];
  advantages: string[];
  advantages_ar: string[];
  detailed_description: string | null;
  detailed_description_ar: string | null;
}

// Translate text using Gemini
async function translateToArabic(text: string, geminiKey: string): Promise<string> {
  if (!text || text.trim() === '') return '';
  
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: `Translate the following text to Arabic. Only return the translation, nothing else:\n\n${text}`
          }]
        }]
      })
    });
    
    const data = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || text;
  } catch (error) {
    console.error('Translation error:', error);
    return text;
  }
}

// Extract tool data using Gemini
async function extractToolData(markdown: string, geminiKey: string): Promise<Partial<AITool>[]> {
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: `Extract AI tools from this content. Return a JSON array of tools with these fields:
- name: tool name
- description: short description (max 200 chars)
- category: category name
- pricing: "free", "freemium", or "paid"
- website: tool URL
- image: logo/image URL if available

Content:
${markdown.substring(0, 30000)}

Return ONLY valid JSON array, no markdown or explanation.`
          }]
        }],
        generationConfig: {
          temperature: 0.1,
          maxOutputTokens: 8000,
        }
      })
    });
    
    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '[]';
    
    // Clean and parse JSON
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    return [];
  } catch (error) {
    console.error('Extraction error:', error);
    return [];
  }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const { action, url, limit = 100, offset = 0, tools } = body;
    
    const firecrawlKey = Deno.env.get('FIRECRAWL_API_KEY');
    const geminiKey = Deno.env.get('GEMINI_API_KEY');
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    if (!firecrawlKey) {
      return new Response(
        JSON.stringify({ success: false, error: 'FIRECRAWL_API_KEY not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!geminiKey) {
      return new Response(
        JSON.stringify({ success: false, error: 'GEMINI_API_KEY not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabase = createClient(supabaseUrl!, supabaseKey!);

    // Action: Map the website to get all tool URLs
    if (action === 'map') {
      console.log('Mapping aitoolsbot.com...');
      
      const mapResponse = await fetch('https://api.firecrawl.dev/v1/map', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${firecrawlKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          url: url || 'https://aitoolsbot.com',
          limit: 5000,
          includeSubdomains: false,
        }),
      });

      const mapData = await mapResponse.json();
      
      if (!mapResponse.ok) {
        return new Response(
          JSON.stringify({ success: false, error: mapData.error || 'Map failed' }),
          { status: mapResponse.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Filter tool URLs (e.g., /ai/tool-name or /tool/tool-name)
      const toolUrls = (mapData.links || []).filter((link: string) => 
        (link.includes('/ai/') || link.includes('/tool/')) && 
        !link.includes('/category/') && 
        !link.includes('/tag/') &&
        !link.includes('/page/')
      );

      console.log(`Found ${toolUrls.length} tool URLs`);

      return new Response(
        JSON.stringify({ 
          success: true, 
          data: {
            totalUrls: mapData.links?.length || 0,
            toolUrls: toolUrls.slice(0, limit),
            toolCount: toolUrls.length
          }
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Action: Scrape tool details from a specific URL
    if (action === 'scrape-tool') {
      console.log(`Scraping tool: ${url}`);
      
      const scrapeResponse = await fetch('https://api.firecrawl.dev/v1/scrape', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${firecrawlKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          url,
          formats: ['markdown', 'html'],
          onlyMainContent: true,
        }),
      });

      const scrapeData = await scrapeResponse.json();
      
      if (!scrapeResponse.ok) {
        return new Response(
          JSON.stringify({ success: false, error: scrapeData.error || 'Scrape failed' }),
          { status: scrapeResponse.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      const markdown = scrapeData.data?.markdown || scrapeData.markdown || '';
      const metadata = scrapeData.data?.metadata || scrapeData.metadata || {};

      // Extract detailed info using Gemini
      const extractResponse = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `Extract AI tool details from this page. Return a JSON object with:
- name: tool name
- description: detailed description (100-300 chars)
- detailed_description: full detailed description (500+ chars)
- category: main category
- pricing: "free", "freemium", or "paid"
- website: official tool website URL
- image: logo URL if found
- features: array of key features (5-10 items)
- use_cases: array of use cases (3-5 items)
- advantages: array of advantages (3-5 items)
- rating: number from 1-5 if available

Page URL: ${url}
Content:
${markdown.substring(0, 20000)}

Return ONLY valid JSON object, no markdown.`
            }]
          }],
          generationConfig: { temperature: 0.1, maxOutputTokens: 4000 }
        })
      });

      const extractData = await extractResponse.json();
      const extractText = extractData.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
      
      let toolData: any = {};
      try {
        const jsonMatch = extractText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          toolData = JSON.parse(jsonMatch[0]);
        }
      } catch (e) {
        console.error('Parse error:', e);
      }

      // Translate to Arabic
      const [name_ar, description_ar, detailed_description_ar] = await Promise.all([
        translateToArabic(toolData.name || metadata.title || '', geminiKey),
        translateToArabic(toolData.description || '', geminiKey),
        translateToArabic(toolData.detailed_description || '', geminiKey),
      ]);

      const use_cases_ar = await Promise.all(
        (toolData.use_cases || []).slice(0, 5).map((uc: string) => translateToArabic(uc, geminiKey))
      );
      
      const advantages_ar = await Promise.all(
        (toolData.advantages || []).slice(0, 5).map((adv: string) => translateToArabic(adv, geminiKey))
      );

      const finalTool: AITool = {
        name: toolData.name || metadata.title || 'Unknown Tool',
        name_ar: name_ar,
        description: toolData.description || metadata.description || '',
        description_ar: description_ar,
        category: toolData.category || 'AI Tool',
        pricing: toolData.pricing || 'freemium',
        website: toolData.website || url,
        image: toolData.image || null,
        featured: false,
        arabic_support: false,
        rating: toolData.rating || null,
        features: toolData.features || [],
        use_cases: toolData.use_cases || [],
        use_cases_ar: use_cases_ar,
        advantages: toolData.advantages || [],
        advantages_ar: advantages_ar,
        detailed_description: toolData.detailed_description || null,
        detailed_description_ar: detailed_description_ar,
      };

      return new Response(
        JSON.stringify({ success: true, data: finalTool }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Action: Scrape category page for multiple tools
    if (action === 'scrape-category') {
      console.log(`Scraping category page: ${url}`);
      
      const scrapeResponse = await fetch('https://api.firecrawl.dev/v1/scrape', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${firecrawlKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          url: url || 'https://aitoolsbot.com',
          formats: ['markdown', 'links'],
          onlyMainContent: true,
        }),
      });

      const scrapeData = await scrapeResponse.json();
      
      if (!scrapeResponse.ok) {
        return new Response(
          JSON.stringify({ success: false, error: scrapeData.error || 'Scrape failed' }),
          { status: scrapeResponse.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      const markdown = scrapeData.data?.markdown || scrapeData.markdown || '';
      const links = scrapeData.data?.links || scrapeData.links || [];

      // Extract basic tool info from category page
      const extractedTools = await extractToolData(markdown, geminiKey);

      // Filter tool links
      const toolLinks = links.filter((link: string) => 
        (link.includes('/ai/') || link.includes('/tool/')) && !link.includes('/category/')
      );

      return new Response(
        JSON.stringify({ 
          success: true, 
          data: {
            tools: extractedTools.slice(offset, offset + limit),
            toolLinks: toolLinks.slice(offset, offset + limit),
            total: extractedTools.length
          }
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Action: Save tools to database
    if (action === 'save-tools') {
      if (!Array.isArray(tools) || tools.length === 0) {
        return new Response(
          JSON.stringify({ success: false, error: 'No tools provided' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      let saved = 0;
      let updated = 0;
      let errors = 0;

      for (const tool of tools) {
        try {
          // Check if tool already exists by name or website
          const { data: existing } = await supabase
            .from('ai_tools')
            .select('id')
            .or(`name.eq.${tool.name},website.eq.${tool.website}`)
            .maybeSingle();

          if (existing) {
            // Update existing tool
            const { error } = await supabase
              .from('ai_tools')
              .update({
                description: tool.description,
                description_ar: tool.description_ar,
                category: tool.category,
                pricing: tool.pricing,
                image: tool.image,
                features: tool.features,
                use_cases: tool.use_cases,
                use_cases_ar: tool.use_cases_ar,
                advantages: tool.advantages,
                advantages_ar: tool.advantages_ar,
                detailed_description: tool.detailed_description,
                detailed_description_ar: tool.detailed_description_ar,
                rating: tool.rating,
              })
              .eq('id', existing.id);
            
            if (error) throw error;
            updated++;
          } else {
            // Insert new tool
            const { error } = await supabase
              .from('ai_tools')
              .insert({
                name: tool.name,
                name_ar: tool.name_ar || tool.name,
                description: tool.description || '',
                description_ar: tool.description_ar || '',
                category: tool.category || 'AI Tool',
                pricing: tool.pricing || 'freemium',
                website: tool.website,
                image: tool.image,
                featured: false,
                arabic_support: tool.arabic_support || false,
                rating: tool.rating,
                features: tool.features || [],
                use_cases: tool.use_cases || [],
                use_cases_ar: tool.use_cases_ar || [],
                advantages: tool.advantages || [],
                advantages_ar: tool.advantages_ar || [],
                detailed_description: tool.detailed_description,
                detailed_description_ar: tool.detailed_description_ar,
              });
            
            if (error) throw error;
            saved++;
          }
        } catch (error) {
          console.error('Error saving tool:', tool.name, error);
          errors++;
        }
      }

      return new Response(
        JSON.stringify({ success: true, data: { saved, updated, errors } }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ success: false, error: 'Invalid action. Use: map, scrape-tool, scrape-category, save-tools' }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ success: false, error: error instanceof Error ? error.message : 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
