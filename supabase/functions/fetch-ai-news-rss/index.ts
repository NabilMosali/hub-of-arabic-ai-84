import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
const GEMINI_API_KEY = Deno.env.get('GEMINI_API_KEY');

// Helper function for delays
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// RSS feeds for AI news (publicly accessible)
const RSS_FEEDS = [
  {
    url: 'https://www.artificialintelligence-news.com/feed/',
    name: 'AI News',
    category: 'AI News'
  },
  {
    url: 'https://news.mit.edu/topic/artificial-intelligence2-rss.xml',
    name: 'MIT AI News',
    category: 'Research'
  },
  {
    url: 'https://techcrunch.com/tag/artificial-intelligence/feed/',
    name: 'TechCrunch AI',
    category: 'Technology'
  }
];

// Translate to Arabic using Gemini API directly
async function translateToArabic(title: string, content: string): Promise<{ title_ar: string; content_ar: string }> {
  if (!GEMINI_API_KEY) {
    console.log('No GEMINI_API_KEY, skipping translation');
    return { title_ar: '', content_ar: '' };
  }

  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: `You are a professional translator. Translate the following English AI news to Arabic.
Return ONLY valid JSON with this exact format:
{"title_ar": "العنوان بالعربية", "content_ar": "المحتوى بالعربية"}
Keep technical terms and company names (like OpenAI, Google, ChatGPT) in their original English form.

Title: ${title}

Content: ${content}`
          }]
        }],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 2000,
        }
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Gemini API error:', response.status, errorText);
      return { title_ar: '', content_ar: '' };
    }

    const data = await response.json();
    const content_response = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    
    const jsonMatch = content_response.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return {
        title_ar: parsed.title_ar || '',
        content_ar: parsed.content_ar || ''
      };
    }
    return { title_ar: '', content_ar: '' };
  } catch (error) {
    console.error('Translation error:', error);
    return { title_ar: '', content_ar: '' };
  }
}

// Upload image to Supabase Storage
async function uploadImageToStorage(
  supabase: any, 
  imageUrl: string, 
  newsId: string
): Promise<string | null> {
  try {
    console.log(`Downloading image: ${imageUrl}`);
    
    const response = await fetch(imageUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      }
    });
    
    if (!response.ok) {
      console.error(`Failed to download image: ${response.status}`);
      return null;
    }
    
    const contentType = response.headers.get('content-type') || 'image/jpeg';
    const extension = contentType.includes('png') ? 'png' : 
                      contentType.includes('gif') ? 'gif' : 
                      contentType.includes('webp') ? 'webp' : 'jpg';
    
    const imageData = await response.arrayBuffer();
    const fileName = `${newsId}.${extension}`;
    
    const { data, error } = await supabase.storage
      .from('news-images')
      .upload(fileName, imageData, {
        contentType,
        upsert: true
      });
    
    if (error) {
      console.error('Storage upload error:', error);
      return null;
    }
    
    const { data: urlData } = supabase.storage
      .from('news-images')
      .getPublicUrl(fileName);
    
    console.log(`Image uploaded: ${urlData.publicUrl}`);
    return urlData.publicUrl;
  } catch (error) {
    console.error('Image upload error:', error);
    return null;
  }
}

// Parse RSS XML
function parseRSSItem(itemXml: string, feedName: string, defaultCategory: string) {
  const getTagContent = (tag: string): string => {
    const match = itemXml.match(new RegExp(`<${tag}[^>]*><!\\[CDATA\\[([^\\]]*?)\\]\\]><\\/${tag}>`, 'i')) ||
                  itemXml.match(new RegExp(`<${tag}[^>]*>([^<]*)<\\/${tag}>`, 'i'));
    return match ? match[1].trim() : '';
  };
  
  const title = getTagContent('title');
  const link = getTagContent('link') || getTagContent('guid');
  const description = getTagContent('description') || getTagContent('content:encoded');
  const pubDate = getTagContent('pubDate');
  
  // Extract image from various possible locations
  let imageUrl = '';
  const mediaMatch = itemXml.match(/url="([^"]+\.(jpg|jpeg|png|gif|webp)[^"]*)"/i) ||
                     itemXml.match(/<media:content[^>]*url="([^"]+)"/i) ||
                     itemXml.match(/<enclosure[^>]*url="([^"]+)"/i) ||
                     itemXml.match(/<img[^>]*src="([^"]+)"/i);
  if (mediaMatch) {
    imageUrl = mediaMatch[1];
  }
  
  // Clean description from HTML
  let cleanDescription = description
    .replace(/<!\[CDATA\[/g, '')
    .replace(/\]\]>/g, '')
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
  
  return {
    title,
    link,
    description: cleanDescription.substring(0, 2000),
    summary: cleanDescription.substring(0, 200) + (cleanDescription.length > 200 ? '...' : ''),
    imageUrl,
    pubDate,
    source: feedName,
    category: defaultCategory
  };
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('Starting RSS AI news fetcher...');
    
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    let maxArticles = 15;
    let translateEnabled = true;
    let uploadImages = true;
    
    try {
      const body = await req.json();
      if (body.maxArticles) maxArticles = Math.min(body.maxArticles, 30);
      if (body.translate === false) translateEnabled = false;
      if (body.uploadImages === false) uploadImages = false;
    } catch {}

    const results = {
      scraped: 0,
      translated: 0,
      imagesUploaded: 0,
      errors: [] as string[],
      articles: [] as string[]
    };

    for (const feed of RSS_FEEDS) {
      try {
        console.log(`Fetching RSS: ${feed.name} - ${feed.url}`);
        
        const response = await fetch(feed.url, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (compatible; AI News Aggregator)',
            'Accept': 'application/rss+xml, application/xml, text/xml',
          }
        });
        
        if (!response.ok) {
          console.error(`Failed to fetch ${feed.name}: ${response.status}`);
          results.errors.push(`Failed: ${feed.name}`);
          continue;
        }
        
        const xml = await response.text();
        console.log(`Got ${xml.length} bytes from ${feed.name}`);
        
        // Extract items
        const itemPattern = /<item>([\s\S]*?)<\/item>/gi;
        const items: string[] = [];
        let match;
        while ((match = itemPattern.exec(xml)) !== null && items.length < maxArticles) {
          items.push(match[1]);
        }
        
        console.log(`Found ${items.length} items in ${feed.name}`);
        
        for (const itemXml of items) {
          try {
            const article = parseRSSItem(itemXml, feed.name, feed.category);
            
            if (!article.title || !article.link) continue;
            
            // Check if exists
            const { data: existing } = await supabase
              .from('news')
              .select('id')
              .eq('url', article.link)
              .single();
            
            if (existing) continue;
            
            const newsId = crypto.randomUUID();
            
            // Upload image
            let finalImageUrl = article.imageUrl;
            if (uploadImages && article.imageUrl) {
              const storedUrl = await uploadImageToStorage(supabase, article.imageUrl, newsId);
              if (storedUrl) {
                finalImageUrl = storedUrl;
                results.imagesUploaded++;
              }
            }
            
            // Translate to Arabic
            let title_ar = '';
            let content_ar = '';
            if (translateEnabled && GEMINI_API_KEY) {
              try {
                const translation = await translateToArabic(article.title, article.description);
                title_ar = translation.title_ar;
                content_ar = translation.content_ar;
                if (title_ar) results.translated++;
                await sleep(300);
              } catch (err) {
                console.error('Translation error:', err);
              }
            }
            
            // Insert
            const { error: insertError } = await supabase
              .from('news')
              .insert({
                id: newsId,
                title: article.title,
                title_ar: title_ar || article.title,
                summary: article.summary,
                summary_ar: content_ar?.substring(0, 200) || article.summary,
                content: article.description,
                content_ar: content_ar || article.description,
                source: article.source,
                url: article.link,
                image: finalImageUrl,
                category: article.category,
                published: true,
                trending: false,
                urgent: false
              });
            
            if (insertError) {
              console.error('Insert error:', insertError);
              results.errors.push(`Insert failed: ${article.title.substring(0, 30)}`);
            } else {
              results.scraped++;
              results.articles.push(article.title.substring(0, 50) + '...');
              console.log(`Saved: ${article.title.substring(0, 50)}`);
            }
            
          } catch (itemError) {
            console.error('Item error:', itemError);
          }
        }
        
        await sleep(500); // Delay between feeds
        
      } catch (feedError) {
        console.error(`Feed error (${feed.name}):`, feedError);
        results.errors.push(`Feed error: ${feed.name}`);
      }
    }

    console.log('RSS fetch complete:', results);

    return new Response(JSON.stringify({
      success: true,
      message: `تم سحب ${results.scraped} خبر، ترجمة ${results.translated}، رفع ${results.imagesUploaded} صورة`,
      ...results
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('RSS fetcher error:', error);
    return new Response(JSON.stringify({
      success: false,
      error: error.message
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});
