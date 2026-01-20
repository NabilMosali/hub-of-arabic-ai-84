import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');

// Helper function for delays
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Translate Arabic to English using Lovable AI
async function translateToEnglish(title: string, content: string): Promise<{ title_en: string; content_en: string }> {
  if (!LOVABLE_API_KEY) {
    console.log('No LOVABLE_API_KEY, skipping translation');
    return { title_en: '', content_en: '' };
  }

  try {
    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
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
            content: `You are a professional translator. Translate the following Arabic news to English.
Return ONLY valid JSON with this exact format:
{"title_en": "translated title", "content_en": "translated content"}
Keep technical terms, company names, and AI terminology in their original form.`
          },
          {
            role: 'user',
            content: `Title: ${title}\n\nContent: ${content}`
          }
        ],
        temperature: 0.3,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Translation API error:', response.status, errorText);
      if (response.status === 402 || response.status === 429) {
        throw new Error(`API limit: ${response.status}`);
      }
      return { title_en: '', content_en: '' };
    }

    const data = await response.json();
    const content_response = data.choices?.[0]?.message?.content || '';
    
    // Parse JSON response
    const jsonMatch = content_response.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return {
        title_en: parsed.title_en || '',
        content_en: parsed.content_en || ''
      };
    }
    return { title_en: '', content_en: '' };
  } catch (error) {
    console.error('Translation error:', error);
    throw error;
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
    
    // Get public URL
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

// Parse HTML to extract text content
function extractTextFromHtml(html: string): string {
  // Remove script and style tags
  let text = html.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '');
  text = text.replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '');
  // Remove HTML tags
  text = text.replace(/<[^>]+>/g, ' ');
  // Decode HTML entities
  text = text.replace(/&nbsp;/g, ' ');
  text = text.replace(/&amp;/g, '&');
  text = text.replace(/&lt;/g, '<');
  text = text.replace(/&gt;/g, '>');
  text = text.replace(/&quot;/g, '"');
  // Clean up whitespace
  text = text.replace(/\s+/g, ' ').trim();
  return text;
}

// Extract category from URL or content
function extractCategory(url: string, title: string): string {
  const urlLower = url.toLowerCase();
  const titleLower = title.toLowerCase();
  
  if (urlLower.includes('chatgpt') || titleLower.includes('chatgpt')) return 'ChatGPT';
  if (urlLower.includes('openai') || titleLower.includes('openai')) return 'OpenAI';
  if (urlLower.includes('google') || titleLower.includes('google') || titleLower.includes('جوجل')) return 'Google';
  if (urlLower.includes('microsoft') || titleLower.includes('microsoft') || titleLower.includes('مايكروسوفت')) return 'Microsoft';
  if (urlLower.includes('meta') || titleLower.includes('meta') || titleLower.includes('فيسبوك')) return 'Meta';
  if (urlLower.includes('apple') || titleLower.includes('apple') || titleLower.includes('آبل')) return 'Apple';
  if (urlLower.includes('nvidia') || titleLower.includes('nvidia')) return 'NVIDIA';
  if (urlLower.includes('claude') || titleLower.includes('claude') || titleLower.includes('anthropic')) return 'Anthropic';
  if (urlLower.includes('gemini') || titleLower.includes('gemini') || titleLower.includes('جيميني')) return 'Gemini';
  if (titleLower.includes('روبوت') || titleLower.includes('robot')) return 'Robotics';
  if (titleLower.includes('صورة') || titleLower.includes('image')) return 'Image AI';
  if (titleLower.includes('فيديو') || titleLower.includes('video')) return 'Video AI';
  
  return 'AI News';
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('Starting ainewsarabia scraper...');
    
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get options from request body
    let maxArticles = 20;
    let translateEnabled = true;
    let uploadImages = true;
    
    try {
      const body = await req.json();
      if (body.maxArticles) maxArticles = Math.min(body.maxArticles, 50);
      if (body.translate === false) translateEnabled = false;
      if (body.uploadImages === false) uploadImages = false;
    } catch {
      // Use defaults
    }

    const results = {
      scraped: 0,
      translated: 0,
      imagesUploaded: 0,
      errors: [] as string[],
      articles: [] as string[]
    };

    // Browser-like headers to bypass protection
    const browserHeaders = {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7',
      'Accept-Language': 'ar-SA,ar;q=0.9,en-US;q=0.8,en;q=0.7',
      'Accept-Encoding': 'gzip, deflate, br',
      'Cache-Control': 'max-age=0',
      'Sec-Ch-Ua': '"Not A(Brand";v="99", "Google Chrome";v="121", "Chromium";v="121"',
      'Sec-Ch-Ua-Mobile': '?0',
      'Sec-Ch-Ua-Platform': '"Windows"',
      'Sec-Fetch-Dest': 'document',
      'Sec-Fetch-Mode': 'navigate',
      'Sec-Fetch-Site': 'none',
      'Sec-Fetch-User': '?1',
      'Upgrade-Insecure-Requests': '1',
      'Referer': 'https://www.google.com/',
    };

    // Fetch the main page
    console.log('Fetching ainewsarabia.com...');
    const mainPageResponse = await fetch('https://ainewsarabia.com/', {
      headers: browserHeaders,
    });

    if (!mainPageResponse.ok) {
      // Try with different approach - fetch RSS/sitemap
      console.log(`Main page returned ${mainPageResponse.status}, trying alternative...`);
      
      // Try the feed URL
      const feedResponse = await fetch('https://ainewsarabia.com/feed/', {
        headers: browserHeaders,
      });
      
      if (feedResponse.ok) {
        const feedXml = await feedResponse.text();
        console.log('Got RSS feed, parsing...');
        
        // Extract links from RSS feed
        const rssLinks = new Set<string>();
        const itemPattern = /<link>([^<]+)<\/link>/g;
        let match;
        while ((match = itemPattern.exec(feedXml)) !== null) {
          const url = match[1].trim();
          if (url.startsWith('https://ainewsarabia.com/') && 
              !url.includes('/category/') && 
              url !== 'https://ainewsarabia.com/') {
            rssLinks.add(url);
          }
        }
        
        // Use RSS links instead
        if (rssLinks.size > 0) {
          console.log(`Found ${rssLinks.size} articles from RSS`);
          const links = Array.from(rssLinks).slice(0, maxArticles);
          
          for (const articleUrl of links) {
            try {
              console.log(`Processing: ${articleUrl}`);
              
              // Check if already exists
              const { data: existing } = await supabase
                .from('news')
                .select('id')
                .eq('url', articleUrl)
                .single();
              
              if (existing) {
                console.log('Article already exists, skipping');
                continue;
              }
              
              // Fetch article
              await sleep(500);
              const articleResponse = await fetch(articleUrl, { headers: browserHeaders });
              
              if (!articleResponse.ok) {
                console.error(`Failed to fetch article: ${articleResponse.status}`);
                continue;
              }
              
              const articleHtml = await articleResponse.text();
              
              // Extract title
              let title = '';
              const titleMatch = articleHtml.match(/<title>([^<|]+)/i) ||
                                articleHtml.match(/<h1[^>]*>([^<]+)<\/h1>/i);
              if (titleMatch) {
                title = titleMatch[1].trim();
              }
              
              if (!title || title.length < 5) continue;
              
              // Extract content
              let content = '';
              const contentMatch = articleHtml.match(/<div[^>]*class="[^"]*entry-content[^"]*"[^>]*>([\s\S]*?)<\/div>/i);
              if (contentMatch) {
                content = extractTextFromHtml(contentMatch[1]);
              }
              
              // Extract image from og:image
              let imageUrl = '';
              const imgMatch = articleHtml.match(/<meta[^>]*property="og:image"[^>]*content="([^"]+)"/i);
              if (imgMatch) {
                imageUrl = imgMatch[1];
              }
              
              const summary = content.substring(0, 200) + (content.length > 200 ? '...' : '');
              const category = extractCategory(articleUrl, title);
              const newsId = crypto.randomUUID();
              
              // Upload image
              let finalImageUrl = imageUrl;
              if (uploadImages && imageUrl) {
                const storedUrl = await uploadImageToStorage(supabase, imageUrl, newsId);
                if (storedUrl) {
                  finalImageUrl = storedUrl;
                  results.imagesUploaded++;
                }
              }
              
              // Translate
              let title_en = '';
              let content_en = '';
              if (translateEnabled && LOVABLE_API_KEY) {
                try {
                  const translation = await translateToEnglish(title, content.substring(0, 2000));
                  title_en = translation.title_en;
                  content_en = translation.content_en;
                  if (title_en) results.translated++;
                  await sleep(500);
                } catch {
                  translateEnabled = false;
                }
              }
              
              // Insert
              const { error: insertError } = await supabase
                .from('news')
                .insert({
                  id: newsId,
                  title: title_en || title,
                  title_ar: title,
                  summary: content_en?.substring(0, 200) || summary,
                  summary_ar: summary,
                  content: content_en || content,
                  content_ar: content,
                  source: 'ainewsarabia.com',
                  url: articleUrl,
                  image: finalImageUrl,
                  category,
                  published: true,
                  trending: false,
                  urgent: false
                });
              
              if (!insertError) {
                results.scraped++;
                results.articles.push(title.substring(0, 50) + '...');
              }
              
            } catch (articleError) {
              console.error(`Error processing ${articleUrl}:`, articleError);
            }
          }
          
          return new Response(JSON.stringify({
            success: true,
            message: `تم سحب ${results.scraped} خبر من RSS، ترجمة ${results.translated}، رفع ${results.imagesUploaded} صورة`,
            ...results
          }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
          });
        }
      }
      
      throw new Error(`Failed to fetch main page: ${mainPageResponse.status}`);
    }

    const mainPageHtml = await mainPageResponse.text();
    console.log(`Fetched main page: ${mainPageHtml.length} bytes`);

    // Extract article links - looking for common patterns
    const linkPatterns = [
      /href="(https:\/\/ainewsarabia\.com\/[^"]+)"/g,
      /href="(\/[^"]+)"/g
    ];

    const foundLinks = new Set<string>();
    
    for (const pattern of linkPatterns) {
      let match;
      while ((match = pattern.exec(mainPageHtml)) !== null) {
        let url = match[1];
        
        // Skip non-article URLs
        if (url.includes('/category/') || 
            url.includes('/tag/') || 
            url.includes('/author/') ||
            url.includes('/page/') ||
            url.includes('#') ||
            url.includes('.jpg') ||
            url.includes('.png') ||
            url.includes('.css') ||
            url.includes('.js') ||
            url === '/' ||
            url === 'https://ainewsarabia.com/' ||
            url === 'https://ainewsarabia.com') {
          continue;
        }
        
        // Make relative URLs absolute
        if (url.startsWith('/')) {
          url = `https://ainewsarabia.com${url}`;
        }
        
        // Only include ainewsarabia.com URLs
        if (url.startsWith('https://ainewsarabia.com/')) {
          foundLinks.add(url);
        }
      }
    }

    console.log(`Found ${foundLinks.size} potential article links`);

    // Process articles
    const links = Array.from(foundLinks).slice(0, maxArticles);
    
    for (const articleUrl of links) {
      try {
        console.log(`Processing: ${articleUrl}`);
        
        // Check if already exists
        const { data: existing } = await supabase
          .from('news')
          .select('id')
          .eq('url', articleUrl)
          .single();
        
        if (existing) {
          console.log('Article already exists, skipping');
          continue;
        }
        
        // Fetch article page
        const articleResponse = await fetch(articleUrl, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          }
        });
        
        if (!articleResponse.ok) {
          console.error(`Failed to fetch article: ${articleResponse.status}`);
          results.errors.push(`Failed to fetch: ${articleUrl}`);
          continue;
        }
        
        const articleHtml = await articleResponse.text();
        
        // Extract title - try multiple selectors
        let title = '';
        const titlePatterns = [
          /<h1[^>]*class="[^"]*entry-title[^"]*"[^>]*>([^<]+)<\/h1>/i,
          /<h1[^>]*>([^<]+)<\/h1>/i,
          /<title>([^<|]+)/i
        ];
        
        for (const pattern of titlePatterns) {
          const match = articleHtml.match(pattern);
          if (match) {
            title = match[1].trim();
            break;
          }
        }
        
        if (!title) {
          console.log('No title found, skipping');
          continue;
        }
        
        // Extract content
        let content = '';
        const contentMatch = articleHtml.match(/<div[^>]*class="[^"]*entry-content[^"]*"[^>]*>([\s\S]*?)<\/div>/i);
        if (contentMatch) {
          content = extractTextFromHtml(contentMatch[1]);
        }
        
        // Extract summary (first 200 chars of content)
        const summary = content.substring(0, 200) + (content.length > 200 ? '...' : '');
        
        // Extract image
        let imageUrl = '';
        const imagePatterns = [
          /<img[^>]*class="[^"]*wp-post-image[^"]*"[^>]*src="([^"]+)"/i,
          /<img[^>]*src="([^"]+)"[^>]*class="[^"]*wp-post-image/i,
          /<meta[^>]*property="og:image"[^>]*content="([^"]+)"/i,
          /<img[^>]*src="(https:\/\/ainewsarabia\.com\/[^"]+)"/i
        ];
        
        for (const pattern of imagePatterns) {
          const match = articleHtml.match(pattern);
          if (match) {
            imageUrl = match[1];
            break;
          }
        }
        
        // Determine category
        const category = extractCategory(articleUrl, title);
        
        // Generate ID for this news item
        const newsId = crypto.randomUUID();
        
        // Upload image to storage if enabled
        let finalImageUrl = imageUrl;
        if (uploadImages && imageUrl) {
          const storedUrl = await uploadImageToStorage(supabase, imageUrl, newsId);
          if (storedUrl) {
            finalImageUrl = storedUrl;
            results.imagesUploaded++;
          }
        }
        
        // Translate if enabled
        let title_en = '';
        let content_en = '';
        
        if (translateEnabled && LOVABLE_API_KEY) {
          try {
            const translation = await translateToEnglish(title, content.substring(0, 2000));
            title_en = translation.title_en;
            content_en = translation.content_en;
            if (title_en) results.translated++;
            await sleep(500); // Delay between translations
          } catch (translateError: any) {
            if (translateError.message?.includes('API limit')) {
              console.log('API limit reached, disabling translation');
              translateEnabled = false;
            }
            results.errors.push(`Translation failed: ${title.substring(0, 30)}`);
          }
        }
        
        // Insert into database
        const { error: insertError } = await supabase
          .from('news')
          .insert({
            id: newsId,
            title: title_en || title, // English title or Arabic as fallback
            title_ar: title,
            summary: content_en?.substring(0, 200) || summary,
            summary_ar: summary,
            content: content_en || content,
            content_ar: content,
            source: 'ainewsarabia.com',
            url: articleUrl,
            image: finalImageUrl,
            category,
            published: true,
            trending: false,
            urgent: false
          });
        
        if (insertError) {
          console.error('Insert error:', insertError);
          results.errors.push(`Insert failed: ${title.substring(0, 30)}`);
        } else {
          results.scraped++;
          results.articles.push(title.substring(0, 50) + '...');
          console.log(`Saved: ${title.substring(0, 50)}`);
        }
        
        // Delay between articles
        await sleep(300);
        
      } catch (articleError) {
        console.error(`Error processing ${articleUrl}:`, articleError);
        results.errors.push(`Error: ${articleUrl}`);
      }
    }

    console.log('Scraping complete:', results);

    return new Response(JSON.stringify({
      success: true,
      message: `تم سحب ${results.scraped} خبر، ترجمة ${results.translated}، رفع ${results.imagesUploaded} صورة`,
      ...results
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Scraper error:', error);
    return new Response(JSON.stringify({
      success: false,
      error: error.message
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});
