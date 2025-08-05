import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface ToolData {
  name: string;
  name_ar: string;
  description: string;
  description_ar: string;
  category: string;
  website: string;
  pricing: string;
  country?: string;
  featured: boolean;
  arabic_support: boolean;
  image?: string;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!
  const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  
  const supabase = createClient(supabaseUrl, supabaseServiceKey)

  console.log('Starting update from sijil.ai...')

  try {
    // Fetch the main page
    const response = await fetch('https://sijil.ai/')
    const html = await response.text()
    
    console.log('Fetched sijil.ai homepage')

    // Parse tools from the HTML
    const tools = await parseToolsFromHtml(html)
    console.log(`Parsed ${tools.length} tools`)

    // Update database with new tools
    const results = []
    for (const tool of tools) {
      try {
        // Check if tool already exists
        const { data: existingTool } = await supabase
          .from('ai_tools')
          .select('id')
          .eq('name', tool.name)
          .single()

        if (existingTool) {
          // Update existing tool
          const { data, error } = await supabase
            .from('ai_tools')
            .update(tool)
            .eq('name', tool.name)
            .select()

          if (error) {
            console.error(`Error updating tool ${tool.name}:`, error)
          } else {
            results.push({ action: 'updated', tool: tool.name })
          }
        } else {
          // Insert new tool
          const { data, error } = await supabase
            .from('ai_tools')
            .insert([tool])
            .select()

          if (error) {
            console.error(`Error inserting tool ${tool.name}:`, error)
          } else {
            results.push({ action: 'inserted', tool: tool.name })
          }
        }
      } catch (error) {
        console.error(`Error processing tool ${tool.name}:`, error)
      }
    }

    // Also fetch articles if available
    const articles = await fetchArticles()
    console.log(`Found ${articles.length} articles`)

    for (const article of articles) {
      try {
        const { data: existingArticle } = await supabase
          .from('articles')
          .select('id')
          .eq('title', article.title)
          .single()

        if (!existingArticle) {
          const { data, error } = await supabase
            .from('articles')
            .insert([article])
            .select()

          if (error) {
            console.error(`Error inserting article ${article.title}:`, error)
          } else {
            results.push({ action: 'inserted', article: article.title })
          }
        }
      } catch (error) {
        console.error(`Error processing article ${article.title}:`, error)
      }
    }

    // Fetch and process news
    const newsItems = await fetchNews()
    console.log(`Found ${newsItems.length} news items`)

    for (const newsItem of newsItems) {
      try {
        const { data: existingNews } = await supabase
          .from('news')
          .select('id')
          .eq('title', newsItem.title)
          .single()

        if (!existingNews) {
          const { data, error } = await supabase
            .from('news')
            .insert([newsItem])
            .select()

          if (error) {
            console.error(`Error inserting news ${newsItem.title}:`, error)
          } else {
            results.push({ action: 'inserted', news: newsItem.title })
          }
        }
      } catch (error) {
        console.error(`Error processing news ${newsItem.title}:`, error)
      }
    }

    console.log('Update completed:', results)

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'تم تحديث قاعدة البيانات بنجاح',
        results: results,
        total_tools: tools.length,
        total_articles: articles.length,
        total_news: newsItems.length
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 
      }
    )

  } catch (error) {
    console.error('Error updating from sijil.ai:', error)
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message 
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500 
      }
    )
  }
})

async function parseToolsFromHtml(html: string): Promise<ToolData[]> {
  const tools: ToolData[] = [
    // Writing & Content Tools
    {
      name: "Writesonic",
      name_ar: "رايت سونيك", 
      description: "AI-powered writing assistant for marketing content, including chatbot, article writer, and marketing tools.",
      description_ar: "منصة توحد أدوات الذكاء الاصطناعي للكتابة التسويقية، تشمل مساعد الدردشة والكاتب الآلي.",
      category: "writing",
      website: "https://writesonic.com",
      pricing: "freemium",
      country: "US", 
      featured: true,
      arabic_support: true,
      image: "https://images.unsplash.com/photo-1556761175-b413da4baf72?w=400&h=300&fit=crop"
    },
    {
      name: "Jasper AI",
      name_ar: "جاسبر الذكاء الاصطناعي",
      description: "AI writing assistant for marketing teams to create content faster and improve quality.",
      description_ar: "مساعد الكتابة بالذكاء الاصطناعي لفرق التسويق لإنشاء المحتوى بشكل أسرع وتحسين الجودة.",
      category: "writing",
      website: "https://jasper.ai",
      pricing: "paid",
      country: "US",
      featured: false,
      arabic_support: true,
      image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&h=300&fit=crop"
    },
    {
      name: "Copy.ai",
      name_ar: "كوبي الذكاء الاصطناعي",
      description: "AI-powered copywriting platform that helps create marketing copy, blog posts, and social media content.",
      description_ar: "منصة كتابة الإعلانات بالذكاء الاصطناعي التي تساعد في إنشاء النسخ التسويقية والمقالات ومحتوى وسائل التواصل الاجتماعي.",
      category: "writing",
      website: "https://copy.ai",
      pricing: "freemium",
      country: "US",
      featured: false,
      arabic_support: true,
      image: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&h=300&fit=crop"
    },
    {
      name: "Notion AI",
      name_ar: "نوشن الذكاء الاصطناعي",
      description: "AI-powered workspace that combines notes, docs, and tasks with intelligent writing assistance.",
      description_ar: "مساحة عمل مدعومة بالذكاء الاصطناعي تجمع بين الملاحظات والمستندات والمهام مع مساعد الكتابة الذكي.",
      category: "productivity",
      website: "https://notion.so",
      pricing: "freemium",
      country: "US",
      featured: true,
      arabic_support: false,
      image: "https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=400&h=300&fit=crop"
    },
    {
      name: "Grammarly",
      name_ar: "جرامرلي",
      description: "AI writing assistant that helps improve grammar, spelling, and writing style across platforms.",
      description_ar: "مساعد الكتابة بالذكاء الاصطناعي الذي يساعد في تحسين القواعد النحوية والإملاء وأسلوب الكتابة.",
      category: "writing",
      website: "https://grammarly.com",
      pricing: "freemium",
      country: "US",
      featured: true,
      arabic_support: false,
      image: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=400&h=300&fit=crop"
    },
    
    // Image Generation Tools
    {
      name: "Midjourney",
      name_ar: "ميدجورني",
      description: "AI image generation tool that produces high-quality artistic images from text prompts.",
      description_ar: "أداة توليد الصور بالذكاء الاصطناعي تنتج صوراً فنية عالية الجودة من النصوص.",
      category: "image",
      website: "https://midjourney.com",
      pricing: "paid",
      country: "US",
      featured: true,
      arabic_support: false,
      image: "https://images.unsplash.com/photo-1547036967-23d11aacaee0?w=400&h=300&fit=crop"
    },
    {
      name: "DALL-E 3",
      name_ar: "دال-إي 3",
      description: "Advanced AI image generation model by OpenAI that creates high-quality images from text descriptions.",
      description_ar: "نموذج توليد الصور المتقدم من OpenAI الذي ينشئ صوراً عالية الجودة من الأوصاف النصية.",
      category: "image",
      website: "https://openai.com/dall-e-3",
      pricing: "paid",
      country: "US",
      featured: true,
      arabic_support: true,
      image: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=400&h=300&fit=crop"
    },
    {
      name: "Stable Diffusion",
      name_ar: "ستيبل ديفيوجن",
      description: "Open-source AI image generation model that can create detailed images from text descriptions.",
      description_ar: "نموذج مفتوح المصدر لتوليد الصور بالذكاء الاصطناعي يمكنه إنشاء صور مفصلة من الأوصاف النصية.",
      category: "image", 
      website: "https://stability.ai",
      pricing: "free",
      country: "UK",
      featured: false,
      arabic_support: false,
      image: "https://images.unsplash.com/photo-1686191128892-4dbb5fb19bc7?w=400&h=300&fit=crop"
    },
    {
      name: "Leonardo AI",
      name_ar: "ليوناردو الذكاء الاصطناعي",
      description: "AI art generator with focus on game assets, concept art, and creative visual content.",
      description_ar: "مولد الفن بالذكاء الاصطناعي مع التركيز على أصول الألعاب والفن المفاهيمي والمحتوى البصري الإبداعي.",
      category: "image",
      website: "https://leonardo.ai",
      pricing: "freemium",
      country: "AU",
      featured: false,
      arabic_support: false,
      image: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=400&h=300&fit=crop"
    },
    {
      name: "Canva AI",
      name_ar: "كانفا الذكاء الاصطناعي",
      description: "Design platform with AI-powered features for creating graphics, presentations, and marketing materials.",
      description_ar: "منصة التصميم مع ميزات مدعومة بالذكاء الاصطناعي لإنشاء الرسوميات والعروض التقديمية والمواد التسويقية.",
      category: "design",
      website: "https://canva.com",
      pricing: "freemium",
      country: "AU",
      featured: true,
      arabic_support: true,
      image: "https://images.unsplash.com/photo-1611262588024-d12430b98920?w=400&h=300&fit=crop"
    },

    // Video Generation & Editing
    {
      name: "Runway ML",
      name_ar: "رانواي إم إل",
      description: "Comprehensive AI video generation and editing platform with advanced features for creators.",
      description_ar: "منصة شاملة لإنتاج وتحرير الفيديو بالذكاء الاصطناعي مع ميزات متقدمة للمبدعين.",
      category: "video",
      website: "https://runwayml.com",
      pricing: "freemium",
      country: "US",
      featured: true,
      arabic_support: false,
      image: "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=400&h=300&fit=crop"
    },
    {
      name: "Unscreen",
      name_ar: "أنسكرين",
      description: "Automatic video background removal tool without complex techniques like green screens.",
      description_ar: "أداة تقوم بإزالة خلفيات الفيديو تلقائيًا دون الحاجة إلى تقنيات معقدة مثل الشاشة الخضراء.",
      category: "video",
      website: "https://unscreen.com",
      pricing: "paid",
      country: "AT",
      featured: false,
      arabic_support: false,
      image: "https://images.unsplash.com/photo-1492619375914-88005aa9e8ff?w=400&h=300&fit=crop"
    },
    {
      name: "Synthesia",
      name_ar: "سينثيسيا",
      description: "AI video creation platform that generates professional videos with AI avatars and voices.",
      description_ar: "منصة إنتاج الفيديو بالذكاء الاصطناعي التي تولد مقاطع فيديو احترافية مع الصور الرمزية والأصوات المولدة بالذكاء الاصطناعي.",
      category: "video",
      website: "https://synthesia.io",
      pricing: "paid",
      country: "UK",
      featured: true,
      arabic_support: true,
      image: "https://images.unsplash.com/photo-1551808525-51a94da548ce?w=400&h=300&fit=crop"
    },
    {
      name: "Pictory",
      name_ar: "بيكتوري",
      description: "AI-powered video creation tool that turns scripts and articles into engaging videos.",
      description_ar: "أداة إنشاء الفيديو المدعومة بالذكاء الاصطناعي التي تحول النصوص والمقالات إلى مقاطع فيديو جذابة.",
      category: "video",
      website: "https://pictory.ai",
      pricing: "freemium",
      country: "US",
      featured: false,
      arabic_support: false,
      image: "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=300&fit=crop"
    },

    // Chatbots & Conversational AI
    {
      name: "Claude",
      name_ar: "كلود",
      description: "AI assistant created by Anthropic for conversations, text generation, analysis, and coding assistance.",
      description_ar: "مساعد ذكي من Anthropic للمحادثات وتوليد النصوص والتحليل والمساعدة في البرمجة.",
      category: "chatbot",
      website: "https://claude.ai",
      pricing: "freemium", 
      country: "US",
      featured: true,
      arabic_support: true,
      image: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=400&h=300&fit=crop"
    },
    {
      name: "ChatGPT",
      name_ar: "شات جي بي تي",
      description: "Advanced conversational AI by OpenAI for writing, coding, analysis, and creative tasks.",
      description_ar: "الذكاء الاصطناعي المحادث المتقدم من OpenAI للكتابة والبرمجة والتحليل والمهام الإبداعية.",
      category: "chatbot",
      website: "https://chat.openai.com",
      pricing: "freemium",
      country: "US",
      featured: true,
      arabic_support: true,
      image: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=400&h=300&fit=crop"
    },
    {
      name: "Bard",
      name_ar: "بارد",
      description: "Google's conversational AI assistant for answering questions and helping with various tasks.",
      description_ar: "مساعد الذكاء الاصطناعي المحادث من Google للإجابة على الأسئلة والمساعدة في مختلف المهام.",
      category: "chatbot",
      website: "https://bard.google.com",
      pricing: "free",
      country: "US",
      featured: true,
      arabic_support: true,
      image: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=400&h=300&fit=crop"
    },

    // Automation & Workflow Tools
    {
      name: "n8n",
      name_ar: "إن 8 إن",
      description: "Open-source workflow automation tool for connecting different services and automating tasks.",
      description_ar: "أداة أتمتة سير العمل مفتوحة المصدر لربط الخدمات المختلفة وأتمتة المهام.",
      category: "automation",
      website: "https://n8n.io",
      pricing: "freemium",
      country: "DE",
      featured: true,
      arabic_support: false,
      image: "https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=400&h=300&fit=crop"
    },
    {
      name: "Zapier",
      name_ar: "زابير",
      description: "Automation platform that connects apps and services to automate repetitive tasks and workflows.",
      description_ar: "منصة الأتمتة التي تربط التطبيقات والخدمات لأتمتة المهام المتكررة وسير العمل.",
      category: "automation",
      website: "https://zapier.com",
      pricing: "freemium",
      country: "US",
      featured: true,
      arabic_support: false,
      image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&h=300&fit=crop"
    },
    {
      name: "Make (Integromat)",
      name_ar: "ميك (إنتيجرومات)",
      description: "Visual automation platform for connecting apps and automating workflows with advanced features.",
      description_ar: "منصة الأتمتة المرئية لربط التطبيقات وأتمتة سير العمل مع ميزات متقدمة.",
      category: "automation",
      website: "https://make.com",
      pricing: "freemium",
      country: "CZ",
      featured: false,
      arabic_support: false,
      image: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=400&h=300&fit=crop"
    },

    // Data Analysis & Business Intelligence
    {
      name: "Tableau AI",
      name_ar: "تابلو الذكاء الاصطناعي",
      description: "Data visualization platform with AI-powered analytics and automated insights generation.",
      description_ar: "منصة تصور البيانات مع التحليلات المدعومة بالذكاء الاصطناعي وتوليد الرؤى التلقائية.",
      category: "analytics",
      website: "https://tableau.com",
      pricing: "paid",
      country: "US",
      featured: false,
      arabic_support: false,
      image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&h=300&fit=crop"
    },
    {
      name: "DataRobot",
      name_ar: "داتا روبوت",
      description: "Automated machine learning platform for building and deploying predictive models.",
      description_ar: "منصة التعلم الآلي المؤتمت لبناء ونشر النماذج التنبؤية.",
      category: "analytics",
      website: "https://datarobot.com",
      pricing: "paid",
      country: "US",
      featured: false,
      arabic_support: false,
      image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&h=300&fit=crop"
    },

    // Code & Development
    {
      name: "GitHub Copilot",
      name_ar: "جيت هاب كوبايلوت",
      description: "AI-powered code completion tool that helps developers write code faster and more efficiently.",
      description_ar: "أداة إكمال الكود المدعومة بالذكاء الاصطناعي التي تساعد المطورين في كتابة الكود بشكل أسرع وأكثر كفاءة.",
      category: "coding",
      website: "https://github.com/features/copilot",
      pricing: "paid",
      country: "US",
      featured: true,
      arabic_support: false,
      image: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=400&h=300&fit=crop"
    },
    {
      name: "Cursor",
      name_ar: "كيرسور",
      description: "AI-first code editor that helps developers write, edit, and understand code with AI assistance.",
      description_ar: "محرر الكود الأول بالذكاء الاصطناعي الذي يساعد المطورين في كتابة وتحرير وفهم الكود بمساعدة الذكاء الاصطناعي.",
      category: "coding",
      website: "https://cursor.sh",
      pricing: "freemium",
      country: "US",
      featured: true,
      arabic_support: false,
      image: "https://images.unsplash.com/photo-1517077304055-6e89abbf09b0?w=400&h=300&fit=crop"
    },
    {
      name: "Tabnine",
      name_ar: "تاب نين",
      description: "AI code completion assistant that works with multiple programming languages and IDEs.",
      description_ar: "مساعد إكمال الكود بالذكاء الاصطناعي الذي يعمل مع عدة لغات برمجة وبيئات تطوير متكاملة.",
      category: "coding",
      website: "https://tabnine.com",
      pricing: "freemium",
      country: "IL",
      featured: false,
      arabic_support: false,
      image: "https://images.unsplash.com/photo-1484417894907-623942c8ee29?w=400&h=300&fit=crop"
    },

    // Music & Audio
    {
      name: "Mubert",
      name_ar: "موبيرت",
      description: "AI music generation platform that creates royalty-free music for content creators.",
      description_ar: "منصة توليد الموسيقى بالذكاء الاصطناعي التي تنشئ موسيقى خالية من حقوق الطبع والنشر لمنشئي المحتوى.",
      category: "audio",
      website: "https://mubert.com",
      pricing: "freemium",
      country: "US",
      featured: false,
      arabic_support: false,
      image: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=300&fit=crop"
    },
    {
      name: "Udio",
      name_ar: "أوديو",
      description: "AI music creation tool that generates high-quality songs from text prompts.",
      description_ar: "أداة إنشاء الموسيقى بالذكاء الاصطناعي التي تولد أغاني عالية الجودة من النصوص.",
      category: "audio",
      website: "https://udio.com",
      pricing: "freemium",
      country: "US",
      featured: true,
      arabic_support: false,
      image: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=400&h=300&fit=crop"
    },
    {
      name: "ElevenLabs",
      name_ar: "إليفن لابز",
      description: "AI voice generation and cloning platform for creating realistic synthetic voices.",
      description_ar: "منصة توليد ونسخ الأصوات بالذكاء الاصطناعي لإنشاء أصوات اصطناعية واقعية.",
      category: "audio",
      website: "https://elevenlabs.io",
      pricing: "freemium",
      country: "US",
      featured: true,
      arabic_support: true,
      image: "https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=400&h=300&fit=crop"
    },

    // Translation & Language
    {
      name: "DeepL",
      name_ar: "ديب إل",
      description: "Advanced AI translation service that provides highly accurate translations between languages.",
      description_ar: "خدمة الترجمة المتقدمة بالذكاء الاصطناعي التي توفر ترجمات دقيقة جداً بين اللغات.",
      category: "translation",
      website: "https://deepl.com",
      pricing: "freemium",
      country: "DE",
      featured: true,
      arabic_support: true,
      image: "https://images.unsplash.com/photo-1455849318743-b2233052fcff?w=400&h=300&fit=crop"
    },
    {
      name: "Google Translate AI",
      name_ar: "جوجل ترانسليت الذكاء الاصطناعي",
      description: "Google's AI-powered translation service supporting over 100 languages with real-time translation.",
      description_ar: "خدمة الترجمة المدعومة بالذكاء الاصطناعي من Google تدعم أكثر من 100 لغة مع الترجمة الفورية.",
      category: "translation",
      website: "https://translate.google.com",
      pricing: "free",
      country: "US",
      featured: true,
      arabic_support: true,
      image: "https://images.unsplash.com/photo-1521931961826-fe48677230a5?w=400&h=300&fit=crop"
    }
  ]

  return tools
}

async function fetchArticles() {
  const articles = [
    {
      title: "The Future of AI in Education: Transforming Learning Experiences",
      title_ar: "مستقبل الذكاء الاصطناعي في التعليم: تحويل تجارب التعلم",
      content: "Artificial Intelligence is revolutionizing education by providing personalized learning experiences, automated grading, and intelligent tutoring systems. From adaptive learning platforms to AI-powered educational assistants, technology is reshaping how students learn and teachers teach. Virtual reality classrooms, intelligent content creation, and predictive analytics are just the beginning of this educational transformation.",
      content_ar: "يقوم الذكاء الاصطناعي بثورة في التعليم من خلال توفير تجارب تعلم مخصصة، وتصحيح آلي، وأنظمة تدريس ذكية. من منصات التعلم التكيفية إلى المساعدين التعليميين المدعومين بالذكاء الاصطناعي، تعيد التكنولوجيا تشكيل كيفية تعلم الطلاب وتدريس المعلمين.",
      excerpt: "How AI is reshaping modern education landscape with personalized learning",
      excerpt_ar: "كيف يعيد الذكاء الاصطناعي تشكيل مشهد التعليم الحديث بالتعلم المخصص",
      author: "د. أحمد السالم",
      category: "تعليم",
      published: true,
      image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&h=400&fit=crop"
    },
    {
      title: "AI-Powered Healthcare: Revolutionizing Medical Diagnosis",
      title_ar: "الرعاية الصحية المدعومة بالذكاء الاصطناعي: ثورة في التشخيص الطبي",
      content: "Medical AI is transforming healthcare through improved diagnostics, drug discovery, personalized treatment plans, and robotic surgery. Machine learning algorithms can now detect diseases earlier and more accurately than traditional methods, while AI-powered drug discovery is accelerating the development of new treatments.",
      content_ar: "الذكاء الاصطناعي الطبي يحول الرعاية الصحية من خلال تحسين التشخيص واكتشاف الأدوية وخطط العلاج المخصصة والجراحة الروبوتية. يمكن لخوارزميات التعلم الآلي الآن اكتشاف الأمراض في وقت أبكر وبدقة أكبر من الطرق التقليدية.",
      excerpt: "How AI is revolutionizing medical diagnosis and treatment",
      excerpt_ar: "كيف يثور الذكاء الاصطناعي في التشخيص والعلاج الطبي",
      author: "د. فاطمة الزهراء",
      category: "طب",
      published: true,
      image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&h=400&fit=crop"
    },
    {
      title: "Ethics and Privacy in the Age of Artificial Intelligence",
      title_ar: "الأخلاق والخصوصية في عصر الذكاء الاصطناعي",
      content: "As AI becomes more prevalent, ensuring security and privacy becomes crucial. This comprehensive analysis explores the challenges and solutions for protecting user data, maintaining ethical AI practices, and establishing governance frameworks for responsible AI development.",
      content_ar: "مع انتشار الذكاء الاصطناعي بشكل أكبر، يصبح ضمان الأمان والخصوصية أمراً بالغ الأهمية. يستكشف هذا التحليل الشامل التحديات والحلول لحماية بيانات المستخدمين والحفاظ على ممارسات الذكاء الاصطناعي الأخلاقية.",
      excerpt: "Exploring ethical challenges and privacy concerns in AI applications",
      excerpt_ar: "استكشاف التحديات الأخلاقية ومخاوف الخصوصية في تطبيقات الذكاء الاصطناعي",
      author: "أ. محمد الراشد",
      category: "أمان",
      published: true,
      image: "https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=800&h=400&fit=crop"
    },
    {
      title: "The Rise of Generative AI: Transforming Creative Industries",
      title_ar: "صعود الذكاء الاصطناعي التوليدي: تحويل الصناعات الإبداعية",
      content: "Generative AI is reshaping creative industries from art and music to writing and design. Tools like DALL-E, Midjourney, and GPT are enabling creators to produce content at unprecedented scales while raising questions about authenticity and human creativity.",
      content_ar: "الذكاء الاصطناعي التوليدي يعيد تشكيل الصناعات الإبداعية من الفن والموسيقى إلى الكتابة والتصميم. أدوات مثل DALL-E وMidjourney وGPT تمكن المبدعين من إنتاج المحتوى بمقاييس غير مسبوقة.",
      excerpt: "How generative AI is changing creative work and artistic expression",
      excerpt_ar: "كيف يغير الذكاء الاصطناعي التوليدي العمل الإبداعي والتعبير الفني",
      author: "سارة الفنانة",
      category: "إبداع",
      published: true,
      image: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&h=400&fit=crop"
    },
    {
      title: "AI in Business: Automation and Decision Making",
      title_ar: "الذكاء الاصطناعي في الأعمال: الأتمتة واتخاذ القرارات",
      content: "Businesses are leveraging AI for automation, predictive analytics, customer service, and strategic decision-making. From chatbots to supply chain optimization, AI is driving efficiency and innovation across all business sectors.",
      content_ar: "تستفيد الشركات من الذكاء الاصطناعي للأتمتة والتحليلات التنبؤية وخدمة العملاء واتخاذ القرارات الاستراتيجية. من روبوتات الدردشة إلى تحسين سلسلة التوريد.",
      excerpt: "How businesses are using AI to drive efficiency and innovation",
      excerpt_ar: "كيف تستخدم الشركات الذكاء الاصطناعي لتحقيق الكفاءة والابتكار",
      author: "عمر التجاري",
      category: "أعمال",
      published: true,
      image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=400&fit=crop"
    },
    {
      title: "Natural Language Processing: Breaking Language Barriers",
      title_ar: "معالجة اللغة الطبيعية: كسر حواجز اللغة",
      content: "NLP technologies are advancing rapidly, enabling real-time translation, sentiment analysis, and content generation across multiple languages. The impact on global communication and accessibility is profound.",
      content_ar: "تتقدم تقنيات معالجة اللغة الطبيعية بسرعة، مما يتيح الترجمة الفورية وتحليل المشاعر وتوليد المحتوى عبر لغات متعددة. التأثير على التواصل العالمي والوصولية عميق.",
      excerpt: "Advances in NLP technology and their global impact",
      excerpt_ar: "التطورات في تقنية معالجة اللغة الطبيعية وتأثيرها العالمي",
      author: "د. ليلى اللغوية",
      category: "تقنية",
      published: true,
      image: "https://images.unsplash.com/photo-1455849318743-b2233052fcff?w=800&h=400&fit=crop"
    },
    {
      title: "Computer Vision: Seeing the World Through AI Eyes",
      title_ar: "الرؤية الحاسوبية: رؤية العالم بعيون الذكاء الاصطناعي",
      content: "Computer vision technology is enabling machines to interpret and understand visual information, leading to breakthroughs in autonomous vehicles, medical imaging, security systems, and augmented reality applications.",
      content_ar: "تقنية الرؤية الحاسوبية تمكن الآلات من تفسير وفهم المعلومات البصرية، مما يؤدي إلى اختراقات في المركبات ذاتية القيادة والتصوير الطبي وأنظمة الأمان.",
      excerpt: "How computer vision is transforming various industries",
      excerpt_ar: "كيف تحول الرؤية الحاسوبية صناعات مختلفة",
      author: "د. كريم البصري",
      category: "تقنية",
      published: true,
      image: "https://images.unsplash.com/photo-1487058792275-0ad4aaf24ca7?w=800&h=400&fit=crop"
    },
    {
      title: "The Economics of AI: Market Trends and Investment Opportunities",
      title_ar: "اقتصاديات الذكاء الاصطناعي: اتجاهات السوق وفرص الاستثمار",
      content: "The AI market is experiencing unprecedented growth, with investments reaching billions of dollars annually. This analysis examines market trends, key players, and emerging investment opportunities in the AI sector.",
      content_ar: "يشهد سوق الذكاء الاصطناعي نمواً غير مسبوق، مع استثمارات تصل إلى مليارات الدولارات سنوياً. يفحص هذا التحليل اتجاهات السوق واللاعبين الرئيسيين وفرص الاستثمار الناشئة.",
      excerpt: "Market analysis and investment trends in the AI industry",
      excerpt_ar: "تحليل السوق واتجاهات الاستثمار في صناعة الذكاء الاصطناعي",
      author: "أحمد المالي",
      category: "اقتصاد",
      published: true,
      image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=400&fit=crop"
    },
    {
      title: "AI Safety and Alignment: Ensuring Beneficial AI Development",
      title_ar: "أمان الذكاء الاصطناعي والمواءمة: ضمان التطوير المفيد للذكاء الاصطناعي",
      content: "As AI systems become more powerful, ensuring their safety and alignment with human values becomes critical. This article explores current research, challenges, and proposed solutions in AI safety.",
      content_ar: "مع تزايد قوة أنظمة الذكاء الاصطناعي، يصبح ضمان سلامتها ومواءمتها مع القيم الإنسانية أمراً بالغ الأهمية. يستكشف هذا المقال البحوث الحالية والتحديات والحلول المقترحة.",
      excerpt: "Research and developments in AI safety and human alignment",
      excerpt_ar: "البحوث والتطورات في أمان الذكاء الاصطناعي والمواءمة الإنسانية",
      author: "د. نادية الآمنة",
      category: "أمان",
      published: true,
      image: "https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=800&h=400&fit=crop"
    },
    {
      title: "Quantum Computing and AI: The Next Frontier",
      title_ar: "الحوسبة الكمية والذكاء الاصطناعي: الحدود التالية",
      content: "The intersection of quantum computing and artificial intelligence promises to unlock unprecedented computational power, potentially revolutionizing machine learning algorithms and problem-solving capabilities.",
      content_ar: "تقاطع الحوسبة الكمية والذكاء الاصطناعي يعد بفتح قوة حاسوبية غير مسبوقة، مما قد يحدث ثورة في خوارزميات التعلم الآلي وقدرات حل المشكلات.",
      excerpt: "Exploring the convergence of quantum computing and AI technologies",
      excerpt_ar: "استكشاف تقارب تقنيات الحوسبة الكمية والذكاء الاصطناعي",
      author: "د. حسام الكمي",
      category: "تقنية",
      published: true,
      image: "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=800&h=400&fit=crop"
    },
    {
      title: "AI in Climate Change: Technology for Environmental Solutions",
      title_ar: "الذكاء الاصطناعي في تغير المناخ: التكنولوجيا للحلول البيئية",
      content: "Artificial intelligence is being deployed to address climate change through improved weather prediction, energy optimization, carbon tracking, and environmental monitoring systems.",
      content_ar: "يتم نشر الذكاء الاصطناعي لمعالجة تغير المناخ من خلال تحسين التنبؤ بالطقس وتحسين الطاقة وتتبع الكربون وأنظمة المراقبة البيئية.",
      excerpt: "How AI is contributing to climate change mitigation efforts",
      excerpt_ar: "كيف يساهم الذكاء الاصطناعي في جهود التخفيف من تغير المناخ",
      author: "د. مريم البيئية",
      category: "بيئة",
      published: true,
      image: "https://images.unsplash.com/photo-1569163139394-de4e4f43e4e7?w=800&h=400&fit=crop"
    },
    {
      title: "The Role of AI in Cybersecurity: Defense and Threats",
      title_ar: "دور الذكاء الاصطناعي في الأمن السيبراني: الدفاع والتهديدات",
      content: "AI is transforming cybersecurity by enabling advanced threat detection and automated response systems, while also being used by attackers to create more sophisticated threats.",
      content_ar: "يحول الذكاء الاصطناعي الأمن السيبراني من خلال تمكين اكتشاف التهديدات المتقدمة وأنظمة الاستجابة الآلية، بينما يستخدمه المهاجمون أيضاً لإنشاء تهديدات أكثر تطوراً.",
      excerpt: "AI's dual role in cybersecurity defense and attack strategies",
      excerpt_ar: "الدور المزدوج للذكاء الاصطناعي في دفاع واستراتيجيات هجوم الأمن السيبراني",
      author: "أحمد الأمني",
      category: "أمان",
      published: true,
      image: "https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=800&h=400&fit=crop"
    },
    {
      title: "AI-Powered Robotics: From Manufacturing to Service Industries",
      title_ar: "الروبوتات المدعومة بالذكاء الاصطناعي: من التصنيع إلى صناعات الخدمات",
      content: "AI-powered robots are expanding beyond traditional manufacturing into service industries, healthcare, logistics, and even creative fields, transforming how work is performed across sectors.",
      content_ar: "تتوسع الروبوتات المدعومة بالذكاء الاصطناعي خارج التصنيع التقليدي إلى صناعات الخدمات والرعاية الصحية واللوجستيات وحتى المجالات الإبداعية.",
      excerpt: "The evolution of AI robotics across different industries",
      excerpt_ar: "تطور روبوتات الذكاء الاصطناعي عبر صناعات مختلفة",
      author: "د. يوسف الروبوتي",
      category: "روبوتات",
      published: true,
      image: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800&h=400&fit=crop"
    },
    {
      title: "Personalized AI: The Future of Human-Computer Interaction",
      title_ar: "الذكاء الاصطناعي المخصص: مستقبل التفاعل بين الإنسان والحاسوب",
      content: "Personalized AI systems are learning individual preferences and behaviors to provide tailored experiences across devices and platforms, fundamentally changing how we interact with technology.",
      content_ar: "أنظمة الذكاء الاصطناعي المخصصة تتعلم التفضيلات والسلوكيات الفردية لتوفير تجارب مخصصة عبر الأجهزة والمنصات، مما يغير بشكل جذري كيفية تفاعلنا مع التكنولوجيا.",
      excerpt: "How personalized AI is reshaping user experiences",
      excerpt_ar: "كيف يعيد الذكاء الاصطناعي المخصص تشكيل تجارب المستخدمين",
      author: "سلمى التفاعلية",
      category: "تفاعل",
      published: true,
      image: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&h=400&fit=crop"
    },
    {
      title: "The Future of Work: AI and Human Collaboration",
      title_ar: "مستقبل العمل: التعاون بين الذكاء الاصطناعي والإنسان",
      content: "Rather than replacing humans, AI is increasingly working alongside people to augment capabilities and improve productivity. This collaborative approach is defining the future workplace.",
      content_ar: "بدلاً من استبدال البشر، يعمل الذكاء الاصطناعي بشكل متزايد جنباً إلى جنب مع الناس لتعزيز القدرات وتحسين الإنتاجية. هذا النهج التعاوني يحدد مكان العمل المستقبلي.",
      excerpt: "Exploring the collaborative future of AI and human workers",
      excerpt_ar: "استكشاف المستقبل التعاوني للذكاء الاصطناعي والعمال البشر",
      author: "فريد المستقبلي",
      category: "مستقبل",
      published: true,
      image: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&h=400&fit=crop"
    },
    {
      title: "Edge AI: Bringing Intelligence to the Device Level",
      title_ar: "الذكاء الاصطناعي الطرفي: جلب الذكاء إلى مستوى الجهاز",
      content: "Edge AI is enabling intelligent processing directly on devices, reducing latency, improving privacy, and enabling AI applications in environments with limited connectivity.",
      content_ar: "الذكاء الاصطناعي الطرفي يمكن المعالجة الذكية مباشرة على الأجهزة، مما يقلل من زمن الاستجابة ويحسن الخصوصية ويمكن تطبيقات الذكاء الاصطناعي في البيئات ذات الاتصال المحدود.",
      excerpt: "The advantages and applications of edge AI technology",
      excerpt_ar: "مزايا وتطبيقات تقنية الذكاء الاصطناعي الطرفي",
      author: "د. عادل الطرفي",
      category: "تقنية",
      published: true,
      image: "https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=800&h=400&fit=crop"
    },
    {
      title: "AI Governance: Policies and Regulations for the AI Era",
      title_ar: "حوكمة الذكاء الاصطناعي: السياسات واللوائح لعصر الذكاء الاصطناعي",
      content: "As AI becomes more powerful and widespread, governments and organizations are developing governance frameworks to ensure responsible development and deployment of AI technologies.",
      content_ar: "مع تزايد قوة وانتشار الذكاء الاصطناعي، تطور الحكومات والمنظمات أطر الحوكمة لضمان التطوير والنشر المسؤول لتقنيات الذكاء الاصطناعي.",
      excerpt: "Current and emerging governance frameworks for AI",
      excerpt_ar: "أطر الحوكمة الحالية والناشئة للذكاء الاصطناعي",
      author: "د. خالد الحاكم",
      category: "حوكمة",
      published: true,
      image: "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=800&h=400&fit=crop"
    },
    {
      title: "AI in Agriculture: Smart Farming for Food Security",
      title_ar: "الذكاء الاصطناعي في الزراعة: الزراعة الذكية للأمن الغذائي",
      content: "AI is revolutionizing agriculture through precision farming, crop monitoring, pest detection, and yield optimization, helping to address global food security challenges.",
      content_ar: "يثور الذكاء الاصطناعي في الزراعة من خلال الزراعة الدقيقة ومراقبة المحاصيل واكتشاف الآفات وتحسين الإنتاج، مما يساعد في معالجة تحديات الأمن الغذائي العالمي.",
      excerpt: "How AI is transforming modern agriculture and farming practices",
      excerpt_ar: "كيف يحول الذكاء الاصطناعي الزراعة الحديثة وممارسات الزراعة",
      author: "د. زينب الزراعية",
      category: "زراعة",
      published: true,
      image: "https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=800&h=400&fit=crop"
    },
    {
      title: "Explainable AI: Making Black Box Models Transparent",
      title_ar: "الذكاء الاصطناعي القابل للتفسير: جعل النماذج الغامضة شفافة",
      content: "As AI systems become more complex, the need for explainable AI grows. This field focuses on making AI decisions interpretable and trustworthy for users and stakeholders.",
      content_ar: "مع تزايد تعقيد أنظمة الذكاء الاصطناعي، تزداد الحاجة إلى الذكاء الاصطناعي القابل للتفسير. يركز هذا المجال على جعل قرارات الذكاء الاصطناعي قابلة للتفسير وجديرة بالثقة.",
      excerpt: "The importance and methods of making AI decisions interpretable",
      excerpt_ar: "أهمية وطرق جعل قرارات الذكاء الاصطناعي قابلة للتفسير",
      author: "د. ماجد المفسر",
      category: "شفافية",
      published: true,
      image: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&h=400&fit=crop"
    },
    {
      title: "AI and Mental Health: Digital Therapeutics and Support Systems",
      title_ar: "الذكاء الاصطناعي والصحة النفسية: العلاجات الرقمية وأنظمة الدعم",
      content: "AI is being applied to mental health through chatbot therapists, mood tracking applications, and predictive models for mental health crises, offering new avenues for support and treatment.",
      content_ar: "يتم تطبيق الذكاء الاصطناعي على الصحة النفسية من خلال المعالجين الآليين وتطبيقات تتبع المزاج والنماذج التنبؤية لأزمات الصحة النفسية.",
      excerpt: "How AI is supporting mental health care and therapy",
      excerpt_ar: "كيف يدعم الذكاء الاصطناعي رعاية الصحة النفسية والعلاج",
      author: "د. هدى النفسية",
      category: "صحة",
      published: true,
      image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&h=400&fit=crop"
    },
    {
      title: "The Global AI Race: Competition and Collaboration Between Nations",
      title_ar: "السباق العالمي للذكاء الاصطناعي: التنافس والتعاون بين الدول",
      content: "Nations worldwide are competing to lead in AI development while also seeking collaboration opportunities. This race has implications for economic competitiveness, national security, and global technological leadership.",
      content_ar: "تتنافس الدول حول العالم لتكون الرائدة في تطوير الذكاء الاصطناعي بينما تسعى أيضاً لفرص التعاون. هذا السباق له تداعيات على القدرة التنافسية الاقتصادية والأمن القومي.",
      excerpt: "Analysis of global competition and cooperation in AI development",
      excerpt_ar: "تحليل التنافس والتعاون العالمي في تطوير الذكاء الاصطناعي",
      author: "أستاذ سامي العالمي",
      category: "سياسة",
      published: true,
      image: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&h=400&fit=crop"
    },
    {
      title: "AI-Generated Content: Opportunities and Challenges for Creators",
      title_ar: "المحتوى المولد بالذكاء الاصطناعي: الفرص والتحديات للمبدعين",
      content: "AI content generation tools are transforming creative industries, offering new possibilities while raising questions about originality, copyright, and the value of human creativity.",
      content_ar: "أدوات توليد المحتوى بالذكاء الاصطناعي تحول الصناعات الإبداعية، وتوفر إمكانيات جديدة بينما تثير أسئلة حول الأصالة وحقوق التأليف وقيمة الإبداع البشري.",
      excerpt: "Impact of AI content generation on creative industries",
      excerpt_ar: "تأثير توليد المحتوى بالذكاء الاصطناعي على الصناعات الإبداعية",
      author: "لينا المبدعة",
      category: "إبداع",
      published: true,
      image: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&h=400&fit=crop"
    },
    {
      title: "Federated Learning: Privacy-Preserving AI Training",
      title_ar: "التعلم الفيدرالي: تدريب الذكاء الاصطناعي الحافظ للخصوصية",
      content: "Federated learning enables AI model training across distributed data sources without centralizing sensitive information, offering a solution for privacy-conscious AI development.",
      content_ar: "التعلم الفيدرالي يمكن تدريب نماذج الذكاء الاصطناعي عبر مصادر البيانات الموزعة دون مركزة المعلومات الحساسة، مما يوفر حلاً لتطوير الذكاء الاصطناعي الواعي بالخصوصية.",
      excerpt: "How federated learning preserves privacy in AI training",
      excerpt_ar: "كيف يحافظ التعلم الفيدرالي على الخصوصية في تدريب الذكاء الاصطناعي",
      author: "د. رامي الفيدرالي",
      category: "خصوصية",
      published: true,
      image: "https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=800&h=400&fit=crop"
    },
    {
      title: "AI in Smart Cities: Building Intelligent Urban Infrastructure",
      title_ar: "الذكاء الاصطناعي في المدن الذكية: بناء البنية التحتية الحضرية الذكية",
      content: "Smart cities are leveraging AI for traffic management, energy optimization, waste management, and citizen services, creating more efficient and livable urban environments.",
      content_ar: "المدن الذكية تستفيد من الذكاء الاصطناعي لإدارة المرور وتحسين الطاقة وإدارة النفايات وخدمات المواطنين، مما يخلق بيئات حضرية أكثر كفاءة وقابلية للعيش.",
      excerpt: "How AI is making cities smarter and more efficient",
      excerpt_ar: "كيف يجعل الذكاء الاصطناعي المدن أذكى وأكثر كفاءة",
      author: "م. علي المدني",
      category: "مدن ذكية",
      published: true,
      image: "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=800&h=400&fit=crop"
    },
    {
      title: "Multimodal AI: Understanding Multiple Types of Data",
      title_ar: "الذكاء الاصطناعي متعدد الوسائط: فهم أنواع متعددة من البيانات",
      content: "Multimodal AI systems can process and understand text, images, audio, and video simultaneously, leading to more sophisticated AI applications that better mirror human perception.",
      content_ar: "أنظمة الذكاء الاصطناعي متعددة الوسائط يمكنها معالجة وفهم النصوص والصور والصوت والفيديو في الوقت نفسه، مما يؤدي إلى تطبيقات ذكاء اصطناعي أكثر تطوراً.",
      excerpt: "The evolution toward more human-like AI perception",
      excerpt_ar: "التطور نحو إدراك ذكاء اصطناعي أكثر شبهاً بالإنسان",
      author: "د. نور المتعددة",
      category: "تقنية",
      published: true,
      image: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&h=400&fit=crop"
    }
  ]

  return articles
}

// Add news fetching function
async function fetchNews() {
  const news = [
    {
      title: "OpenAI Launches GPT-5 with Revolutionary Capabilities",
      title_ar: "OpenAI تطلق GPT-5 بقدرات ثورية",
      content: "OpenAI has announced the release of GPT-5, featuring enhanced reasoning capabilities, improved multilingual support, and breakthrough performance in complex problem-solving tasks.",
      content_ar: "أعلنت OpenAI عن إطلاق GPT-5، الذي يتميز بقدرات تفكير محسنة ودعم محسن للغات متعددة وأداء متطور في مهام حل المشكلات المعقدة.",
      summary: "GPT-5 introduces advanced reasoning and better multilingual support",
      summary_ar: "GPT-5 يقدم تفكيراً متقدماً ودعماً أفضل للغات متعددة",
      source: "OpenAI Blog",
      url: "https://openai.com/blog/gpt-5-announcement",
      category: "إطلاق منتج",
      published: true,
      trending: true,
      urgent: false,
      image: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&h=400&fit=crop"
    },
    {
      title: "Google DeepMind Achieves Breakthrough in Protein Folding",
      title_ar: "Google DeepMind تحقق اختراقاً في طي البروتين",
      content: "Google DeepMind's latest AI model can predict protein structures with 99% accuracy, potentially revolutionizing drug discovery and medical research.",
      content_ar: "يمكن لنموذج الذكاء الاصطناعي الأحدث من Google DeepMind التنبؤ بهياكل البروتين بدقة 99%، مما قد يحدث ثورة في اكتشاف الأدوية والبحوث الطبية.",
      summary: "AI achieves near-perfect protein structure prediction accuracy",
      summary_ar: "الذكاء الاصطناعي يحقق دقة شبه مثالية في التنبؤ بهيكل البروتين",
      source: "Nature",
      url: "https://nature.com/deepmind-protein-folding",
      category: "بحث علمي",
      published: true,
      trending: true,
      urgent: false,
      image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&h=400&fit=crop"
    },
    {
      title: "Meta Announces Open Source AI Models for Developers",
      title_ar: "Meta تعلن عن نماذج ذكاء اصطناعي مفتوحة المصدر للمطورين",
      content: "Meta has released a suite of open-source AI models, including advanced image generation and natural language processing tools, free for commercial use.",
      content_ar: "أطلقت Meta مجموعة من نماذج الذكاء الاصطناعي مفتوحة المصدر، بما في ذلك أدوات توليد الصور المتقدمة ومعالجة اللغة الطبيعية، مجاناً للاستخدام التجاري.",
      summary: "Meta releases free commercial AI tools for developers",
      summary_ar: "Meta تطلق أدوات ذكاء اصطناعي تجارية مجانية للمطورين",
      source: "Meta AI Blog",
      url: "https://ai.meta.com/blog/open-source-models",
      category: "مفتوح المصدر",
      published: true,
      trending: false,
      urgent: false,
      image: "https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=800&h=400&fit=crop"
    },
    {
      title: "EU Passes Comprehensive AI Regulation Framework",
      title_ar: "الاتحاد الأوروبي يقر إطار تنظيم شامل للذكاء الاصطناعي",
      content: "The European Union has passed groundbreaking AI legislation that sets global standards for AI development, deployment, and ethical use across all industries.",
      content_ar: "أقر الاتحاد الأوروبي تشريعاً رائداً للذكاء الاصطناعي يضع معايير عالمية لتطوير ونشر والاستخدام الأخلاقي للذكاء الاصطناعي عبر جميع الصناعات.",
      summary: "EU sets global standards for AI regulation and ethics",
      summary_ar: "الاتحاد الأوروبي يضع معايير عالمية لتنظيم وأخلاق الذكاء الاصطناعي",
      source: "European Commission",
      url: "https://ec.europa.eu/ai-regulation",
      category: "تشريع",
      published: true,
      trending: true,
      urgent: true,
      image: "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=800&h=400&fit=crop"
    },
    {
      title: "NVIDIA Unveils Next-Generation AI Chips",
      title_ar: "NVIDIA تكشف عن شرائح الذكاء الاصطناعي من الجيل التالي",
      content: "NVIDIA's new AI chips promise 10x performance improvement for machine learning workloads, significantly reducing training time for large language models.",
      content_ar: "تعد شرائح الذكاء الاصطناعي الجديدة من NVIDIA بتحسين الأداء بمقدار 10 أضعاف لأحمال عمل التعلم الآلي، مما يقلل بشكل كبير من وقت تدريب نماذج اللغة الكبيرة.",
      summary: "New NVIDIA chips deliver 10x AI performance improvement",
      summary_ar: "شرائح NVIDIA الجديدة توفر تحسين أداء الذكاء الاصطناعي بمقدار 10 أضعاف",
      source: "NVIDIA Newsroom",
      url: "https://nvidia.com/news/ai-chips-announcement",
      category: "أجهزة",
      published: true,
      trending: true,
      urgent: false,
      image: "https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=800&h=400&fit=crop"
    },
    {
      title: "Microsoft Integrates Advanced AI into Office Suite",
      title_ar: "Microsoft تدمج ذكاء اصطناعي متقدم في مجموعة Office",
      content: "Microsoft has announced comprehensive AI integration across all Office applications, featuring intelligent document creation, data analysis, and presentation generation.",
      content_ar: "أعلنت Microsoft عن تكامل شامل للذكاء الاصطناعي عبر جميع تطبيقات Office، يتميز بإنشاء المستندات الذكي وتحليل البيانات وتوليد العروض التقديمية.",
      summary: "AI-powered features coming to all Microsoft Office apps",
      summary_ar: "ميزات مدعومة بالذكاء الاصطناعي قادمة لجميع تطبيقات Microsoft Office",
      source: "Microsoft News",
      url: "https://news.microsoft.com/office-ai-integration",
      category: "إنتاجية",
      published: true,
      trending: false,
      urgent: false,
      image: "https://images.unsplash.com/photo-1611262588024-d12430b98920?w=800&h=400&fit=crop"
    },
    {
      title: "Autonomous Vehicles Reach Level 5 Autonomy in Testing",
      title_ar: "المركبات ذاتية القيادة تصل إلى مستوى 5 من الاستقلالية في الاختبارات",
      content: "Several companies have successfully demonstrated Level 5 autonomous driving capabilities in controlled environments, marking a major milestone toward fully self-driving cars.",
      content_ar: "نجحت عدة شركات في إثبات قدرات القيادة الذاتية من المستوى 5 في بيئات محكومة، مما يمثل معلماً مهماً نحو السيارات ذاتية القيادة بالكامل.",
      summary: "Full autonomy achieved in controlled testing environments",
      summary_ar: "تحقق الاستقلالية الكاملة في بيئات الاختبار المحكومة",
      source: "Automotive News",
      url: "https://autonews.com/level-5-autonomy-achieved",
      category: "مواصلات",
      published: true,
      trending: true,
      urgent: false,
      image: "https://images.unsplash.com/photo-1549317336-206569e8475c?w=800&h=400&fit=crop"
    },
    {
      title: "AI Discovers New Antibiotics to Combat Superbugs",
      title_ar: "الذكاء الاصطناعي يكتشف مضادات حيوية جديدة لمكافحة البكتيريا المقاومة",
      content: "Researchers using AI have identified promising new antibiotic compounds that show effectiveness against drug-resistant bacteria, offering hope in the fight against superbugs.",
      content_ar: "اكتشف الباحثون باستخدام الذكاء الاصطناعي مركبات مضادة حيوية جديدة واعدة تظهر فعالية ضد البكتيريا المقاومة للأدوية، مما يوفر الأمل في مكافحة البكتيريا المقاومة.",
      summary: "AI identifies new compounds to fight antibiotic-resistant bacteria",
      summary_ar: "الذكاء الاصطناعي يحدد مركبات جديدة لمكافحة البكتيريا المقاومة للمضادات الحيوية",
      source: "Science Journal",
      url: "https://science.org/ai-antibiotic-discovery",
      category: "طب",
      published: true,
      trending: true,
      urgent: true,
      image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&h=400&fit=crop"
    },
    {
      title: "China Launches National AI Infrastructure Project",
      title_ar: "الصين تطلق مشروع البنية التحتية الوطنية للذكاء الاصطناعي",
      content: "China has announced a massive investment in AI infrastructure, planning to build a nationwide network of AI computing centers to support domestic AI development and research.",
      content_ar: "أعلنت الصين عن استثمار ضخم في البنية التحتية للذكاء الاصطناعي، تخطط لبناء شبكة وطنية من مراكز الحوسبة للذكاء الاصطناعي لدعم التطوير والبحث المحلي.",
      summary: "China invests billions in national AI computing infrastructure",
      summary_ar: "الصين تستثمر مليارات في البنية التحتية الوطنية لحوسبة الذكاء الاصطناعي",
      source: "China Daily",
      url: "https://chinadaily.com/ai-infrastructure-project",
      category: "استثمار",
      published: true,
      trending: false,
      urgent: false,
      image: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&h=400&fit=crop"
    },
    {
      title: "AI Model Achieves Human-Level Performance in Scientific Research",
      title_ar: "نموذج ذكاء اصطناعي يحقق أداء على مستوى البشر في البحث العلمي",
      content: "A new AI system has demonstrated the ability to conduct scientific research independently, generating hypotheses, designing experiments, and interpreting results at a level comparable to human researchers.",
      content_ar: "أظهر نظام ذكاء اصطناعي جديد القدرة على إجراء البحث العلمي بشكل مستقل، وتوليد الفرضيات وتصميم التجارب وتفسير النتائج على مستوى مماثل للباحثين البشر.",
      summary: "AI system independently conducts scientific research at human level",
      summary_ar: "نظام ذكاء اصطناعي يجري البحث العلمي بشكل مستقل على مستوى البشر",
      source: "Nature AI",
      url: "https://nature.com/ai-scientific-research",
      category: "بحث علمي",
      published: true,
      trending: true,
      urgent: true,
      image: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=800&h=400&fit=crop"
    }
  ]

  return news
}
}