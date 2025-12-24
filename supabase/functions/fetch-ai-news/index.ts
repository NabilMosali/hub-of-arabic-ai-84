import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const openAIApiKey = Deno.env.get('OPENAI_API_KEY')

// RSS feeds for AI news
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
  }
]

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
    
    image = mediaMatch?.[1] || enclosureMatch?.[1] || imgMatch?.[1] || null
    
    if (!titleMatch?.[1]) return null
    
    // Clean HTML from description
    let description = descMatch?.[1] || ''
    description = description.replace(/<[^>]+>/g, '').trim()
    description = description.substring(0, 500)
    
    return {
      title: titleMatch[1].trim(),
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
        'User-Agent': 'Mozilla/5.0 (compatible; AINewsBot/1.0)',
        'Accept': 'application/rss+xml, application/xml, text/xml'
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

// AI Translation using OpenAI
async function translateToArabic(title: string, summary: string): Promise<{ title_ar: string; summary_ar: string }> {
  if (!openAIApiKey) {
    console.log('OpenAI API key not found, using basic translation')
    return {
      title_ar: basicTranslate(title),
      summary_ar: basicTranslate(summary)
    }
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
            content: `You are a professional Arabic translator specializing in technology and AI news. 
Translate the following news title and summary to Modern Standard Arabic.
Keep technical terms like "AI", "ChatGPT", "OpenAI", etc. in English within the Arabic text.
Return ONLY a JSON object with "title_ar" and "summary_ar" fields, nothing else.`
          },
          {
            role: 'user',
            content: JSON.stringify({ title, summary })
          }
        ],
        max_tokens: 500,
        temperature: 0.3
      }),
    })

    if (!response.ok) {
      console.error('OpenAI API error:', response.status)
      return {
        title_ar: basicTranslate(title),
        summary_ar: basicTranslate(summary)
      }
    }

    const data = await response.json()
    const content = data.choices[0]?.message?.content

    try {
      // Try to parse the JSON response
      const parsed = JSON.parse(content)
      return {
        title_ar: parsed.title_ar || basicTranslate(title),
        summary_ar: parsed.summary_ar || basicTranslate(summary)
      }
    } catch {
      console.error('Failed to parse OpenAI response:', content)
      return {
        title_ar: basicTranslate(title),
        summary_ar: basicTranslate(summary)
      }
    }
  } catch (error) {
    console.error('Translation error:', error)
    return {
      title_ar: basicTranslate(title),
      summary_ar: basicTranslate(summary)
    }
  }
}

// Basic translation fallback with common terms
function basicTranslate(text: string): string {
  if (!text) return ''
  
  const translations: Record<string, string> = {
    'Artificial Intelligence': 'الذكاء الاصطناعي',
    'Machine Learning': 'التعلم الآلي',
    'Deep Learning': 'التعلم العميق',
    'Neural Network': 'الشبكة العصبية',
    'Robot': 'روبوت',
    'Automation': 'الأتمتة',
    'Technology': 'التكنولوجيا',
    'Innovation': 'الابتكار',
    'Future': 'المستقبل',
    'Research': 'البحث',
    'Development': 'التطوير',
    'Model': 'نموذج',
    'Training': 'التدريب',
    'launches': 'تُطلق',
    'announces': 'تُعلن عن',
    'introduces': 'تُقدّم',
    'unveils': 'تكشف عن',
    'new': 'جديد',
    'update': 'تحديث',
  }
  
  let arabicText = text
  for (const [en, ar] of Object.entries(translations)) {
    arabicText = arabicText.replace(new RegExp(en, 'gi'), ar)
  }
  
  return arabicText
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    console.log('Starting AI news fetch with translation...')
    
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseKey)

    const allNews: NewsItem[] = []

    for (const feed of RSS_FEEDS) {
      console.log(`Processing feed: ${feed.source}`)
      
      const rssContent = await fetchRSSFeed(feed.url)
      if (!rssContent) continue

      // Extract items from RSS
      const itemMatches = rssContent.match(/<item>([\s\S]*?)<\/item>/g) || []
      console.log(`Found ${itemMatches.length} items in ${feed.source}`)

      for (const itemXml of itemMatches.slice(0, 5)) { // Limit to 5 per source
        const parsed = parseRSSItem(itemXml)
        if (!parsed) continue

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

        const newsItem: NewsItem = {
          title: parsed.title,
          title_ar: translated.title_ar,
          summary: parsed.description,
          summary_ar: translated.summary_ar,
          content: null,
          content_ar: null,
          source: feed.source,
          category: feed.category,
          image: parsed.image,
          url: parsed.link,
          trending: Math.random() > 0.7,
          urgent: Math.random() > 0.9,
          published: true
        }

        allNews.push(newsItem)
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
        message: `Fetched and saved ${allNews.length} new AI news articles with Arabic translation`,
        newsCount: allNews.length,
        translationMethod: openAIApiKey ? 'AI (OpenAI)' : 'Basic'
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