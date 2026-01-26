import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const FIRECRAWL_API_KEY = Deno.env.get('FIRECRAWL_API_KEY');
const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Clean content from Google Translate artifacts and unwanted markdown
function cleanContent(text: string): string {
  if (!text) return '';
  
  let cleaned = text;
  
  // Remove Google Translate widget/banner patterns (multi-line tables with Google Translate)
  cleaned = cleaned.replace(/\|[\s\S]*?Google\s*Translate[\s\S]*?(?=\n[^|]|\n\n|$)/gi, '');
  
  // Remove image references to Google Translate
  cleaned = cleaned.replace(/!\[?Google\s*Translate\]?\([^)]*\)/gi, '');
  cleaned = cleaned.replace(/!The content of this secure page[^\n]*/gi, '');
  
  // Remove empty markdown table rows
  cleaned = cleaned.replace(/^\|[\s\-|]+\|$/gm, '');
  cleaned = cleaned.replace(/^\s*\|\s*---[\s\-|]*\|?\s*$/gm, '');
  
  // Remove lines that are just pipes, dashes, and spaces
  cleaned = cleaned.replace(/^[\|\-\s]{3,}$/gm, '');
  
  // Clean up gstatic references
  cleaned = cleaned.replace(/\([^)]*gstatic\.com[^)]*\)/gi, '');
  cleaned = cleaned.replace(/https?:\/\/[^\s]*gstatic\.com[^\s]*/gi, '');
  cleaned = cleaned.replace(/https?:\/\/translate\.google\.com[^\s]*/gi, '');
  
  // Clean excessive newlines
  cleaned = cleaned.replace(/\n{3,}/g, '\n\n');
  
  // Trim
  cleaned = cleaned.trim();
  
  return cleaned;
}

interface ProcessedArticle {
  title_ar: string;
  title_en: string;
  summary_ar: string;
  summary_en: string;
  content_ar: string;
  content_en: string;
  keywords: string[];
  category: string;
}

// Use Lovable AI Gateway for smart content rewriting and translation
async function processArticleWithAI(originalTitle: string, originalContent: string, retryCount = 0): Promise<ProcessedArticle | null> {
  if (!LOVABLE_API_KEY) {
    console.log('No LOVABLE_API_KEY, skipping AI processing');
    return null;
  }

  try {
    const systemPrompt = `أنت محرر تقني محترف متخصص في أخبار الذكاء الاصطناعي. مهمتك:

1. إعادة صياغة الخبر بأسلوب احترافي وفريد (لا تنسخ النص حرفياً أبداً)
2. الحفاظ على المعنى والمعلومات الأساسية مع تحسين الأسلوب
3. كتابة بأسلوب إخباري احترافي مناسب لمحركات البحث (SEO)
4. عدم ذكر أي إشارة للموقع المصدر داخل النص
5. إنشاء نسخة عربية أصلية ونسخة إنجليزية احترافية مكافئة

قواعد الجودة:
- العنوان: جذاب ومختصر (10-15 كلمة)
- الملخص: 120-160 كلمة يشرح الخبر بوضوح
- المحتوى: إعادة صياغة كاملة بأسلوب حصري
- الكلمات المفتاحية: 5-8 كلمات مهمة للـ SEO (عربي وإنجليزي)

أعد الرد بصيغة JSON فقط بدون أي نص إضافي قبلها أو بعدها:
{
  "title_ar": "العنوان العربي المُعاد صياغته",
  "title_en": "Professional Rewritten English Title",
  "summary_ar": "ملخص عربي احترافي 120-160 كلمة",
  "summary_en": "Professional English summary 120-160 words",
  "content_ar": "المحتوى العربي الكامل بعد إعادة الصياغة الاحترافية",
  "content_en": "Full professional English content rewritten exclusively",
  "keywords": ["ذكاء اصطناعي", "AI", "تقنية", "technology", "keyword5"],
  "category": "التصنيف المناسب"
}`;

    const contentPreview = originalContent.substring(0, 2500);
    const userPrompt = `أعد صياغة هذا الخبر بالكامل بأسلوب احترافي وحصري:

العنوان الأصلي: ${originalTitle}

المحتوى الأصلي:
${contentPreview}

تذكر: لا تنسخ النص حرفياً، أعد الصياغة بأسلوبك الخاص مع الحفاظ على المعلومات.`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 90000);

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.7,
        max_tokens: 4000,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (response.status === 429) {
      console.log('Rate limited by Lovable AI, waiting before retry...');
      if (retryCount < 3) {
        await sleep(5000 * (retryCount + 1));
        return processArticleWithAI(originalTitle, originalContent, retryCount + 1);
      }
      console.error('Max retries reached');
      return null;
    }

    if (response.status === 402) {
      console.error('Payment required for Lovable AI - please add credits');
      return null;
    }

    if (!response.ok) {
      console.error('Lovable AI error:', response.status);
      return null;
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    
    if (!content) {
      console.error('No content in AI response');
      return null;
    }

    // Parse JSON from response
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      console.error('No valid JSON found in response');
      return null;
    }

    const parsed = JSON.parse(jsonMatch[0]);
    
    return {
      title_ar: parsed.title_ar || originalTitle,
      title_en: parsed.title_en || '',
      summary_ar: parsed.summary_ar || '',
      summary_en: parsed.summary_en || '',
      content_ar: parsed.content_ar || originalContent,
      content_en: parsed.content_en || '',
      keywords: parsed.keywords || [],
      category: parsed.category || 'أخبار الذكاء الاصطناعي',
    };
  } catch (error) {
    console.error('AI processing error:', error);
    if (retryCount < 2) {
      await sleep(3000);
      return processArticleWithAI(originalTitle, originalContent, retryCount + 1);
    }
    return null;
  }
}

// Upload image to Supabase Storage
async function uploadImageToStorage(supabase: any, imageUrl: string, newsId: string): Promise<string | null> {
  try {
    if (!imageUrl || imageUrl.includes('data:') || imageUrl.includes('placeholder')) return null;
    
    console.log(`Downloading image: ${imageUrl.substring(0, 60)}...`);
    
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);
    
    const response = await fetch(imageUrl, {
      signal: controller.signal,
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
    });
    
    clearTimeout(timeoutId);
    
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
    console.log('✓ Image uploaded successfully');
    return urlData.publicUrl;
  } catch (error) {
    console.error('Image upload error:', error);
    return null;
  }
}

// Extract category from content
function extractCategory(title: string, content: string): string {
  const text = (title + ' ' + content).toLowerCase();
  if (text.includes('chatgpt') || text.includes('شات جي بي تي') || text.includes('gpt-')) return 'ChatGPT';
  if (text.includes('openai') || text.includes('أوبن إيه آي')) return 'OpenAI';
  if (text.includes('google') || text.includes('جوجل') || text.includes('gemini') || text.includes('جيميني')) return 'Google AI';
  if (text.includes('microsoft') || text.includes('مايكروسوفت') || text.includes('copilot')) return 'Microsoft';
  if (text.includes('meta') || text.includes('فيسبوك') || text.includes('llama')) return 'Meta AI';
  if (text.includes('apple') || text.includes('آبل') || text.includes('siri')) return 'Apple';
  if (text.includes('nvidia') || text.includes('إنفيديا')) return 'NVIDIA';
  if (text.includes('claude') || text.includes('anthropic') || text.includes('كلود')) return 'Anthropic';
  if (text.includes('روبوت') || text.includes('robot') || text.includes('humanoid')) return 'الروبوتات';
  if (text.includes('صورة') || text.includes('image') || text.includes('midjourney') || text.includes('dall-e')) return 'الذكاء الاصطناعي للصور';
  if (text.includes('فيديو') || text.includes('video') || text.includes('sora')) return 'الذكاء الاصطناعي للفيديو';
  if (text.includes('deepseek') || text.includes('ديب سيك')) return 'DeepSeek';
  return 'أخبار الذكاء الاصطناعي';
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('=== بدء استيراد الأخبار من ainewsarabia ===');
    
    if (!FIRECRAWL_API_KEY) {
      throw new Error('FIRECRAWL_API_KEY غير مُعد');
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Parse request options
    let options = {
      deleteExisting: false,
      maxArticles: 15,
      rewriteContent: true,
      uploadImages: true,
    };

    try {
      const body = await req.json();
      if (body.deleteExisting === true) options.deleteExisting = true;
      if (body.maxArticles) options.maxArticles = Math.min(body.maxArticles, 50);
      if (body.rewriteContent === false) options.rewriteContent = false;
      if (body.uploadImages === false) options.uploadImages = false;
    } catch {}

    console.log('خيارات الاستيراد:', JSON.stringify(options));

    const results = {
      deleted: 0,
      scraped: 0,
      rewritten: 0,
      imagesUploaded: 0,
      errors: [] as string[],
      articles: [] as any[]
    };

    // Delete existing news if requested
    if (options.deleteExisting) {
      console.log('حذف الأخبار القديمة...');
      
      const { data: existingNews } = await supabase
        .from('news')
        .select('id, image')
        .eq('source', 'ainewsarabia.com');
      
      if (existingNews && existingNews.length > 0) {
        // Delete images from storage
        const filesToDelete = existingNews
          .filter(n => n.image && n.image.includes('news-images'))
          .map(n => {
            const match = n.image.match(/news-images\/([^?]+)/);
            return match ? match[1] : null;
          })
          .filter(Boolean);
        
        if (filesToDelete.length > 0) {
          await supabase.storage.from('news-images').remove(filesToDelete as string[]);
        }
        
        await supabase.from('news').delete().eq('source', 'ainewsarabia.com');
        results.deleted = existingNews.length;
        console.log(`✓ تم حذف ${results.deleted} خبر قديم`);
      }
    }

    // Get existing URLs to avoid duplicates
    const { data: existingNews } = await supabase
      .from('news')
      .select('url')
      .eq('source', 'ainewsarabia.com');
    
    const existingUrls = new Set((existingNews || []).map(n => n.url));
    console.log(`عدد الأخبار الموجودة: ${existingUrls.size}`);

    // Scrape category page to get article links
    console.log('جلب روابط المقالات من قسم أخبار الذكاء الاصطناعي...');
    
    const scrapeLinksResponse = await fetch('https://api.firecrawl.dev/v1/scrape', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${FIRECRAWL_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        url: 'https://ainewsarabia.com/category/أخبار-الذكاء-الاصطناعي/',
        formats: ['links', 'html'],
      }),
    });

    if (!scrapeLinksResponse.ok) {
      // Fallback to main page
      console.log('جرب الصفحة الرئيسية...');
      const mainPageResponse = await fetch('https://api.firecrawl.dev/v1/scrape', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${FIRECRAWL_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          url: 'https://ainewsarabia.com/',
          formats: ['links', 'html'],
        }),
      });
      
      if (!mainPageResponse.ok) {
        throw new Error(`فشل في جلب الروابط: ${mainPageResponse.status}`);
      }
      
      const mainData = await mainPageResponse.json();
      var allUrls = mainData.data?.links || mainData.links || [];
    } else {
      const linksData = await scrapeLinksResponse.json();
      var allUrls = linksData.data?.links || linksData.links || [];
    }
    
    console.log(`تم العثور على ${allUrls.length} رابط`);

    // Filter to article URLs only
    const articleUrls = allUrls.filter((url: string) => {
      if (!url || typeof url !== 'string') return false;
      if (!url.startsWith('https://ainewsarabia.com/')) return false;
      if (url === 'https://ainewsarabia.com/' || url === 'https://ainewsarabia.com') return false;
      if (url.includes('/category/') || url.includes('/tag/') || url.includes('/author/')) return false;
      if (url.includes('/page/') || url.includes('/feed/') || url.includes('/#')) return false;
      if (url.match(/\.(jpg|png|css|js|pdf|xml)$/i)) return false;
      if (existingUrls.has(url)) return false;
      // Articles have slugs like /title-of-article/
      const path = url.replace('https://ainewsarabia.com/', '').replace(/\/$/, '');
      return path && path.length > 5 && !path.includes('?');
    }).slice(0, options.maxArticles);

    console.log(`تمت تصفية ${articleUrls.length} مقال جديد للمعالجة`);

    // Process each article
    let aiErrors = 0;
    const maxAiErrors = 5;

    for (let i = 0; i < articleUrls.length; i++) {
      const articleUrl = articleUrls[i];
      
      try {
        console.log(`\n[${i + 1}/${articleUrls.length}] معالجة: ${articleUrl.substring(0, 60)}...`);
        
        // Scrape the article - request HTML to extract Arabic title
        const scrapeResponse = await fetch('https://api.firecrawl.dev/v1/scrape', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${FIRECRAWL_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            url: articleUrl,
            formats: ['markdown', 'html', 'rawHtml'],
            onlyMainContent: true,
          }),
        });

        if (!scrapeResponse.ok) {
          console.error(`فشل في جلب المقال: ${scrapeResponse.status}`);
          results.errors.push(`Scrape failed: ${articleUrl.substring(0, 40)}`);
          continue;
        }

        const scrapeData = await scrapeResponse.json();
        const data = scrapeData.data || scrapeData;
        
        // Extract Arabic title from HTML or markdown (not metadata which may be translated)
        const rawHtml = data.rawHtml || data.html || '';
        const markdown = data.markdown || '';
        
        // Try to extract Arabic title from different sources
        let originalTitle = '';
        
        // 1. Try to get from <title> tag in HTML
        const titleMatch = rawHtml.match(/<title[^>]*>([^<]+)<\/title>/i);
        if (titleMatch && titleMatch[1]) {
          originalTitle = titleMatch[1].replace(/\s*[-–|]\s*.*$/, '').trim();
        }
        
        // 2. Try to get from <h1> tag
        if (!originalTitle || !/[\u0600-\u06FF]/.test(originalTitle)) {
          const h1Match = rawHtml.match(/<h1[^>]*>([^<]+)<\/h1>/i);
          if (h1Match && h1Match[1]) {
            originalTitle = h1Match[1].trim();
          }
        }
        
        // 3. Try to get from og:title in Arabic
        if (!originalTitle || !/[\u0600-\u06FF]/.test(originalTitle)) {
          const ogTitleMatch = rawHtml.match(/property=["']og:title["'][^>]*content=["']([^"']+)["']/i) ||
                              rawHtml.match(/content=["']([^"']+)["'][^>]*property=["']og:title["']/i);
          if (ogTitleMatch && ogTitleMatch[1]) {
            originalTitle = ogTitleMatch[1].replace(/\s*[-–|]\s*.*$/, '').trim();
          }
        }
        
        // 4. Try to get first heading from markdown
        if (!originalTitle || !/[\u0600-\u06FF]/.test(originalTitle)) {
          const mdTitleMatch = markdown.match(/^#\s+(.+)$/m);
          if (mdTitleMatch && mdTitleMatch[1]) {
            originalTitle = mdTitleMatch[1].trim();
          }
        }
        
        // 5. Fallback to metadata title
        if (!originalTitle) {
          originalTitle = data.metadata?.title || data.metadata?.ogTitle || '';
        }
        
        // Extract Arabic content from HTML paragraphs (not markdown which may be translated)
        let originalContent = '';
        
        // Try to extract Arabic text from article content in HTML
        const articleContentMatch = rawHtml.match(/<article[^>]*>([\s\S]*?)<\/article>/i) ||
                                   rawHtml.match(/<div[^>]*class="[^"]*entry-content[^"]*"[^>]*>([\s\S]*?)<\/div>/i) ||
                                   rawHtml.match(/<div[^>]*class="[^"]*post-content[^"]*"[^>]*>([\s\S]*?)<\/div>/i);
        
        if (articleContentMatch && articleContentMatch[1]) {
          // Extract text from paragraphs
          const paragraphs = articleContentMatch[1].match(/<p[^>]*>([\s\S]*?)<\/p>/gi) || [];
          const textContent = paragraphs
            .map(p => p.replace(/<[^>]+>/g, '').trim())
            .filter(text => text.length > 20 && /[\u0600-\u06FF]/.test(text)) // Only Arabic text
            .join('\n\n');
          
          if (textContent.length > 100) {
            originalContent = textContent;
            console.log(`✓ تم استخراج المحتوى العربي (${textContent.length} حرف)`);
          }
        }
        
        // Fallback to markdown if no Arabic content found in HTML
        if (!originalContent || originalContent.length < 100) {
          // Try to extract only Arabic lines from markdown
          const arabicLines = markdown.split('\n')
            .filter(line => /[\u0600-\u06FF]/.test(line) && line.trim().length > 20)
            .join('\n\n');
          
          if (arabicLines.length > 100) {
            originalContent = arabicLines;
            console.log(`✓ تم استخراج المحتوى العربي من markdown (${arabicLines.length} حرف)`);
          } else {
            // Last resort: use markdown and clean it
            originalContent = cleanContent(markdown);
            console.log(`⚠ استخدام المحتوى المتاح (${originalContent.length} حرف)`);
          }
        }
        
        // Extract English content from markdown (Firecrawl returns translated content)
        const englishContent = cleanContent(markdown);
        const englishTitle = data.metadata?.title || data.metadata?.ogTitle || '';
        const englishSummary = englishContent.substring(0, 300).replace(/[#*\[\]!\(\)]/g, '').trim();
        
        const imageUrl = data.metadata?.ogImage || data.metadata?.image || '';
        
        // Check if title is actually Arabic
        const hasArabic = /[\u0600-\u06FF]/.test(originalTitle);
        console.log(`العنوان: ${originalTitle.substring(0, 60)}... (عربي: ${hasArabic ? 'نعم' : 'لا'})`);
        
        if (!originalTitle || originalTitle.length < 5) {
          console.log('⚠ لا يوجد عنوان صالح، تخطي...');
          continue;
        }

        results.scraped++;
        const newsId = crypto.randomUUID();

        // Process with AI for smart rewriting
        let processedArticle: ProcessedArticle | null = null;
        
        if (options.rewriteContent && aiErrors < maxAiErrors) {
          console.log('⚙ إعادة الصياغة بالذكاء الاصطناعي...');
          processedArticle = await processArticleWithAI(originalTitle, originalContent);
          
          if (processedArticle) {
            results.rewritten++;
            console.log(`✓ تمت إعادة الصياغة: ${processedArticle.title_ar.substring(0, 40)}...`);
          } else {
            aiErrors++;
            console.log('⚠ فشلت إعادة الصياغة، استخدام المحتوى الأصلي');
          }
          
          await sleep(2000); // Delay between AI calls
        }

        // Use processed content OR original Arabic + English from markdown
        const finalTitle = cleanContent(processedArticle?.title_ar || originalTitle);
        const finalTitleEn = cleanContent(processedArticle?.title_en || englishTitle);
        const rawSummary = processedArticle?.summary_ar || originalContent.substring(0, 300).replace(/[#*\[\]]/g, '').trim();
        const finalSummary = cleanContent(rawSummary);
        const finalSummaryEn = cleanContent(processedArticle?.summary_en || englishSummary);
        const finalContent = cleanContent(processedArticle?.content_ar || originalContent);
        const finalContentEn = cleanContent(processedArticle?.content_en || englishContent);
        const category = processedArticle?.category || extractCategory(originalTitle, originalContent);

        // Upload image
        let finalImageUrl = imageUrl;
        if (options.uploadImages && imageUrl) {
          const storedUrl = await uploadImageToStorage(supabase, imageUrl, newsId);
          if (storedUrl) {
            finalImageUrl = storedUrl;
            results.imagesUploaded++;
          }
        }

        // Insert into database
        // Schema: title_ar/summary_ar/content_ar = Arabic (primary), title/summary/content = English (secondary)
        const { error: insertError } = await supabase
          .from('news')
          .insert({
            id: newsId,
            title_ar: finalTitle,                    // العربي - الحقل الأساسي
            title: finalTitleEn || finalTitle,       // الإنجليزي أو fallback للعربي
            summary_ar: finalSummary,                // الملخص العربي
            summary: finalSummaryEn || finalSummary, // الملخص الإنجليزي
            content_ar: finalContent,                // المحتوى العربي
            content: finalContentEn || finalContent, // المحتوى الإنجليزي
            source: 'ainewsarabia.com',
            url: articleUrl,
            image: finalImageUrl,
            category,
            published: true,
            trending: false,
            urgent: false,
            created_at: new Date().toISOString()
          });

        if (insertError) {
          console.error('خطأ في الإدخال:', insertError.message);
          results.errors.push(`Insert: ${finalTitle.substring(0, 30)}`);
        } else {
          console.log(`✓ تم الإضافة: ${finalTitle.substring(0, 50)}...`);
          results.articles.push({
            title_ar: finalTitle,
            title_en: finalTitleEn,
            category,
            source_url: articleUrl,
            rewritten: !!processedArticle
          });
        }

        await sleep(500);

      } catch (articleError) {
        console.error(`خطأ في معالجة المقال:`, articleError);
        results.errors.push(`Error: ${articleUrl.substring(0, 40)}`);
      }
    }

    console.log('\n=== اكتمل الاستيراد ===');
    console.log(`تم جلب: ${results.scraped}, إعادة صياغة: ${results.rewritten}, صور: ${results.imagesUploaded}, أخطاء: ${results.errors.length}`);

    return new Response(JSON.stringify({
      success: true,
      message: `تم استيراد ${results.scraped} خبر، إعادة صياغة ${results.rewritten}، رفع ${results.imagesUploaded} صورة`,
      deleted: results.deleted,
      scraped: results.scraped,
      rewritten: results.rewritten,
      imagesUploaded: results.imagesUploaded,
      errors: results.errors.slice(0, 10),
      articles: results.articles
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('خطأ في الاستيراد:', error);
    return new Response(JSON.stringify({
      success: false,
      error: error.message || 'حدث خطأ أثناء الاستيراد'
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});
