import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const openAIApiKey = Deno.env.get('OPENAI_API_KEY')

// Sleep utility
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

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
احتفظ بأسماء الشركات والمنتجات كما هي بالإنجليزية (مثل: OpenAI, ChatGPT, Google, Amazon, Apple).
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

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    console.log('Starting news re-translation...')
    
    if (!openAIApiKey) {
      throw new Error('OPENAI_API_KEY is required for translation')
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseKey)

    // Get all news that need re-translation (where Arabic text looks corrupted or same as English)
    const { data: newsItems, error: fetchError } = await supabase
      .from('news')
      .select('id, title, title_ar, summary, summary_ar')
      .order('created_at', { ascending: false })

    if (fetchError) {
      throw fetchError
    }

    console.log(`Found ${newsItems?.length || 0} news items to check`)

    let translatedCount = 0
    const errors: string[] = []

    for (const news of newsItems || []) {
      // Check if translation is needed (corrupted or same as English)
      const needsTranslation = 
        !news.title_ar || 
        !news.summary_ar ||
        news.title_ar === news.title ||
        news.summary_ar === news.summary ||
        // Check for corrupted translations (English with Arabic words mixed in)
        (news.title_ar && /[a-zA-Z]/.test(news.title_ar) && /[\u0600-\u06FF]/.test(news.title_ar)) ||
        (news.summary_ar && /[a-zA-Z]/.test(news.summary_ar) && /[\u0600-\u06FF]/.test(news.summary_ar))

      if (!needsTranslation) {
        console.log(`Skipping ${news.id} - already properly translated`)
        continue
      }

      console.log(`Translating: ${news.title?.substring(0, 50)}...`)

      try {
        const translated = await translateToArabic(
          news.title || '', 
          news.summary || ''
        )

        const { error: updateError } = await supabase
          .from('news')
          .update({
            title_ar: translated.title_ar,
            summary_ar: translated.summary_ar
          })
          .eq('id', news.id)

        if (updateError) {
          console.error(`Error updating ${news.id}:`, updateError)
          errors.push(`${news.id}: ${updateError.message}`)
        } else {
          translatedCount++
          console.log(`Successfully translated: ${news.id}`)
        }

        // Rate limiting - wait 3 seconds between API calls
        await sleep(3000)
      } catch (translateError) {
        console.error(`Translation error for ${news.id}:`, translateError)
        errors.push(`${news.id}: ${translateError.message}`)
      }
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: `Re-translated ${translatedCount} news articles`,
        translatedCount,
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