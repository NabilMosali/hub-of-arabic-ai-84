import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const openAIApiKey = Deno.env.get('OPENAI_API_KEY')

// Sleep utility
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

// RSS feeds for AI news from various international sources
const RSS_FEEDS = [
  {
    url: 'https://techcrunch.com/category/artificial-intelligence/feed/',
    source: 'TechCrunch',
    category: 'technology'
  },
  {
    url: 'https://www.theverge.com/rss/ai-artificial-intelligence/index.xml',
    source: 'The Verge',
    category: 'technology'
  },
  {
    url: 'https://venturebeat.com/category/ai/feed/',
    source: 'VentureBeat',
    category: 'business'
  },
  {
    url: 'https://feeds.feedburner.com/oreilly/radar/atom',
    source: 'O\'Reilly Radar',
    category: 'research'
  },
  {
    url: 'https://www.wired.com/feed/tag/ai/latest/rss',
    source: 'WIRED',
    category: 'technology'
  },
  {
    url: 'https://www.technologyreview.com/feed/',
    source: 'MIT Technology Review',
    category: 'research'
  },
  {
    url: 'https://www.artificialintelligence-news.com/feed/',
    source: 'AI News',
    category: 'updates'
  },
  {
    url: 'https://syncedreview.com/feed/',
    source: 'Synced Review',
    category: 'research'
  }
]

// Unsplash image URLs by category - free to use images
const UNSPLASH_IMAGES: Record<string, string[]> = {
  technology: [
    'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&q=80', // AI robot
    'https://images.unsplash.com/photo-1555255707-c07966088b7b?w=800&q=80', // circuit board
    'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&q=80', // tech abstract
    'https://images.unsplash.com/photo-1531746790731-6c087fecd65a?w=800&q=80', // AI face
    'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=800&q=80', // robot head
    'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800&q=80', // white robot
    'https://images.unsplash.com/photo-1535378620166-273708d44e4c?w=800&q=80', // AI brain
    'https://images.unsplash.com/photo-1676299081847-c3a8e67d5617?w=800&q=80', // ChatGPT style
    'https://images.unsplash.com/photo-1684163761882-ae3c1a020a47?w=800&q=80', // AI illustration
    'https://images.unsplash.com/photo-1696446702183-cbd5ff9c7e0e?w=800&q=80', // modern AI
  ],
  business: [
    'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80', // analytics
    'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&q=80', // dashboard
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80', // business meeting
    'https://images.unsplash.com/photo-1553729459-efe14ef6055d?w=800&q=80', // money growth
    'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800&q=80', // trading
    'https://images.unsplash.com/photo-1559526324-593bc073d938?w=800&q=80', // startup office
    'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=800&q=80', // team work
    'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=800&q=80', // business tech
  ],
  research: [
    'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=800&q=80', // research lab
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80', // data science
    'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=800&q=80', // scientist woman
    'https://images.unsplash.com/photo-1576086213369-97a306d36557?w=800&q=80', // neural network
    'https://images.unsplash.com/photo-1580894894513-541e068a3e2b?w=800&q=80', // code screen
    'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&q=80', // coding laptop
    'https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?w=800&q=80', // data center
    'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&q=80', // server room
  ],
  updates: [
    'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800&q=80', // news
    'https://images.unsplash.com/photo-1495020689067-958852a7765e?w=800&q=80', // newspaper
    'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=800&q=80', // mobile news
    'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=800&q=80', // presentation
    'https://images.unsplash.com/photo-1512758017271-d7b84c2113f1?w=800&q=80', // typing
    'https://images.unsplash.com/photo-1488590528505-98d2b5aba04b?w=800&q=80', // laptop code
    'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&q=80', // matrix
  ],
  general: [
    'https://images.unsplash.com/photo-1655720828018-edd2daec9349?w=800&q=80', // AI general
    'https://images.unsplash.com/photo-1593376893114-1aed528d80cf?w=800&q=80', // abstract tech
    'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800&q=80', // cyber security
    'https://images.unsplash.com/photo-1515378791036-0648a3ef77b2?w=800&q=80', // laptop work
    'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800&q=80', // code
    'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&q=80', // earth tech
  ]
}

// Get random Unsplash image for category
function getRandomImage(category: string): string {
  const images = UNSPLASH_IMAGES[category] || UNSPLASH_IMAGES['general']
  return images[Math.floor(Math.random() * images.length)]
}

interface NewsItem {
  title: string
  title_ar: string
  summary: string | null
  summary_ar: string | null
  content: string | null
  content_ar: string | null
  source: string
  category: string
  image: string | null
  url: string | null
  trending: boolean
  urgent: boolean
  published: boolean
}

// Simple XML parser for RSS feeds
function parseRSSItem(item: string): { title: string; description: string; link: string; image: string | null; pubDate: string } | null {
  try {
    const titleMatch = item.match(/<title[^>]*>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?<\/title>/s)
    const descMatch = item.match(/<description[^>]*>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?<\/description>/s)
    const linkMatch = item.match(/<link[^>]*>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?<\/link>/s)
    const pubDateMatch = item.match(/<pubDate[^>]*>(.*?)<\/pubDate>/s)
    
    // Try to find image from various sources
    let image: string | null = null
    const mediaMatch = item.match(/<media:content[^>]*url=["']([^"']+)["'][^>]*\/>/s)
    const enclosureMatch = item.match(/<enclosure[^>]*url=["']([^"']+)["'][^>]*\/>/s)
    const imgMatch = descMatch?.[1]?.match(/<img[^>]*src=["']([^"']+)["'][^>]*>/s)
    const mediaThumbnail = item.match(/<media:thumbnail[^>]*url=["']([^"']+)["'][^>]*\/>/s)
    
    image = mediaMatch?.[1] || enclosureMatch?.[1] || mediaThumbnail?.[1] || imgMatch?.[1] || null
    
    if (!titleMatch?.[1]) return null
    
    // Clean HTML from description
    let description = descMatch?.[1] || ''
    description = description.replace(/<[^>]+>/g, '').trim()
    description = description.replace(/&nbsp;/g, ' ')
    description = description.replace(/&amp;/g, '&')
    description = description.replace(/&lt;/g, '<')
    description = description.replace(/&gt;/g, '>')
    description = description.replace(/&quot;/g, '"')
    description = description.substring(0, 500)
    
    // Clean title
    let title = titleMatch[1].trim()
    title = title.replace(/<[^>]+>/g, '')
    title = title.replace(/&amp;/g, '&')
    title = title.replace(/&lt;/g, '<')
    title = title.replace(/&gt;/g, '>')
    title = title.replace(/&quot;/g, '"')
    
    return {
      title,
      description,
      link: linkMatch?.[1]?.trim() || '',
      image,
      pubDate: pubDateMatch?.[1] || new Date().toISOString()
    }
  } catch (e) {
    console.error('Error parsing RSS item:', e)
    return null
  }
}

async function fetchRSSFeed(feedUrl: string): Promise<string | null> {
  try {
    console.log(`Fetching RSS feed: ${feedUrl}`)
    const response = await fetch(feedUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'application/rss+xml, application/xml, text/xml, */*'
      }
    })
    
    if (!response.ok) {
      console.error(`Failed to fetch ${feedUrl}: ${response.status}`)
      return null
    }
    
    return await response.text()
  } catch (error) {
    console.error(`Error fetching ${feedUrl}:`, error)
    return null
  }
}

// AI Translation using OpenAI with retry
async function translateToArabic(title: string, summary: string, retries = 3): Promise<{ title_ar: string; summary_ar: string }> {
  if (!openAIApiKey) {
    console.log('OpenAI API key not found, skipping translation')
    return { title_ar: title, summary_ar: summary }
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
احتفظ بأسماء الشركات والمنتجات كما هي بالإنجليزية (مثل: OpenAI, ChatGPT, Google, Amazon, Apple, Microsoft, Meta).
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
        await sleep(5000 * attempt)
        continue
      }

      if (!response.ok) {
        console.error('OpenAI API error:', response.status)
        if (attempt === retries) {
          return { title_ar: title, summary_ar: summary }
        }
        await sleep(2000 * attempt)
        continue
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

      try {
        const parsed = JSON.parse(cleanContent)
        return {
          title_ar: parsed.title_ar || title,
          summary_ar: parsed.summary_ar || summary
        }
      } catch {
        console.error('Failed to parse OpenAI response:', content)
        return { title_ar: title, summary_ar: summary }
      }
    } catch (error) {
      console.error(`Translation attempt ${attempt} failed:`, error)
      if (attempt === retries) {
        return { title_ar: title, summary_ar: summary }
      }
      await sleep(2000 * attempt)
    }
  }
  
  return { title_ar: title, summary_ar: summary }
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

    const allNews: NewsItem[] = []
    let feedsProcessed = 0
    let feedsFailed = 0

    for (const feed of RSS_FEEDS) {
      console.log(`Processing feed: ${feed.source}`)
      
      const rssContent = await fetchRSSFeed(feed.url)
      if (!rssContent) {
        feedsFailed++
        continue
      }

      feedsProcessed++

      // Extract items from RSS - handle both <item> and <entry> tags
      let itemMatches = rssContent.match(/<item>([\s\S]*?)<\/item>/g) || []
      if (itemMatches.length === 0) {
        itemMatches = rssContent.match(/<entry>([\s\S]*?)<\/entry>/g) || []
      }
      console.log(`Found ${itemMatches.length} items in ${feed.source}`)

      for (const itemXml of itemMatches.slice(0, 5)) { // Limit to 5 per source
        const parsed = parseRSSItem(itemXml)
        if (!parsed || !parsed.title) continue

        // Check if news already exists
        const { data: existing } = await supabase
          .from('news')
          .select('id')
          .eq('url', parsed.link)
          .maybeSingle()

        if (existing) {
          console.log(`News already exists: ${parsed.title.substring(0, 50)}...`)
          continue
        }

        // Translate using OpenAI
        console.log(`Translating: ${parsed.title.substring(0, 50)}...`)
        const translated = await translateToArabic(parsed.title, parsed.description)

        // Use Unsplash image if no original image found
        const finalImage = parsed.image || getRandomImage(feed.category)

        const newsItem: NewsItem = {
          title: parsed.title,
          title_ar: translated.title_ar,
          summary: parsed.description,
          summary_ar: translated.summary_ar,
          content: null,
          content_ar: null,
          source: feed.source,
          category: feed.category,
          image: finalImage,
          url: parsed.link,
          trending: Math.random() > 0.7,
          urgent: Math.random() > 0.95,
          published: true
        }

        allNews.push(newsItem)
        
        // Small delay between items to avoid rate limiting
        await sleep(1500)
      }
    }

    console.log(`Total new news items to insert: ${allNews.length}`)

    if (allNews.length > 0) {
      const { data, error } = await supabase
        .from('news')
        .insert(allNews)
        .select()

      if (error) {
        console.error('Error inserting news:', error)
        throw error
      }

      console.log(`Successfully inserted ${data?.length || 0} news items`)
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: `Fetched and saved ${allNews.length} new AI news articles with Arabic translation and Unsplash images`,
        newsCount: allNews.length,
        feedsProcessed,
        feedsFailed,
        translationMethod: openAIApiKey ? 'AI (OpenAI)' : 'None'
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
