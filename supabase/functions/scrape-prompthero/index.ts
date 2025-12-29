import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const GEMINI_API_KEY = Deno.env.get('GEMINI_API_KEY');

// Categories to scrape from PromptHero
const PROMPTHERO_CATEGORIES = [
  { slug: 'chatgpt-prompts', name: 'ChatGPT' },
  { slug: 'midjourney-prompts', name: 'Midjourney' },
  { slug: 'stable-diffusion-prompts', name: 'Stable Diffusion' },
  { slug: 'dall-e-prompts', name: 'DALL-E' },
  { slug: 'flux-prompts', name: 'FLUX' },
  { slug: 'leonardo-ai-prompts', name: 'Leonardo AI' },
];

async function fetchPage(url: string): Promise<string> {
  console.log(`Fetching: ${url}`);
  const response = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
      'Accept-Language': 'en-US,en;q=0.5',
    }
  });
  
  if (!response.ok) {
    throw new Error(`Failed to fetch ${url}: ${response.status}`);
  }
  
  return await response.text();
}

async function translateWithGemini(text: string): Promise<string> {
  if (!GEMINI_API_KEY) {
    console.warn('No Gemini API key, returning original text');
    return text;
  }

  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: `Translate the following text to Arabic. Keep it natural and professional. Only return the translation, nothing else.

Text: ${text}`
          }]
        }],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 2000
        }
      })
    });

    const data = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || text;
  } catch (error) {
    console.error('Translation error:', error);
    return text;
  }
}

function extractPromptsFromHTML(html: string): Array<{prompt: string, image?: string, url?: string}> {
  const prompts: Array<{prompt: string, image?: string, url?: string}> = [];
  
  // Match prompt cards - looking for the prompt text in the page
  const promptRegex = /\[Remix this prompt\].*?\n\n([\s\S]*?)(?=\n\n\d+\d+|\n\n\[!\[|$)/g;
  let match;
  
  // Alternative: Look for text between image cards
  const sections = html.split('[Remix this prompt]');
  
  for (let i = 1; i < sections.length && prompts.length < 50; i++) {
    const section = sections[i];
    
    // Get the prompt text (after the remix link, before the next section)
    const lines = section.split('\n').filter(line => line.trim());
    const promptLines: string[] = [];
    
    for (const line of lines) {
      // Skip lines that are just numbers (likes/views counters)
      if (/^\d+$/.test(line.trim())) continue;
      // Skip markdown image links
      if (line.startsWith('[![') || line.startsWith('![')) continue;
      // Skip internal links
      if (line.startsWith('[') && line.includes('prompthero.com')) continue;
      // Stop at next section marker
      if (line.includes('Remix this prompt')) break;
      
      if (line.trim().length > 10) {
        promptLines.push(line.trim());
      }
    }
    
    const promptText = promptLines.join('\n').trim();
    
    if (promptText.length > 20) {
      // Extract image URL if available
      const imageMatch = section.match(/!\[.*?\]\((https:\/\/[^)]+)\)/);
      const urlMatch = sections[i-1]?.match(/\(https:\/\/prompthero\.com\/prompt\/([^)]+)\)/);
      
      prompts.push({
        prompt: promptText.substring(0, 2000), // Limit length
        image: imageMatch?.[1],
        url: urlMatch ? `https://prompthero.com/prompt/${urlMatch[1]}` : undefined
      });
    }
  }
  
  return prompts;
}

async function scrapeCategory(category: {slug: string, name: string}): Promise<Array<{
  title: string;
  title_ar: string;
  prompt_example: string;
  prompt_example_ar: string;
  category: string;
  purpose: string;
  purpose_ar: string;
  compatible_tools: string[];
}>> {
  const url = `https://prompthero.com/${category.slug}`;
  console.log(`\nScraping category: ${category.name} from ${url}`);
  
  try {
    const html = await fetchPage(url);
    const extractedPrompts = extractPromptsFromHTML(html);
    
    console.log(`Found ${extractedPrompts.length} prompts in ${category.name}`);
    
    const results = [];
    
    for (const extracted of extractedPrompts.slice(0, 15)) { // Limit per category
      const title = extracted.prompt.split('\n')[0].substring(0, 100);
      const title_ar = await translateWithGemini(title);
      const prompt_ar = await translateWithGemini(extracted.prompt.substring(0, 500));
      
      results.push({
        title: title,
        title_ar: title_ar,
        prompt_example: extracted.prompt,
        prompt_example_ar: prompt_ar,
        category: 'Prompt Hero',
        purpose: `${category.name} prompt from PromptHero`,
        purpose_ar: `أمر ${category.name} من PromptHero`,
        compatible_tools: [category.name, 'ChatGPT'],
      });
      
      // Small delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 500));
    }
    
    return results;
  } catch (error) {
    console.error(`Error scraping ${category.name}:`, error);
    return [];
  }
}

async function processInBackground(supabase: any) {
  console.log('Starting background processing of PromptHero...');
  let totalInserted = 0;
  
  for (const category of PROMPTHERO_CATEGORIES) {
    try {
      const prompts = await scrapeCategory(category);
      
      for (const prompt of prompts) {
        // Check if prompt already exists (by title)
        const { data: existing } = await supabase
          .from('engineering_prompts')
          .select('id')
          .eq('title', prompt.title)
          .eq('category', 'Prompt Hero')
          .maybeSingle();
        
        if (!existing) {
          const { error } = await supabase
            .from('engineering_prompts')
            .insert({
              ...prompt,
              published: true,
              featured: false,
              supported_languages: ['English', 'العربية'],
            });
          
          if (error) {
            console.error('Insert error:', error);
          } else {
            totalInserted++;
          }
        }
      }
      
      console.log(`Processed ${category.name}: ${prompts.length} prompts, total inserted: ${totalInserted}`);
      
      // Delay between categories
      await new Promise(resolve => setTimeout(resolve, 2000));
    } catch (error) {
      console.error(`Error processing category ${category.name}:`, error);
    }
  }
  
  console.log(`Background processing complete. Total prompts inserted: ${totalInserted}`);
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Start background processing
    EdgeRuntime.waitUntil(processInBackground(supabase));

    // Return immediate response
    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'PromptHero scraping started in background. Prompts will be added to the database shortly.',
        categories: PROMPTHERO_CATEGORIES.map(c => c.name)
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error: any) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
