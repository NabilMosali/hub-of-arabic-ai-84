import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY')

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
  let hash = 0
  for (let i = 0; i < title.length; i++) {
    hash = ((hash << 5) - hash) + title.charCodeAt(i)
    hash = hash & hash
  }
  return images[Math.abs(hash) % images.length]
}

// RSS feeds from international sources
const RSS_FEEDS = [
  { url: 'https://techcrunch.com/category/artificial-intelligence/feed/', source: 'TechCrunch', category: 'technology' },
  { url: 'https://www.theverge.com/rss/ai-artificial-intelligence/index.xml', source: 'The Verge', category: 'technology' },
  { url: 'https://venturebeat.com/category/ai/feed/', source: 'VentureBeat', category: 'technology' },
  { url: 'https://www.wired.com/feed/tag/ai/latest/rss', source: 'WIRED', category: 'technology' },
]

// Parse RSS XML
function parseRSS(xml: string): Array<{title: string, summary: string, url: string, pubDate: string}> {
  const items: Array<{title: string, summary: string, url: string, pubDate: string}> = []
  
  const itemMatches = xml.match(/<item[^>]*>([\s\S]*?)<\/item>/gi) || []
  
  for (const itemXml of itemMatches) {
    const titleMatch = itemXml.match(/<title[^>]*>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/i)
    const descMatch = itemXml.match(/<description[^>]*>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/description>/i)
    const linkMatch = itemXml.match(/<link[^>]*>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/link>/i)
    const dateMatch = itemXml.match(/<pubDate[^>]*>([\s\S]*?)<\/pubDate>/i)
    
    if (titleMatch && titleMatch[1]) {
      const title = titleMatch[1].replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&#8217;/g, "'").replace(/&#8220;/g, '"').replace(/&#8221;/g, '"').replace(/&#8211;/g, '-').replace(/&#160;/g, ' ').trim()
      let summary = descMatch ? descMatch[1].replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&#8217;/g, "'").replace(/&#8220;/g, '"').replace(/&#8221;/g, '"').replace(/&#160;/g, ' ').trim().substring(0, 500) : ''
      const url = linkMatch ? linkMatch[1].trim() : ''
      const pubDate = dateMatch ? dateMatch[1].trim() : new Date().toISOString()
      
      if (title && title.length > 10) {
        items.push({ title, summary, url, pubDate })
      }
    }
  }
  
  return items
}

// AI Translation using Lovable AI Gateway
async function translateToArabic(title: string, summary: string): Promise<{ title_ar: string; summary_ar: string }> {
  if (!LOVABLE_API_KEY) {
    throw new Error('LOVABLE_API_KEY is required for translation')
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
            content: `أنت مترجم محترف متخصص في أخبار التكنولوجيا والذكاء الاصطناعي.
ترجم العنوان والملخص إلى اللغة العربية الفصحى.
احتفظ بأسماء الشركات والمنتجات بالإنجليزية (OpenAI, ChatGPT, Google, Microsoft, Meta, NVIDIA, Tesla, etc).
أعد كائن JSON فقط بحقلي "title_ar" و "summary_ar".`
          },
          {
            role: 'user',
            content: JSON.stringify({ title, summary: summary.substring(0, 400) })
          }
        ],
        max_tokens: 800,
        temperature: 0.3
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('Translation error:', response.status, errorText)
      return { title_ar: title, summary_ar: summary }
    }

    const data = await response.json()
    const content = data.choices[0]?.message?.content || ''

    let cleanContent = content.trim()
    if (cleanContent.startsWith('```json')) cleanContent = cleanContent.slice(7)
    if (cleanContent.startsWith('```')) cleanContent = cleanContent.slice(3)
    if (cleanContent.endsWith('```')) cleanContent = cleanContent.slice(0, -3)
    cleanContent = cleanContent.trim()
    
    const parsed = JSON.parse(cleanContent)
    return {
      title_ar: parsed.title_ar || title,
      summary_ar: parsed.summary_ar || summary
    }
  } catch (error) {
    console.error('Translation failed:', error)
    return { title_ar: title, summary_ar: summary }
  }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    console.log('Starting AI news fetch with translation and Unsplash images...')
    
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseKey)

    let newNewsCount = 0
    const errors: string[] = []
    const addedNews: string[] = []

    for (const feed of RSS_FEEDS) {
      try {
        console.log(`Processing feed: ${feed.source}`)
        console.log(`Fetching RSS feed: ${feed.url}`)
        
        const response = await fetch(feed.url, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (compatible; NewsBot/1.0)'
          }
        })
        
        if (!response.ok) {
          console.error(`Failed to fetch ${feed.source}: ${response.status}`)
          continue
        }
        
        const xml = await response.text()
        const items = parseRSS(xml)
        console.log(`Found ${items.length} items in ${feed.source}`)
        
        // Process only first 3 items per feed to avoid rate limits
        for (const item of items.slice(0, 3)) {
          // Check if news already exists
          const { data: existing } = await supabase
            .from('news')
            .select('id')
            .eq('title', item.title)
            .single()
          
          if (existing) {
            console.log(`News already exists: ${item.title.substring(0, 50)}...`)
            continue
          }
          
          console.log(`Translating: ${item.title.substring(0, 50)}...`)
          
          // Translate
          const translated = await translateToArabic(item.title, item.summary)
          
          // Get Unsplash image
          const image = getImageForNews(item.title, feed.category)
          
          // Insert news
          const { error: insertError } = await supabase
            .from('news')
            .insert({
              title: item.title,
              title_ar: translated.title_ar,
              summary: item.summary,
              summary_ar: translated.summary_ar,
              content: item.summary,
              content_ar: translated.summary_ar,
              source: feed.source,
              category: feed.category,
              image: image,
              url: item.url,
              published: true,
              trending: false,
              urgent: false,
            })
          
          if (insertError) {
            console.error(`Insert error:`, insertError)
            errors.push(`${item.title.substring(0, 30)}: ${insertError.message}`)
          } else {
            newNewsCount++
            addedNews.push(translated.title_ar.substring(0, 40))
            console.log(`Added: ${item.title.substring(0, 50)}`)
          }
          
          // Small delay between translations
          await sleep(500)
        }
        
      } catch (feedError) {
        console.error(`Error processing ${feed.source}:`, feedError)
        errors.push(`${feed.source}: ${feedError.message}`)
      }
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: `تمت إضافة ${newNewsCount} خبر جديد`,
        newNewsCount,
        addedNews,
        errors: errors.length > 0 ? errors : undefined
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )

  } catch (error) {
    console.error('Error in fetch-ai-news:', error)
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
