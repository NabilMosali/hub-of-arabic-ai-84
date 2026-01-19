import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY')

// Sleep utility
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

// Unsplash image URLs by category - High quality AI/Tech images
const UNSPLASH_IMAGES: Record<string, string[]> = {
  technology: [
    'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&q=80',
    'https://images.unsplash.com/photo-1555255707-c07966088b7b?w=800&q=80',
    'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&q=80',
    'https://images.unsplash.com/photo-1531746790731-6c087fecd65a?w=800&q=80',
    'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=800&q=80',
    'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800&q=80',
    'https://images.unsplash.com/photo-1535378620166-273708d44e4c?w=800&q=80',
    'https://images.unsplash.com/photo-1676299081847-c3a8e67d5617?w=800&q=80',
    'https://images.unsplash.com/photo-1593376893114-1aed528d80cf?w=800&q=80',
    'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800&q=80',
  ],
  business: [
    'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80',
    'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&q=80',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80',
    'https://images.unsplash.com/photo-1553729459-efe14ef6055d?w=800&q=80',
    'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800&q=80',
  ],
  research: [
    'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=800&q=80',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80',
    'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=800&q=80',
    'https://images.unsplash.com/photo-1576086213369-97a306d36557?w=800&q=80',
    'https://images.unsplash.com/photo-1580894894513-541e068a3e2b?w=800&q=80',
  ],
  updates: [
    'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800&q=80',
    'https://images.unsplash.com/photo-1495020689067-958852a7765e?w=800&q=80',
    'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=800&q=80',
    'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=800&q=80',
  ],
  general: [
    'https://images.unsplash.com/photo-1655720828018-edd2daec9349?w=800&q=80',
    'https://images.unsplash.com/photo-1593376893114-1aed528d80cf?w=800&q=80',
    'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800&q=80',
  ]
}

// Get consistent image for a news item based on title hash
function getImageForNews(title: string, category: string): string {
  const images = UNSPLASH_IMAGES[category] || UNSPLASH_IMAGES['general']
  // Use simple hash of title for consistent image selection
  let hash = 0
  for (let i = 0; i < title.length; i++) {
    hash = ((hash << 5) - hash) + title.charCodeAt(i)
    hash = hash & hash
  }
  return images[Math.abs(hash) % images.length]
}

// Check if image URL is valid/accessible
function isValidImageUrl(url: string | null): boolean {
  if (!url) return false
  try {
    new URL(url)
  } catch {
    return false
  }
  if (url.includes('placeholder') || url.includes('no-image')) return false
  return true
}

// AI Translation using Lovable AI Gateway
async function translateToArabic(title: string, summary: string, retries = 3): Promise<{ title_ar: string; summary_ar: string }> {
  if (!LOVABLE_API_KEY) {
    console.log('LOVABLE_API_KEY not found')
    throw new Error('LOVABLE_API_KEY is required for translation')
  }

  for (let attempt = 1; attempt <= retries; attempt++) {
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
              content: `أنت مترجم محترف متخصص في أخبار التكنولوجيا والذكاء الاصطناعي.
ترجم العنوان والملخص التاليين إلى اللغة العربية الفصحى الحديثة.
احتفظ بأسماء الشركات والمنتجات كما هي بالإنجليزية (مثل: OpenAI, ChatGPT, Google, Amazon, Apple, Microsoft, Meta, NVIDIA, Tesla).
احتفظ بالأرقام والتواريخ كما هي.
اجعل الترجمة سلسة وطبيعية للقارئ العربي.
أعد فقط كائن JSON بحقلي "title_ar" و "summary_ar"، لا شيء آخر.`
            },
            {
              role: 'user',
              content: JSON.stringify({ title, summary })
            }
          ],
          max_tokens: 1000,
          temperature: 0.3
        }),
      })

      if (response.status === 429) {
        console.log(`Rate limited, attempt ${attempt}/${retries}. Waiting...`)
        await sleep(3000 * attempt)
        continue
      }

      if (response.status === 402) {
        throw new Error('Payment required - please add credits to your Lovable AI workspace')
      }

      if (!response.ok) {
        const errorText = await response.text()
        console.error('Lovable AI error:', response.status, errorText)
        throw new Error(`Lovable AI error: ${response.status}`)
      }

      const data = await response.json()
      const content = data.choices[0]?.message?.content

      // Clean the response
      let cleanContent = content.trim()
      if (cleanContent.startsWith('```json')) {
        cleanContent = cleanContent.slice(7)
      }
      if (cleanContent.startsWith('```')) {
        cleanContent = cleanContent.slice(3)
      }
      if (cleanContent.endsWith('```')) {
        cleanContent = cleanContent.slice(0, -3)
      }
      cleanContent = cleanContent.trim()
      
      const parsed = JSON.parse(cleanContent)
      return {
        title_ar: parsed.title_ar || title,
        summary_ar: parsed.summary_ar || summary
      }
    } catch (error) {
      console.error(`Translation attempt ${attempt} failed:`, error)
      if (attempt === retries) {
        throw error
      }
      await sleep(2000 * attempt)
    }
  }
  
  throw new Error('All translation attempts failed')
}

// Check if text needs translation (is in English or mixed/corrupted)
function needsTranslation(title: string, title_ar: string | null, summary: string | null, summary_ar: string | null): boolean {
  if (!title_ar || !summary_ar) return true
  if (title_ar === title) return true
  if (summary_ar === summary) return true
  
  // Check for Arabic characters in title_ar
  const arabicInTitle = (title_ar.match(/[\u0600-\u06FF]/g) || []).length
  if (arabicInTitle < 3) return true // Less than 3 Arabic chars = not translated
  
  return false
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    console.log('Starting news re-translation and image update...')

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseKey)

    // Get request body for options
    let batchSize = 20
    let imagesOnly = false
    try {
      const body = await req.json()
      if (body.batchSize && typeof body.batchSize === 'number') {
        batchSize = Math.min(body.batchSize, 100)
      }
      if (body.imagesOnly) {
        imagesOnly = true
      }
    } catch {
      // No body or invalid JSON, use default
    }

    // Get all news items
    const { data: newsItems, error: fetchError } = await supabase
      .from('news')
      .select('id, title, title_ar, summary, summary_ar, image, category')
      .order('created_at', { ascending: false })
      .limit(batchSize)

    if (fetchError) {
      throw fetchError
    }

    console.log(`Found ${newsItems?.length || 0} news items to check`)

    let translatedCount = 0
    let imageUpdatedCount = 0
    const errors: string[] = []
    const processed: string[] = []

    for (const news of newsItems || []) {
      const updates: Record<string, string> = {}
      
      const requiresTranslation = !imagesOnly && needsTranslation(
        news.title || '', 
        news.title_ar, 
        news.summary, 
        news.summary_ar
      )

      const needsImage = !isValidImageUrl(news.image)
      
      if (!requiresTranslation && !needsImage) {
        continue
      }

      // Update image if needed (this doesn't require API credits)
      if (needsImage) {
        const category = news.category || 'general'
        updates.image = getImageForNews(news.title || '', category)
        imageUpdatedCount++
        console.log(`Updating image for: ${news.title?.substring(0, 40)}...`)
      }

      // Translate if needed and API key available
      if (requiresTranslation && LOVABLE_API_KEY) {
        console.log(`Translating: ${news.title?.substring(0, 50)}...`)

        try {
          const translated = await translateToArabic(
            news.title || '', 
            news.summary || ''
          )

          updates.title_ar = translated.title_ar
          updates.summary_ar = translated.summary_ar
          translatedCount++
          processed.push(news.title?.substring(0, 30) + '...')
          
          // Small delay between translations
          await sleep(800)
        } catch (translateError) {
          console.error(`Translation error for ${news.id}:`, translateError)
          errors.push(`${news.title?.substring(0, 30)}: ${translateError.message}`)
          // If it's a payment error, stop trying to translate
          if (translateError.message.includes('Payment required') || translateError.message.includes('402')) {
            console.log('Payment required - skipping remaining translations, updating images only')
            imagesOnly = true
          }
        }
      }

      // Apply updates if any
      if (Object.keys(updates).length > 0) {
        const { error: updateError } = await supabase
          .from('news')
          .update(updates)
          .eq('id', news.id)

        if (updateError) {
          console.error(`Error updating ${news.id}:`, updateError)
          errors.push(`Update failed: ${updateError.message}`)
        } else {
          console.log(`Successfully updated: ${news.id}`)
        }
      }
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: `ترجمة ${translatedCount} خبر وتحديث ${imageUpdatedCount} صورة`,
        translatedCount,
        imagesUpdated: imageUpdatedCount,
        totalChecked: newsItems?.length || 0,
        processed,
        errors: errors.length > 0 ? errors : undefined,
        note: imagesOnly ? 'Images only mode - translation requires Lovable AI credits' : undefined
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )

  } catch (error) {
    console.error('Error in retranslate-news:', error)
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message 
      }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
})
