import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const openAIApiKey = Deno.env.get('OPENAI_API_KEY')

// Sleep utility
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

// Unsplash image URLs by category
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

// Get random Unsplash image for category
function getRandomImage(category: string): string {
  const images = UNSPLASH_IMAGES[category] || UNSPLASH_IMAGES['general']
  return images[Math.floor(Math.random() * images.length)]
}

// Check if image URL is valid/accessible
function isValidImageUrl(url: string | null): boolean {
  if (!url) return false
  // Check if it's a valid URL format
  try {
    new URL(url)
  } catch {
    return false
  }
  // Check if it's not a placeholder or broken link
  if (url.includes('placeholder') || url.includes('no-image')) return false
  return true
}

// AI Translation using OpenAI with retry logic
async function translateToArabic(title: string, summary: string, retries = 3): Promise<{ title_ar: string; summary_ar: string }> {
  if (!openAIApiKey) {
    console.log('OpenAI API key not found')
    throw new Error('OpenAI API key is required for translation')
  }

  for (let attempt = 1; attempt <= retries; attempt++) {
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
        await sleep(5000 * attempt) // Exponential backoff
        continue
      }

      if (!response.ok) {
        const errorText = await response.text()
        console.error('OpenAI API error:', response.status, errorText)
        throw new Error(`OpenAI API error: ${response.status}`)
      }

      const data = await response.json()
      const content = data.choices[0]?.message?.content

      // Clean the response - remove markdown code blocks if present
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
  // No Arabic translation
  if (!title_ar || !summary_ar) return true
  
  // Arabic translation is same as English (not translated)
  if (title_ar === title) return true
  if (summary_ar === summary) return true
  
  // Check for corrupted translations (English words in Arabic text that shouldn't be there)
  // Exclude common tech terms that should remain in English
  const techTerms = /\b(AI|ChatGPT|OpenAI|Google|Amazon|Apple|Microsoft|Meta|NVIDIA|Tesla|GPT|LLM|API|CEO|CTO|USD|billion|million|iPhone|Android|iOS|Mac|Windows|Linux|Chrome|Safari|Firefox|YouTube|Netflix|Spotify|Twitter|X|Facebook|Instagram|WhatsApp|TikTok|Uber|Airbnb|AWS|Azure|GitHub|Zoom|Slack|Discord|Reddit|Wikipedia|Samsung|Huawei|Sony|Dell|HP|Intel|AMD|Qualcomm|ARM|TSMC|BMW|Mercedes|Audi|Toyota|Honda|Tesla|SpaceX|NASA|EU|US|UK|UAE|UN|WHO|IMF|NYSE|NASDAQ|S&P|Dow|Bitcoin|Ethereum|Crypto|NFT|Web3|VR|AR|XR|IoT|5G|6G|SaaS|PaaS|IaaS|B2B|B2C|ROI|KPI|CRM|ERP|SEO|SEM|PPC|CTR|UX|UI|MVP|SDK|ML|DL|NLP|CV|NLU|NLG|RPA|OCR|TTS|STT|BERT|GPT-4|GPT-5|Claude|Gemini|Copilot|Llama|Mistral|Anthropic|Cohere|DeepMind|Perplexity|Midjourney|DALL-E|Stable Diffusion|Runway|Pika|Sora|Neuralink|Boston Dynamics|Waymo|Cruise|Rivian|Lucid)\b/gi
  
  const title_ar_cleaned = title_ar.replace(techTerms, '')
  const summary_ar_cleaned = summary_ar?.replace(techTerms, '') || ''
  
  // If there are still significant English characters after removing tech terms, it's corrupted
  const englishInTitle = (title_ar_cleaned.match(/[a-zA-Z]/g) || []).length
  const arabicInTitle = (title_ar_cleaned.match(/[\u0600-\u06FF]/g) || []).length
  
  if (arabicInTitle > 0 && englishInTitle > arabicInTitle * 0.3) {
    return true // More than 30% English chars = corrupted
  }
  
  const englishInSummary = (summary_ar_cleaned.match(/[a-zA-Z]/g) || []).length
  const arabicInSummary = (summary_ar_cleaned.match(/[\u0600-\u06FF]/g) || []).length
  
  if (arabicInSummary > 0 && englishInSummary > arabicInSummary * 0.3) {
    return true
  }
  
  return false
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    console.log('Starting news re-translation and image update...')
    
    if (!openAIApiKey) {
      throw new Error('OPENAI_API_KEY is required for translation')
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseKey)

    // Get all news
    const { data: newsItems, error: fetchError } = await supabase
      .from('news')
      .select('id, title, title_ar, summary, summary_ar, image, category')
      .order('created_at', { ascending: false })

    if (fetchError) {
      throw fetchError
    }

    console.log(`Found ${newsItems?.length || 0} news items to check`)

    let translatedCount = 0
    let imageUpdatedCount = 0
    const errors: string[] = []

    for (const news of newsItems || []) {
      const updates: Record<string, string> = {}
      
      // Check if translation is needed
      const requiresTranslation = needsTranslation(
        news.title || '', 
        news.title_ar, 
        news.summary, 
        news.summary_ar
      )

      // Check if image needs update
      const needsImage = !isValidImageUrl(news.image)
      
      if (!requiresTranslation && !needsImage) {
        console.log(`Skipping ${news.id} - already properly translated with valid image`)
        continue
      }

      // Translate if needed
      if (requiresTranslation) {
        console.log(`Translating: ${news.title?.substring(0, 50)}...`)

        try {
          const translated = await translateToArabic(
            news.title || '', 
            news.summary || ''
          )

          updates.title_ar = translated.title_ar
          updates.summary_ar = translated.summary_ar
          translatedCount++
          
          // Rate limiting - wait 2 seconds between API calls
          await sleep(2000)
        } catch (translateError) {
          console.error(`Translation error for ${news.id}:`, translateError)
          errors.push(`${news.id}: Translation failed - ${translateError.message}`)
          continue
        }
      }

      // Update image if needed
      if (needsImage) {
        const category = news.category || 'general'
        updates.image = getRandomImage(category)
        imageUpdatedCount++
        console.log(`Updated image for ${news.id} with Unsplash image`)
      }

      // Apply updates
      if (Object.keys(updates).length > 0) {
        const { error: updateError } = await supabase
          .from('news')
          .update(updates)
          .eq('id', news.id)

        if (updateError) {
          console.error(`Error updating ${news.id}:`, updateError)
          errors.push(`${news.id}: ${updateError.message}`)
        } else {
          console.log(`Successfully updated: ${news.id}`)
        }
      }
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: `Updated ${translatedCount} translations and ${imageUpdatedCount} images`,
        translatedCount,
        imageUpdatedCount,
        totalChecked: newsItems?.length || 0,
        errors: errors.length > 0 ? errors : undefined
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
