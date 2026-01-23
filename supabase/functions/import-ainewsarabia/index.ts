import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const FIRECRAWL_API_KEY = Deno.env.get('FIRECRAWL_API_KEY');
const GEMINI_API_KEY = Deno.env.get('GEMINI_API_KEY');

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Translate Arabic to English using Gemini with retry
async function translateToEnglish(title: string, content: string, retryCount = 0): Promise<{ title_en: string; content_en: string }> {
  if (!GEMINI_API_KEY) {
    console.log('No GEMINI_API_KEY, skipping translation');
    return { title_en: '', content_en: '' };
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: `Translate this Arabic news to English. Return ONLY valid JSON:
{"title_en": "translated title", "content_en": "translated content"}

Title: ${title}
Content: ${content.substring(0, 1500)}`
          }]
        }],
        generationConfig: { temperature: 0.2, maxOutputTokens: 500 }
      }),
    });

    clearTimeout(timeoutId);

    if (response.status === 429) {
      console.log('Rate limited, waiting before retry...');
      if (retryCount < 3) {
        await sleep(5000 * (retryCount + 1)); // Wait 5s, 10s, 15s
        return translateToEnglish(title, content, retryCount + 1);
      }
      console.error('Max retries reached for translation');
      return { title_en: '', content_en: '' };
    }

    if (!response.ok) {
      console.error('Gemini API error:', response.status);
      return { title_en: '', content_en: '' };
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return { title_en: parsed.title_en || '', content_en: parsed.content_en || '' };
    }
    return { title_en: '', content_en: '' };
  } catch (error) {
    console.error('Translation error:', error);
    return { title_en: '', content_en: '' };
  }
}

// Upload image to Supabase Storage
async function uploadImageToStorage(supabase: any, imageUrl: string, newsId: string): Promise<string | null> {
  try {
    if (!imageUrl || imageUrl.includes('data:')) return null;
    
    console.log(`Downloading image: ${imageUrl}`);
    
    const response = await fetch(imageUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
    });
    
    if (!response.ok) return null;
    
    const contentType = response.headers.get('content-type') || 'image/jpeg';
    const extension = contentType.includes('png') ? 'png' : contentType.includes('webp') ? 'webp' : 'jpg';
    
    const imageData = await response.arrayBuffer();
    const fileName = `${newsId}.${extension}`;
    
    const { error } = await supabase.storage
      .from('news-images')
      .upload(fileName, imageData, { contentType, upsert: true });
    
    if (error) {
      console.error('Storage upload error:', error);
      return null;
    }
    
    const { data: urlData } = supabase.storage.from('news-images').getPublicUrl(fileName);
    return urlData.publicUrl;
  } catch (error) {
    console.error('Image upload error:', error);
    return null;
  }
}

// Extract category from title
function extractCategory(title: string): string {
  const titleLower = title.toLowerCase();
  if (titleLower.includes('chatgpt') || titleLower.includes('شات جي بي تي')) return 'ChatGPT';
  if (titleLower.includes('openai') || titleLower.includes('أوبن إيه آي')) return 'OpenAI';
  if (titleLower.includes('google') || titleLower.includes('جوجل')) return 'Google';
  if (titleLower.includes('microsoft') || titleLower.includes('مايكروسوفت')) return 'Microsoft';
  if (titleLower.includes('meta') || titleLower.includes('فيسبوك')) return 'Meta';
  if (titleLower.includes('apple') || titleLower.includes('آبل')) return 'Apple';
  if (titleLower.includes('nvidia') || titleLower.includes('إنفيديا')) return 'NVIDIA';
  if (titleLower.includes('claude') || titleLower.includes('anthropic')) return 'Anthropic';
  if (titleLower.includes('gemini') || titleLower.includes('جيميني')) return 'Gemini';
  if (titleLower.includes('روبوت') || titleLower.includes('robot')) return 'Robotics';
  if (titleLower.includes('صورة') || titleLower.includes('image')) return 'Image AI';
  return 'AI News';
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('Starting ainewsarabia import with Firecrawl...');
    
    if (!FIRECRAWL_API_KEY) {
      throw new Error('FIRECRAWL_API_KEY not configured');
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get options from request
    let deleteExisting = true;
    let maxArticles = 100;
    let translateEnabled = true;
    let uploadImages = true;

    try {
      const body = await req.json();
      if (body.deleteExisting === false) deleteExisting = false;
      if (body.maxArticles) maxArticles = Math.min(body.maxArticles, 200);
      if (body.translate === false) translateEnabled = false;
      if (body.uploadImages === false) uploadImages = false;
    } catch {}

    const results = {
      deleted: 0,
      scraped: 0,
      translated: 0,
      imagesUploaded: 0,
      errors: [] as string[],
      articles: [] as string[]
    };

    // Step 1: Delete all existing news if requested
    if (deleteExisting) {
      console.log('Deleting all existing news...');
      
      // First delete images from storage
      const { data: existingNews } = await supabase
        .from('news')
        .select('id, image');
      
      if (existingNews && existingNews.length > 0) {
        const filesToDelete = existingNews
          .filter(n => n.image && n.image.includes('news-images'))
          .map(n => {
            const match = n.image.match(/news-images\/([^?]+)/);
            return match ? match[1] : null;
          })
          .filter(Boolean);
        
        if (filesToDelete.length > 0) {
          await supabase.storage.from('news-images').remove(filesToDelete as string[]);
          console.log(`Deleted ${filesToDelete.length} images from storage`);
        }
      }
      
      // Delete all news records
      const { error: deleteError, count } = await supabase
        .from('news')
        .delete()
        .neq('id', '00000000-0000-0000-0000-000000000000')
        .select('*', { count: 'exact', head: true });
      
      if (deleteError) {
        console.error('Delete error:', deleteError);
      } else {
        // Get count of deleted
        const { count: deletedCount } = await supabase
          .from('news')
          .select('*', { count: 'exact', head: true });
        
        results.deleted = existingNews?.length || 0;
        console.log(`Deleted ${results.deleted} existing news items`);
      }
    }

    // Step 2: Use Firecrawl to map all URLs on the site
    console.log('Mapping ainewsarabia.com with Firecrawl...');
    
    const mapResponse = await fetch('https://api.firecrawl.dev/v1/map', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${FIRECRAWL_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        url: 'https://ainewsarabia.com',
        limit: 500,
        includeSubdomains: false,
      }),
    });

    if (!mapResponse.ok) {
      const errorText = await mapResponse.text();
      throw new Error(`Firecrawl map failed: ${mapResponse.status} - ${errorText}`);
    }

    const mapData = await mapResponse.json();
    const allUrls = mapData.links || [];
    
    console.log(`Found ${allUrls.length} URLs on the site`);

    // Filter to only article URLs (exclude category, tag, page, etc.)
    const articleUrls = allUrls.filter((url: string) => {
      if (!url.startsWith('https://ainewsarabia.com/')) return false;
      if (url === 'https://ainewsarabia.com/' || url === 'https://ainewsarabia.com') return false;
      if (url.includes('/category/')) return false;
      if (url.includes('/tag/')) return false;
      if (url.includes('/author/')) return false;
      if (url.includes('/page/')) return false;
      if (url.includes('/feed/')) return false;
      if (url.includes('/#')) return false;
      if (url.includes('.jpg') || url.includes('.png') || url.includes('.css') || url.includes('.js')) return false;
      // Article URLs usually have a slug after the domain
      const path = url.replace('https://ainewsarabia.com/', '');
      if (!path || path.length < 5) return false;
      return true;
    }).slice(0, maxArticles);

    console.log(`Filtered to ${articleUrls.length} article URLs`);

    // Step 3: Scrape each article
    let translationErrors = 0;
    const maxTranslationErrors = 3;

    for (let i = 0; i < articleUrls.length; i++) {
      const articleUrl = articleUrls[i];
      
      try {
        console.log(`[${i + 1}/${articleUrls.length}] Scraping: ${articleUrl}`);
        
        // Use Firecrawl to scrape the article
        const scrapeResponse = await fetch('https://api.firecrawl.dev/v1/scrape', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${FIRECRAWL_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            url: articleUrl,
            formats: ['markdown', 'html'],
            onlyMainContent: true,
          }),
        });

        if (!scrapeResponse.ok) {
          console.error(`Scrape failed for ${articleUrl}: ${scrapeResponse.status}`);
          results.errors.push(`Scrape failed: ${articleUrl}`);
          continue;
        }

        const scrapeData = await scrapeResponse.json();
        const data = scrapeData.data || scrapeData;
        
        // Extract title from metadata
        const title = data.metadata?.title || data.metadata?.ogTitle || '';
        const content = data.markdown || '';
        const imageUrl = data.metadata?.ogImage || data.metadata?.image || '';
        
        if (!title || title.length < 5) {
          console.log('No valid title, skipping');
          continue;
        }

        const summary = content.substring(0, 300).replace(/[#*\[\]]/g, '').trim();
        const category = extractCategory(title);
        const newsId = crypto.randomUUID();

        // Upload image if enabled
        let finalImageUrl = imageUrl;
        if (uploadImages && imageUrl) {
          const storedUrl = await uploadImageToStorage(supabase, imageUrl, newsId);
          if (storedUrl) {
            finalImageUrl = storedUrl;
            results.imagesUploaded++;
          }
        }

        // Translate to English if enabled
        let title_en = '';
        let content_en = '';
        
        if (translateEnabled && translationErrors < maxTranslationErrors) {
          console.log('Translating to English...');
          try {
            const translation = await translateToEnglish(title, summary);
            title_en = translation.title_en;
            content_en = translation.content_en;
            if (title_en) {
              results.translated++;
              console.log(`✓ Translated: ${title_en.substring(0, 40)}...`);
            }
          } catch (transError) {
            console.error('Translation error:', transError);
            translationErrors++;
          }
          await sleep(2000); // Increased delay between translations to avoid rate limits
        }

        // Insert article - Arabic as primary language, English in _ar fields (for display flexibility)
        const { error: insertError } = await supabase
          .from('news')
          .insert({
            id: newsId,
            title: title,           // Arabic title as main
            title_ar: title_en || title, // English if available, otherwise Arabic
            summary: summary,       // Arabic summary as main
            summary_ar: content_en || summary, // English if available
            content: content,       // Arabic content as main
            content_ar: content,    // Keep Arabic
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
          results.articles.push(title.substring(0, 50));
          console.log(`✓ Added: ${title.substring(0, 50)}...`);
        }

        // Small delay between articles
        await sleep(100);

      } catch (articleError) {
        console.error(`Error processing ${articleUrl}:`, articleError);
        results.errors.push(`Error: ${articleUrl}`);
      }
    }

    console.log('Import complete!');
    console.log(`Scraped: ${results.scraped}, Translated: ${results.translated}, Images: ${results.imagesUploaded}`);

    return new Response(JSON.stringify({
      success: true,
      message: `تم حذف ${results.deleted} خبر قديم، وإضافة ${results.scraped} خبر جديد، ترجمة ${results.translated}، رفع ${results.imagesUploaded} صورة`,
      ...results
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Import error:', error);
    return new Response(JSON.stringify({
      success: false,
      error: error.message || 'حدث خطأ أثناء الاستيراد'
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});
