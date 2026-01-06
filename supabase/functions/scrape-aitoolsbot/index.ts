import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const FIRECRAWL_API_KEY = Deno.env.get('FIRECRAWL_API_KEY');
const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

interface ToolDetails {
  name: string;
  description: string;
  description_ar: string;
  detailed_description: string;
  detailed_description_ar: string;
  category: string;
  pricing: string;
  website: string;
  image: string | null;
  features: string[];
  use_cases: string[];
  use_cases_ar: string[];
  advantages: string[];
  advantages_ar: string[];
  supported_languages: string[];
  arabic_support: boolean;
}

async function scrapeToolPage(toolSlug: string): Promise<string | null> {
  const url = `https://aitoolsbot.com/tool/${toolSlug}`;
  
  console.log(`Scraping: ${url}`);
  
  try {
    const response = await fetch('https://api.firecrawl.dev/v1/scrape', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${FIRECRAWL_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        url: url,
        formats: ['markdown'],
        onlyMainContent: true,
      }),
    });

    const data = await response.json();
    
    if (!response.ok) {
      console.error('Firecrawl error:', data);
      return null;
    }

    return data.data?.markdown || data.markdown || null;
  } catch (error) {
    console.error('Error scraping:', error);
    return null;
  }
}

async function translateToArabic(text: string): Promise<string> {
  const openAIApiKey = Deno.env.get('OPENAI_API_KEY');
  
  if (!openAIApiKey || !text) {
    return text;
  }

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openAIApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { 
            role: 'system', 
            content: 'You are a translator. Translate the following text to Arabic. Only return the translation, nothing else.'
          },
          { role: 'user', content: text }
        ],
        max_tokens: 1000,
      }),
    });

    const data = await response.json();
    return data.choices?.[0]?.message?.content || text;
  } catch (error) {
    console.error('Translation error:', error);
    return text;
  }
}

function parseToolDetails(markdown: string, toolName: string): Partial<ToolDetails> {
  const details: Partial<ToolDetails> = {
    name: toolName,
    features: [],
    use_cases: [],
    advantages: [],
    supported_languages: ['English'],
  };

  // Extract description - look for content after the tool name
  const descriptionMatch = markdown.match(/(?:^|\n)([^#\n][^\n]{50,300})/);
  if (descriptionMatch) {
    details.description = descriptionMatch[1].trim();
  }

  // Extract detailed description - longer content
  const detailedMatch = markdown.match(/(?:Overview|About|Description|What is)[:\s]*\n?([\s\S]{100,1000}?)(?=\n#|\n\*\*|$)/i);
  if (detailedMatch) {
    details.detailed_description = detailedMatch[1].trim().replace(/\n+/g, ' ');
  } else {
    details.detailed_description = details.description || '';
  }

  // Extract features
  const featuresMatch = markdown.match(/(?:Features|Key Features|Main Features)[:\s]*\n([\s\S]*?)(?=\n#|\n\*\*[A-Z]|$)/i);
  if (featuresMatch) {
    const features = featuresMatch[1]
      .split('\n')
      .filter(line => line.match(/^[-*•]\s/))
      .map(line => line.replace(/^[-*•]\s+/, '').trim())
      .filter(f => f.length > 5);
    details.features = features.slice(0, 10);
  }

  // Extract use cases
  const useCasesMatch = markdown.match(/(?:Use Cases|Use-cases|Applications|Who is it for)[:\s]*\n([\s\S]*?)(?=\n#|\n\*\*[A-Z]|$)/i);
  if (useCasesMatch) {
    const useCases = useCasesMatch[1]
      .split('\n')
      .filter(line => line.match(/^[-*•]\s/))
      .map(line => line.replace(/^[-*•]\s+/, '').trim())
      .filter(u => u.length > 5);
    details.use_cases = useCases.slice(0, 8);
  }

  // Extract advantages/benefits
  const advantagesMatch = markdown.match(/(?:Benefits|Advantages|Pros|Why use)[:\s]*\n([\s\S]*?)(?=\n#|\n\*\*[A-Z]|$)/i);
  if (advantagesMatch) {
    const advantages = advantagesMatch[1]
      .split('\n')
      .filter(line => line.match(/^[-*•]\s/))
      .map(line => line.replace(/^[-*•]\s+/, '').trim())
      .filter(a => a.length > 5);
    details.advantages = advantages.slice(0, 8);
  }

  // Extract pricing
  const pricingMatch = markdown.match(/(?:Pricing|Price|Cost)[:\s]*([^\n]*)/i);
  if (pricingMatch) {
    const pricing = pricingMatch[1].trim().toLowerCase();
    if (pricing.includes('free')) {
      details.pricing = 'free';
    } else if (pricing.includes('freemium')) {
      details.pricing = 'freemium';
    } else if (pricing.includes('paid') || pricing.includes('$')) {
      details.pricing = 'paid';
    }
  }

  // Extract category
  const categoryMatch = markdown.match(/(?:Category|Type)[:\s]*([^\n]*)/i);
  if (categoryMatch) {
    details.category = categoryMatch[1].trim();
  }

  // Check for Arabic support
  const arabicMatch = markdown.match(/(?:arabic|عربي|العربية)/i);
  details.arabic_support = !!arabicMatch;

  // Extract website
  const websiteMatch = markdown.match(/(?:Website|Visit|Link)[:\s]*\[?([^\]\n]*)\]?\(?([^)\n]*)\)?/i);
  if (websiteMatch) {
    details.website = websiteMatch[2] || websiteMatch[1];
  }

  // Extract image
  const imageMatch = markdown.match(/!\[[^\]]*\]\(([^)]+)\)/);
  if (imageMatch) {
    details.image = imageMatch[1];
  }

  return details;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { toolNames, limit = 10 } = await req.json();
    
    if (!FIRECRAWL_API_KEY) {
      throw new Error('FIRECRAWL_API_KEY not configured');
    }

    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      throw new Error('Supabase credentials not configured');
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    
    const results: any[] = [];
    const toolsToProcess = toolNames?.slice(0, limit) || [];

    // If no specific tools provided, get tools from database that need details
    if (toolsToProcess.length === 0) {
      const { data: tools, error } = await supabase
        .from('ai_tools')
        .select('name')
        .or('detailed_description.is.null,detailed_description.eq.')
        .limit(limit);

      if (error) {
        throw error;
      }

      if (tools) {
        toolsToProcess.push(...tools.map(t => t.name));
      }
    }

    console.log(`Processing ${toolsToProcess.length} tools`);

    for (const toolName of toolsToProcess) {
      try {
        // Create URL-friendly slug from tool name
        const slug = toolName.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
        
        console.log(`Processing: ${toolName} (slug: ${slug})`);
        
        // Scrape the tool page
        const markdown = await scrapeToolPage(slug);
        
        if (!markdown) {
          console.log(`No content found for: ${toolName}`);
          results.push({ tool: toolName, status: 'no_content' });
          continue;
        }

        // Parse the details
        const details = parseToolDetails(markdown, toolName);
        
        // Translate to Arabic if we have descriptions
        if (details.description) {
          details.description_ar = await translateToArabic(details.description);
        }
        
        if (details.detailed_description) {
          details.detailed_description_ar = await translateToArabic(details.detailed_description);
        }

        if (details.use_cases && details.use_cases.length > 0) {
          details.use_cases_ar = await Promise.all(
            details.use_cases.slice(0, 5).map(uc => translateToArabic(uc))
          );
        }

        if (details.advantages && details.advantages.length > 0) {
          details.advantages_ar = await Promise.all(
            details.advantages.slice(0, 5).map(adv => translateToArabic(adv))
          );
        }

        // Update the database
        const { error: updateError } = await supabase
          .from('ai_tools')
          .update({
            detailed_description: details.detailed_description,
            detailed_description_ar: details.detailed_description_ar,
            features: details.features,
            use_cases: details.use_cases,
            use_cases_ar: details.use_cases_ar,
            advantages: details.advantages,
            advantages_ar: details.advantages_ar,
            supported_languages: details.supported_languages,
            arabic_support: details.arabic_support,
            ...(details.image && { image: details.image }),
          })
          .eq('name', toolName);

        if (updateError) {
          console.error(`Error updating ${toolName}:`, updateError);
          results.push({ tool: toolName, status: 'error', error: updateError.message });
        } else {
          console.log(`Successfully updated: ${toolName}`);
          results.push({ tool: toolName, status: 'success', details: details });
        }

        // Add delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 2000));
        
      } catch (toolError) {
        console.error(`Error processing ${toolName}:`, toolError);
        results.push({ tool: toolName, status: 'error', error: String(toolError) });
      }
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        processed: results.length,
        results 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in scrape-aitoolsbot:', error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message 
      }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});
