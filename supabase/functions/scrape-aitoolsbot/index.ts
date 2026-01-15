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

interface FAQ {
  question: string;
  question_ar?: string;
  answer: string;
  answer_ar?: string;
}

interface HowItWorks {
  step_number: number;
  title: string;
  title_ar?: string;
  description?: string;
  description_ar?: string;
}

// Translate text using Gemini
async function translateToArabic(text: string, geminiKey: string): Promise<string> {
  if (!text || text.trim() === '') return '';
  
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`, {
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

// Translate Arabic to English
async function translateToEnglish(text: string, geminiKey: string): Promise<string> {
  if (!text || text.trim() === '') return '';
  
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: `Translate the following Arabic text to English. Only return the translation, nothing else:\n\n${text}`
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

// Map pricing from Arabic to standard format
function mapPricing(arabicPricing: string): string {
  if (!arabicPricing) return 'freemium';
  const lower = arabicPricing.toLowerCase();
  
  if (lower.includes('مجاني') && lower.includes('مدفوع')) return 'freemium';
  if (lower.includes('تجربة مجانية') || lower.includes('trial')) return 'freemium';
  if (lower.includes('مجاني') || lower.includes('free')) return 'free';
  if (lower.includes('مدفوع') || lower.includes('paid')) return 'paid';
  
  return 'freemium';
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const { action, url, limit = 100, offset = 0, tools, toolId } = body;
    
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

    // Action: Auto scrape - Daily automated scraping of new tools with full details
    if (action === 'auto-scrape') {
      console.log('Starting auto-scrape for new tools...');
      
      const results = {
        mapped: 0,
        scraped: 0,
        saved: 0,
        updated: 0,
        errors: 0,
        newTools: [] as string[],
      };

      // Step 1: Map the website to get latest tool URLs
      const mapResponse = await fetch('https://api.firecrawl.dev/v1/map', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${firecrawlKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          url: 'https://aitoolsbot.com/lastadd',
          limit: 200,
          includeSubdomains: false,
        }),
      });

      const mapData = await mapResponse.json();
      
      if (!mapResponse.ok) {
        console.error('Map failed:', mapData);
        return new Response(
          JSON.stringify({ success: false, error: 'Failed to map website' }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Filter tool URLs
      const toolUrls = (mapData.links || []).filter((link: string) => 
        link.includes('/tool/') && 
        !link.includes('/tools/') &&
        !link.includes('/category/') && 
        !link.includes('/tag/')
      ).slice(0, limit);

      results.mapped = toolUrls.length;
      console.log(`Found ${toolUrls.length} tool URLs`);

      // Step 2: Check existing tools and scrape new ones
      const { data: existingTools } = await supabase
        .from('ai_tools')
        .select('website, name');
      
      const existingNames = new Set((existingTools || []).map(t => t.name?.toLowerCase()));

      // Process each tool URL (limit to 10 per run to avoid timeout)
      const newToolUrls = toolUrls.filter((toolUrl: string) => {
        const toolName = toolUrl.split('/tool/').pop()?.replace(/-/g, ' ')?.toLowerCase() || '';
        return !existingNames.has(toolName);
      }).slice(0, 10);

      for (const toolUrl of newToolUrls) {
        try {
          console.log(`Scraping: ${toolUrl}`);
          
          // Scrape tool page
          const scrapeResponse = await fetch('https://api.firecrawl.dev/v1/scrape', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${firecrawlKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              url: toolUrl,
              formats: ['markdown', 'html'],
              onlyMainContent: true,
            }),
          });

          if (!scrapeResponse.ok) {
            results.errors++;
            continue;
          }

          const scrapeData = await scrapeResponse.json();
          const markdown = scrapeData.data?.markdown || scrapeData.markdown || '';

          // Extract full tool info using Gemini
          const extractResponse = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{
                parts: [{
                  text: `Extract complete AI tool details from this page content. Return a JSON object with:
- name: tool name (in English)
- name_ar: tool name (keep English name if no Arabic)
- description: brief description in Arabic (the content is already in Arabic)
- detailed_description: full detailed description in Arabic
- category: category in Arabic
- pricing: "مجاني" or "مجاني + مدفوع" or "مدفوع" or "تجربة مجانية"
- website: official tool website URL (look for "زيارة الموقع" link)
- image: image URL if found
- features: array of key features in Arabic (5-8 items)
- use_cases: array of use cases in Arabic (3-5 items)
- advantages: array of main advantages in Arabic (3-5 items)
- rating: number 1-5 if available
- how_it_works: array of objects with {step_number, title, description} explaining how to use the tool
- faq: array of objects with {question, answer} for FAQ section

Page URL: ${toolUrl}
Content:
${markdown.substring(0, 20000)}

Return ONLY valid JSON object.`
                }]
              }],
              generationConfig: { temperature: 0.1, maxOutputTokens: 6000 }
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
            results.errors++;
            continue;
          }

          if (!toolData.name) {
            results.errors++;
            continue;
          }

          // Translate fields
          const description_ar = toolData.description || '';
          const detailed_description_ar = toolData.detailed_description || '';

          const [description_en, detailed_description_en] = await Promise.all([
            translateToEnglish(description_ar, geminiKey),
            translateToEnglish(detailed_description_ar, geminiKey),
          ]);

          const use_cases_en = await Promise.all(
            (toolData.use_cases || []).slice(0, 5).map((uc: string) => translateToEnglish(uc, geminiKey))
          );
          const advantages_en = await Promise.all(
            (toolData.advantages || []).slice(0, 5).map((adv: string) => translateToEnglish(adv, geminiKey))
          );

          const finalTool = {
            name: toolData.name,
            name_ar: toolData.name_ar || toolData.name,
            description: description_en,
            description_ar: description_ar,
            category: toolData.category || 'أدوات الذكاء الاصطناعي',
            pricing: mapPricing(toolData.pricing),
            website: toolData.website || toolUrl,
            image: toolData.image || null,
            featured: false,
            arabic_support: true,
            rating: toolData.rating || null,
            features: toolData.features || [],
            use_cases: use_cases_en,
            use_cases_ar: toolData.use_cases || [],
            advantages: advantages_en,
            advantages_ar: toolData.advantages || [],
            detailed_description: detailed_description_en,
            detailed_description_ar: detailed_description_ar,
          };

          // Save to database
          const { data: insertedTool, error } = await supabase
            .from('ai_tools')
            .insert(finalTool)
            .select('id')
            .single();

          if (error) {
            console.error('Insert error:', error);
            results.errors++;
          } else {
            // Save FAQ if available
            if (toolData.faq && Array.isArray(toolData.faq) && toolData.faq.length > 0) {
              const faqsToInsert = await Promise.all(
                toolData.faq.slice(0, 10).map(async (faq: any, index: number) => {
                  const [question_en, answer_en] = await Promise.all([
                    translateToEnglish(faq.question || '', geminiKey),
                    translateToEnglish(faq.answer || '', geminiKey),
                  ]);
                  return {
                    tool_id: insertedTool.id,
                    question: question_en,
                    question_ar: faq.question || '',
                    answer: answer_en,
                    answer_ar: faq.answer || '',
                    display_order: index,
                  };
                })
              );
              
              await supabase.from('tool_faqs').insert(faqsToInsert);
            }

            // Save how_it_works if available
            if (toolData.how_it_works && Array.isArray(toolData.how_it_works) && toolData.how_it_works.length > 0) {
              const stepsToInsert = await Promise.all(
                toolData.how_it_works.slice(0, 10).map(async (step: any) => {
                  const [title_en, desc_en] = await Promise.all([
                    translateToEnglish(step.title || '', geminiKey),
                    translateToEnglish(step.description || '', geminiKey),
                  ]);
                  return {
                    tool_id: insertedTool.id,
                    step_number: step.step_number || 1,
                    title: title_en,
                    title_ar: step.title || '',
                    description: desc_en,
                    description_ar: step.description || '',
                  };
                })
              );
              
              await supabase.from('tool_how_it_works').insert(stepsToInsert);
            }

            results.saved++;
            results.newTools.push(finalTool.name);
          }

          results.scraped++;
          await new Promise(resolve => setTimeout(resolve, 1000));

        } catch (err) {
          console.error('Error processing tool:', err);
          results.errors++;
        }
      }

      console.log('Auto-scrape completed:', results);

      return new Response(
        JSON.stringify({ success: true, data: results }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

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

      const toolUrls = (mapData.links || []).filter((link: string) => 
        link.includes('/tool/') && 
        !link.includes('/tools/') &&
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

    // Action: Scrape full tool details from a specific URL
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

      // Extract comprehensive tool info using Gemini
      const extractResponse = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `Extract complete AI tool details from this page. Return a JSON object with:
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
- how_it_works: array of objects with {step_number: number, title: string, description: string} explaining how the tool works (3-6 steps)
- faq: array of objects with {question: string, answer: string} for frequently asked questions (3-8 items)
- screenshots: array of image URLs found on the page

Page URL: ${url}
Content:
${markdown.substring(0, 25000)}

Return ONLY valid JSON object, no markdown.`
            }]
          }],
          generationConfig: { temperature: 0.1, maxOutputTokens: 8000 }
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

      // Translate all fields to Arabic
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

      // Translate FAQ
      const faq_translated = await Promise.all(
        (toolData.faq || []).slice(0, 10).map(async (faq: any) => ({
          question: faq.question || '',
          question_ar: await translateToArabic(faq.question || '', geminiKey),
          answer: faq.answer || '',
          answer_ar: await translateToArabic(faq.answer || '', geminiKey),
        }))
      );

      // Translate how_it_works
      const how_it_works_translated = await Promise.all(
        (toolData.how_it_works || []).slice(0, 10).map(async (step: any) => ({
          step_number: step.step_number || 1,
          title: step.title || '',
          title_ar: await translateToArabic(step.title || '', geminiKey),
          description: step.description || '',
          description_ar: await translateToArabic(step.description || '', geminiKey),
        }))
      );

      const finalTool = {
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
        faq: faq_translated,
        how_it_works: how_it_works_translated,
        screenshots: toolData.screenshots || [],
      };

      return new Response(
        JSON.stringify({ success: true, data: finalTool }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Action: Save tools to database with FAQ and how_it_works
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

          let toolId: string;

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
            toolId = existing.id;
            updated++;
          } else {
            // Insert new tool
            const { data: newTool, error } = await supabase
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
              })
              .select('id')
              .single();
            
            if (error) throw error;
            toolId = newTool.id;
            saved++;
          }

          // Save FAQ if available
          if (tool.faq && Array.isArray(tool.faq) && tool.faq.length > 0) {
            // Delete existing FAQs for this tool
            await supabase.from('tool_faqs').delete().eq('tool_id', toolId);
            
            const faqsToInsert = tool.faq.map((faq: any, index: number) => ({
              tool_id: toolId,
              question: faq.question || '',
              question_ar: faq.question_ar || '',
              answer: faq.answer || '',
              answer_ar: faq.answer_ar || '',
              display_order: index,
            }));
            
            await supabase.from('tool_faqs').insert(faqsToInsert);
          }

          // Save how_it_works if available
          if (tool.how_it_works && Array.isArray(tool.how_it_works) && tool.how_it_works.length > 0) {
            // Delete existing steps for this tool
            await supabase.from('tool_how_it_works').delete().eq('tool_id', toolId);
            
            const stepsToInsert = tool.how_it_works.map((step: any) => ({
              tool_id: toolId,
              step_number: step.step_number || 1,
              title: step.title || '',
              title_ar: step.title_ar || '',
              description: step.description || '',
              description_ar: step.description_ar || '',
            }));
            
            await supabase.from('tool_how_it_works').insert(stepsToInsert);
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

    // Action: Scrape details for existing tool by ID
    if (action === 'scrape-tool-details') {
      if (!toolId) {
        return new Response(
          JSON.stringify({ success: false, error: 'Tool ID required' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Get tool from database
      const { data: tool, error: fetchError } = await supabase
        .from('ai_tools')
        .select('*')
        .eq('id', toolId)
        .single();

      if (fetchError || !tool) {
        return new Response(
          JSON.stringify({ success: false, error: 'Tool not found' }),
          { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Clean the tool name - remove any unwanted suffixes
      let cleanName = tool.name
        .replace(/ - موقع AItoolsBot لـ أدوات الذكاء الاصطناعي/g, '')
        .replace(/موقع AItoolsBot لـ أدوات الذكاء الاصطناعي/g, '')
        .trim();

      // Create URL-friendly name
      const urlName = cleanName
        .replace(/\s+/g, '-')
        .replace(/\./g, '-')
        .replace(/--+/g, '-');

      // Find tool on aitoolsbot
      const searchUrl = `https://aitoolsbot.com/tool/${urlName}`;
      
      console.log(`Scraping details for: ${cleanName} from ${searchUrl}`);

      const scrapeResponse = await fetch('https://api.firecrawl.dev/v1/scrape', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${firecrawlKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          url: searchUrl,
          formats: ['markdown', 'html'],
          onlyMainContent: true,
        }),
      });

      if (!scrapeResponse.ok) {
        console.log(`Tool not found at ${searchUrl}, trying alternate URL...`);
        // Try without special character replacement
        const altUrl = `https://aitoolsbot.com/tool/${cleanName.replace(/\s+/g, '-')}`;
        const altResponse = await fetch('https://api.firecrawl.dev/v1/scrape', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${firecrawlKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            url: altUrl,
            formats: ['markdown', 'html'],
            onlyMainContent: true,
          }),
        });
        
        if (!altResponse.ok) {
          return new Response(
            JSON.stringify({ success: false, error: `Could not find tool on aitoolsbot. Tried: ${searchUrl}` }),
            { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }
        
        const altData = await altResponse.json();
        var markdown = altData.data?.markdown || altData.markdown || '';
      } else {
        const scrapeData = await scrapeResponse.json();
        var markdown = scrapeData.data?.markdown || scrapeData.markdown || '';
      }

      // Extract FAQ and how_it_works - content is already in Arabic
      const extractResponse = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `Extract FAQ and how-to-use information from this AI tool page. The content is in Arabic. Return a JSON object with:
- how_it_works: array of objects with {step_number: number, title_ar: string, description_ar: string} explaining how to use the tool (look for section "طريقة العمل" or numbered steps). Extract 3-6 steps.
- faq: array of objects with {question_ar: string, answer_ar: string} for frequently asked questions (look for section "الأسئلة الشائعة"). Extract 3-8 items.

IMPORTANT: Keep the Arabic text as-is, do not translate. The title_ar and description_ar should be in Arabic.

Content:
${markdown.substring(0, 20000)}

Return ONLY valid JSON object.`
            }]
          }],
          generationConfig: { temperature: 0.1, maxOutputTokens: 4000 }
        })
      });

      const extractData = await extractResponse.json();
      const extractText = extractData.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
      
      let details: any = {};
      try {
        const jsonMatch = extractText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          details = JSON.parse(jsonMatch[0]);
        }
      } catch (e) {
        console.error('Parse error:', e);
      }

      let faqCount = 0;
      let howItWorksCount = 0;

      // Translate and save FAQ
      if (details.faq && Array.isArray(details.faq) && details.faq.length > 0) {
        // Delete existing FAQs
        await supabase.from('tool_faqs').delete().eq('tool_id', toolId);
        
        const faqsToInsert = await Promise.all(
          details.faq.slice(0, 10).map(async (faq: any, index: number) => {
            // Arabic content is already there, translate to English
            const question_ar = faq.question_ar || faq.question || '';
            const answer_ar = faq.answer_ar || faq.answer || '';
            
            const [question_en, answer_en] = await Promise.all([
              translateToEnglish(question_ar, geminiKey),
              translateToEnglish(answer_ar, geminiKey),
            ]);
            return {
              tool_id: toolId,
              question: question_en,
              question_ar,
              answer: answer_en,
              answer_ar,
              display_order: index,
            };
          })
        );
        
        await supabase.from('tool_faqs').insert(faqsToInsert);
        faqCount = faqsToInsert.length;
      }

      // Translate and save how_it_works
      if (details.how_it_works && Array.isArray(details.how_it_works) && details.how_it_works.length > 0) {
        // Delete existing steps
        await supabase.from('tool_how_it_works').delete().eq('tool_id', toolId);
        
        const stepsToInsert = await Promise.all(
          details.how_it_works.slice(0, 10).map(async (step: any, index: number) => {
            // Arabic content is already there, translate to English
            const title_ar = step.title_ar || step.title || '';
            const description_ar = step.description_ar || step.description || '';
            
            const [title_en, description_en] = await Promise.all([
              translateToEnglish(title_ar, geminiKey),
              translateToEnglish(description_ar, geminiKey),
            ]);
            return {
              tool_id: toolId,
              step_number: step.step_number || (index + 1),
              title: title_en,
              title_ar,
              description: description_en,
              description_ar,
            };
          })
        );
        
        await supabase.from('tool_how_it_works').insert(stepsToInsert);
        howItWorksCount = stepsToInsert.length;
      }

      return new Response(
        JSON.stringify({ 
          success: true, 
          data: {
            toolId,
            toolName: cleanName,
            faqCount,
            howItWorksCount,
          }
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Action: Batch scrape images and details for all tools
    if (action === 'batch-scrape-details') {
      const batchSize = limit || 10;
      const startOffset = offset || 0;

      console.log(`Batch scraping details: offset=${startOffset}, limit=${batchSize}`);

      // Get tools that need details/images
      const { data: toolsToProcess, error: fetchError } = await supabase
        .from('ai_tools')
        .select('id, name, name_ar, image, website')
        .order('name')
        .range(startOffset, startOffset + batchSize - 1);

      if (fetchError) {
        return new Response(
          JSON.stringify({ success: false, error: fetchError.message }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      if (!toolsToProcess || toolsToProcess.length === 0) {
        return new Response(
          JSON.stringify({ success: true, data: { processed: 0, message: 'No more tools to process' } }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      const results = {
        processed: 0,
        imagesUpdated: 0,
        faqAdded: 0,
        howItWorksAdded: 0,
        errors: 0,
        details: [] as any[],
      };

      for (const tool of toolsToProcess) {
        try {
          // Clean the tool name
          let cleanName = tool.name
            .replace(/ - موقع AItoolsBot لـ أدوات الذكاء الاصطناعي/g, '')
            .replace(/موقع AItoolsBot لـ أدوات الذكاء الاصطناعي/g, '')
            .trim();

          // Create URL-friendly name
          const urlName = cleanName
            .replace(/\s+/g, '-')
            .replace(/\./g, '-')
            .replace(/--+/g, '-');

          const searchUrl = `https://aitoolsbot.com/tool/${urlName}`;
          console.log(`Processing: ${cleanName} from ${searchUrl}`);

          // Scrape the tool page
          const scrapeResponse = await fetch('https://api.firecrawl.dev/v1/scrape', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${firecrawlKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              url: searchUrl,
              formats: ['markdown', 'html'],
              onlyMainContent: false, // Get full page to find images
            }),
          });

          let scrapeData: any = null;
          if (scrapeResponse.ok) {
            scrapeData = await scrapeResponse.json();
          } else {
            // Try alternate URL
            const altUrl = `https://aitoolsbot.com/tool/${cleanName.replace(/\s+/g, '-')}`;
            const altResponse = await fetch('https://api.firecrawl.dev/v1/scrape', {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${firecrawlKey}`,
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                url: altUrl,
                formats: ['markdown', 'html'],
                onlyMainContent: false,
              }),
            });
            if (altResponse.ok) {
              scrapeData = await altResponse.json();
            }
          }

          if (!scrapeData) {
            console.log(`Could not scrape ${cleanName}`);
            results.errors++;
            results.details.push({ name: cleanName, status: 'not_found' });
            continue;
          }

          const markdown = scrapeData.data?.markdown || scrapeData.markdown || '';
          const html = scrapeData.data?.html || scrapeData.html || '';

          // Extract image, FAQ, and how_it_works using Gemini
          const extractResponse = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{
                parts: [{
                  text: `Extract tool information from this page. Return a JSON object with:
- image: the tool's logo/icon URL (look for img tags with logo, icon in class or alt. The image should be a direct URL like https://..., NOT a base64 data URL. Look for favicon or logo images.)
- how_it_works: array of objects with {step_number: number, title_ar: string, description_ar: string} for "طريقة العمل" section (3-6 steps)
- faq: array of objects with {question_ar: string, answer_ar: string} for "الأسئلة الشائعة" section (3-8 items)

IMPORTANT: 
- For images, prefer URLs that end in .png, .jpg, .jpeg, .svg, .webp
- Do NOT return base64 data URLs
- Keep Arabic text as-is for FAQ and how_it_works

HTML content for image extraction:
${html.substring(0, 10000)}

Markdown content for FAQ/How it works:
${markdown.substring(0, 15000)}

Return ONLY valid JSON object.`
                }]
              }],
              generationConfig: { temperature: 0.1, maxOutputTokens: 4000 }
            })
          });

          const extractData = await extractResponse.json();
          const extractText = extractData.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
          
          let extracted: any = {};
          try {
            const jsonMatch = extractText.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
              extracted = JSON.parse(jsonMatch[0]);
            }
          } catch (e) {
            console.error('Parse error:', e);
          }

          // Update image if found and current is null or base64
          if (extracted.image && 
              !extracted.image.startsWith('data:') && 
              extracted.image.startsWith('http') &&
              (!tool.image || tool.image.startsWith('data:'))) {
            await supabase
              .from('ai_tools')
              .update({ image: extracted.image })
              .eq('id', tool.id);
            results.imagesUpdated++;
          }

          // Save FAQ
          if (extracted.faq && Array.isArray(extracted.faq) && extracted.faq.length > 0) {
            await supabase.from('tool_faqs').delete().eq('tool_id', tool.id);
            
            const faqsToInsert = await Promise.all(
              extracted.faq.slice(0, 10).map(async (faq: any, index: number) => {
                const question_ar = faq.question_ar || faq.question || '';
                const answer_ar = faq.answer_ar || faq.answer || '';
                
                const [question_en, answer_en] = await Promise.all([
                  translateToEnglish(question_ar, geminiKey),
                  translateToEnglish(answer_ar, geminiKey),
                ]);
                return {
                  tool_id: tool.id,
                  question: question_en,
                  question_ar,
                  answer: answer_en,
                  answer_ar,
                  display_order: index,
                };
              })
            );
            
            await supabase.from('tool_faqs').insert(faqsToInsert);
            results.faqAdded += faqsToInsert.length;
          }

          // Save how_it_works
          if (extracted.how_it_works && Array.isArray(extracted.how_it_works) && extracted.how_it_works.length > 0) {
            await supabase.from('tool_how_it_works').delete().eq('tool_id', tool.id);
            
            const stepsToInsert = await Promise.all(
              extracted.how_it_works.slice(0, 10).map(async (step: any, index: number) => {
                const title_ar = step.title_ar || step.title || '';
                const description_ar = step.description_ar || step.description || '';
                
                const [title_en, description_en] = await Promise.all([
                  translateToEnglish(title_ar, geminiKey),
                  translateToEnglish(description_ar, geminiKey),
                ]);
                return {
                  tool_id: tool.id,
                  step_number: step.step_number || (index + 1),
                  title: title_en,
                  title_ar,
                  description: description_en,
                  description_ar,
                };
              })
            );
            
            await supabase.from('tool_how_it_works').insert(stepsToInsert);
            results.howItWorksAdded += stepsToInsert.length;
          }

          results.processed++;
          results.details.push({ 
            name: cleanName, 
            status: 'success',
            image: extracted.image ? true : false,
            faq: extracted.faq?.length || 0,
            howItWorks: extracted.how_it_works?.length || 0,
          });

          // Delay to avoid rate limiting
          await new Promise(resolve => setTimeout(resolve, 1500));

        } catch (err) {
          console.error(`Error processing ${tool.name}:`, err);
          results.errors++;
          results.details.push({ name: tool.name, status: 'error', error: String(err) });
        }
      }

      return new Response(
        JSON.stringify({ 
          success: true, 
          data: {
            ...results,
            nextOffset: startOffset + batchSize,
            hasMore: toolsToProcess.length === batchSize,
          }
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Action: Generate details using AI without scraping (fallback when Firecrawl credits are low)
    if (action === 'generate-details') {
      const batchSize = limit || 10;
      const startOffset = offset || 0;

      console.log(`Generating AI details: offset=${startOffset}, limit=${batchSize}`);

      // Get tools that need FAQ/how_it_works
      const { data: toolsToProcess, error: fetchError } = await supabase
        .from('ai_tools')
        .select('id, name, name_ar, description, description_ar, category, website, image')
        .order('name')
        .range(startOffset, startOffset + batchSize - 1);

      if (fetchError) {
        return new Response(
          JSON.stringify({ success: false, error: fetchError.message }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      if (!toolsToProcess || toolsToProcess.length === 0) {
        return new Response(
          JSON.stringify({ success: true, data: { processed: 0, message: 'No more tools to process' } }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Check existing FAQs and how_it_works
      const toolIds = toolsToProcess.map(t => t.id);
      const { data: existingFaqs } = await supabase
        .from('tool_faqs')
        .select('tool_id')
        .in('tool_id', toolIds);
      
      const { data: existingSteps } = await supabase
        .from('tool_how_it_works')
        .select('tool_id')
        .in('tool_id', toolIds);

      const toolsWithFaq = new Set((existingFaqs || []).map(f => f.tool_id));
      const toolsWithSteps = new Set((existingSteps || []).map(s => s.tool_id));

      const results = {
        processed: 0,
        faqAdded: 0,
        howItWorksAdded: 0,
        skipped: 0,
        errors: 0,
        details: [] as any[],
      };

      for (const tool of toolsToProcess) {
        // Skip if already has FAQ and steps
        if (toolsWithFaq.has(tool.id) && toolsWithSteps.has(tool.id)) {
          results.skipped++;
          results.details.push({ name: tool.name, status: 'skipped', reason: 'already has data' });
          continue;
        }

        try {
          console.log(`Generating details for: ${tool.name}`);

          // Generate FAQ and how_it_works using AI
          const generateResponse = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{
                parts: [{
                  text: `Generate FAQ and how-to-use guide for this AI tool.

Tool Name: ${tool.name}
Description: ${tool.description || tool.description_ar || 'AI tool'}
Category: ${tool.category}
Website: ${tool.website}

Return a JSON object with:
- faq: array of 5 objects with {question_ar: string, answer_ar: string} - questions and answers in Arabic about this tool (pricing, features, usage, alternatives, etc.)
- how_it_works: array of 4 objects with {step_number: number, title_ar: string, description_ar: string} - steps in Arabic explaining how to use this tool

Make the content realistic, helpful, and specific to this tool.
Return ONLY valid JSON object.`
                }]
              }],
              generationConfig: { temperature: 0.7, maxOutputTokens: 3000 }
            })
          });

          const generateData = await generateResponse.json();
          console.log(`Gemini response for ${tool.name}:`, JSON.stringify(generateData).substring(0, 500));
          
          const generateText = generateData.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
          console.log(`Generated text for ${tool.name}:`, generateText.substring(0, 300));
          
          let generated: any = {};
          try {
            const jsonMatch = generateText.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
              generated = JSON.parse(jsonMatch[0]);
              console.log(`Parsed JSON for ${tool.name}: faq=${generated.faq?.length || 0}, how_it_works=${generated.how_it_works?.length || 0}`);
            } else {
              console.log(`No JSON found for ${tool.name}`);
            }
          } catch (e) {
            console.error(`Parse error for ${tool.name}:`, e);
            results.errors++;
            results.details.push({ name: tool.name, status: 'error', reason: 'parse error' });
            continue;
          }

          // Save FAQ if not exists
          if (!toolsWithFaq.has(tool.id) && generated.faq && Array.isArray(generated.faq) && generated.faq.length > 0) {
            const faqsToInsert = await Promise.all(
              generated.faq.slice(0, 8).map(async (faq: any, index: number) => {
                const question_ar = faq.question_ar || faq.question || '';
                const answer_ar = faq.answer_ar || faq.answer || '';
                
                const [question_en, answer_en] = await Promise.all([
                  translateToEnglish(question_ar, geminiKey),
                  translateToEnglish(answer_ar, geminiKey),
                ]);
                return {
                  tool_id: tool.id,
                  question: question_en,
                  question_ar,
                  answer: answer_en,
                  answer_ar,
                  display_order: index,
                };
              })
            );
            
            await supabase.from('tool_faqs').insert(faqsToInsert);
            results.faqAdded += faqsToInsert.length;
          }

          // Save how_it_works if not exists
          if (!toolsWithSteps.has(tool.id) && generated.how_it_works && Array.isArray(generated.how_it_works) && generated.how_it_works.length > 0) {
            const stepsToInsert = await Promise.all(
              generated.how_it_works.slice(0, 6).map(async (step: any, index: number) => {
                const title_ar = step.title_ar || step.title || '';
                const description_ar = step.description_ar || step.description || '';
                
                const [title_en, description_en] = await Promise.all([
                  translateToEnglish(title_ar, geminiKey),
                  translateToEnglish(description_ar, geminiKey),
                ]);
                return {
                  tool_id: tool.id,
                  step_number: step.step_number || (index + 1),
                  title: title_en,
                  title_ar,
                  description: description_en,
                  description_ar,
                };
              })
            );
            
            await supabase.from('tool_how_it_works').insert(stepsToInsert);
            results.howItWorksAdded += stepsToInsert.length;
          }

          results.processed++;
          results.details.push({ 
            name: tool.name, 
            status: 'success',
            faq: generated.faq?.length || 0,
            howItWorks: generated.how_it_works?.length || 0,
          });

          // Small delay to avoid rate limiting
          await new Promise(resolve => setTimeout(resolve, 500));

        } catch (err) {
          console.error(`Error generating for ${tool.name}:`, err);
          results.errors++;
          results.details.push({ name: tool.name, status: 'error', error: String(err) });
        }
      }

      return new Response(
        JSON.stringify({ 
          success: true, 
          data: {
            ...results,
            nextOffset: startOffset + batchSize,
            hasMore: toolsToProcess.length === batchSize,
          }
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Action: Fetch images using Clearbit and Google Favicons
    if (action === 'fetch-images') {
      const batchSize = limit || 20;
      const startOffset = offset || 0;

      console.log(`Fetching images: offset=${startOffset}, limit=${batchSize}`);

      // Get tools without images or with base64/null images
      const { data: toolsToProcess, error: fetchError } = await supabase
        .from('ai_tools')
        .select('id, name, website, image')
        .order('name')
        .range(startOffset, startOffset + batchSize - 1);

      if (fetchError) {
        return new Response(
          JSON.stringify({ success: false, error: fetchError.message }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      if (!toolsToProcess || toolsToProcess.length === 0) {
        return new Response(
          JSON.stringify({ success: true, data: { processed: 0, message: 'No more tools to process' } }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      const results = {
        processed: 0,
        imagesUpdated: 0,
        skipped: 0,
        errors: 0,
        details: [] as any[],
      };

      for (const tool of toolsToProcess) {
        // Skip if already has a valid image URL
        if (tool.image && !tool.image.startsWith('data:') && tool.image.startsWith('http')) {
          results.skipped++;
          results.details.push({ name: tool.name, status: 'skipped', reason: 'already has image' });
          continue;
        }

        try {
          let imageUrl: string | null = null;
          let domain = '';

          // Extract domain from website URL
          try {
            const url = new URL(tool.website);
            domain = url.hostname.replace('www.', '');
          } catch {
            domain = tool.website.replace(/^https?:\/\//, '').replace('www.', '').split('/')[0];
          }

          console.log(`Fetching image for ${tool.name} from domain: ${domain}`);

          // Method 1: Try Clearbit Logo API (high quality)
          const clearbitUrl = `https://logo.clearbit.com/${domain}`;
          try {
            const clearbitResponse = await fetch(clearbitUrl, { method: 'HEAD' });
            if (clearbitResponse.ok) {
              imageUrl = clearbitUrl;
              console.log(`Found Clearbit logo for ${tool.name}`);
            }
          } catch (e) {
            console.log(`Clearbit failed for ${domain}`);
          }

          // Method 2: Try Google Favicons API (fallback)
          if (!imageUrl) {
            const googleFaviconUrl = `https://www.google.com/s2/favicons?domain=${domain}&sz=128`;
            try {
              const googleResponse = await fetch(googleFaviconUrl, { method: 'HEAD' });
              if (googleResponse.ok) {
                imageUrl = googleFaviconUrl;
                console.log(`Found Google favicon for ${tool.name}`);
              }
            } catch (e) {
              console.log(`Google favicon failed for ${domain}`);
            }
          }

          // Method 3: Try DuckDuckGo icons
          if (!imageUrl) {
            const duckduckgoUrl = `https://icons.duckduckgo.com/ip3/${domain}.ico`;
            try {
              const duckResponse = await fetch(duckduckgoUrl, { method: 'HEAD' });
              if (duckResponse.ok) {
                imageUrl = duckduckgoUrl;
                console.log(`Found DuckDuckGo icon for ${tool.name}`);
              }
            } catch (e) {
              console.log(`DuckDuckGo failed for ${domain}`);
            }
          }

          if (imageUrl) {
            // Update database with the image URL
            const { error: updateError } = await supabase
              .from('ai_tools')
              .update({ image: imageUrl })
              .eq('id', tool.id);

            if (updateError) {
              console.error(`Update error for ${tool.name}:`, updateError);
              results.errors++;
              results.details.push({ name: tool.name, status: 'error', error: updateError.message });
            } else {
              results.imagesUpdated++;
              results.details.push({ name: tool.name, status: 'success', image: imageUrl });
            }
          } else {
            results.details.push({ name: tool.name, status: 'no-image', domain });
          }

          results.processed++;

        } catch (err) {
          console.error(`Error processing ${tool.name}:`, err);
          results.errors++;
          results.details.push({ name: tool.name, status: 'error', error: String(err) });
        }
      }

      return new Response(
        JSON.stringify({ 
          success: true, 
          data: {
            ...results,
            nextOffset: startOffset + batchSize,
            hasMore: toolsToProcess.length === batchSize,
          }
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ success: false, error: 'Invalid action. Use: auto-scrape, map, scrape-tool, save-tools, scrape-tool-details, generate-details, fetch-images' }),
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
