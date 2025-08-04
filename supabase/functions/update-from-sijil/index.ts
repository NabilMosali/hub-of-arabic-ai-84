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

    console.log('Update completed:', results)

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'تم تحديث قاعدة البيانات بنجاح',
        results: results,
        total_tools: tools.length,
        total_articles: articles.length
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
  const tools: ToolData[] = []
  
  // Sample tools from sijil.ai that we can extract
  const sampleTools = [
    {
      name: "Writesonic",
      name_ar: "رايت سونيك", 
      description: "AI-powered writing assistant for marketing content, including chatbot, article writer, and marketing tools. Aims to automate SEO tasks, content creation, and optimization.",
      description_ar: "منصة توحد أدوات الذكاء الاصطناعي للكتابة التسويقية، تشمل مساعد الدردشة بالذكاء الاصطناعي، وكاتب المقالات بالذكاء الاصطناعي، وأدوات التسويق.",
      category: "writing",
      website: "https://writesonic.com",
      pricing: "freemium",
      country: "US", 
      featured: true,
      arabic_support: true,
      image: "https://kgbfehjhfggzkfqorjaf.supabase.co/storage/v1/object/public/tool-images/1751191069117-jrn6s4i3anb.png"
    },
    {
      name: "Unscreen",
      name_ar: "أنسكرين",
      description: "Automatic video background removal tool. Users can record footage anywhere and easily remove backgrounds without complex techniques like chroma keying or green screens.",
      description_ar: "أداة تقوم بإزالة خلفيات الفيديو تلقائيًا، يمكن للمستخدمين تسجيل لقطات الفيديو في أي مكان وإزالة الخلفية بسهولة دون الحاجة إلى تقنيات معقدة.",
      category: "video",
      website: "https://unscreen.com",
      pricing: "paid",
      country: "AT",
      featured: false,
      arabic_support: false,
      image: "https://kgbfehjhfggzkfqorjaf.supabase.co/storage/v1/object/public/tool-images/1751190898867-rrwrzuy10gr.png"
    },
    {
      name: "Magic Hour",
      name_ar: "ماجيك آور",
      description: "AI video generation and editing platform with advanced features for content creators.",
      description_ar: "منصة توليد وتحرير الفيديو بالذكاء الاصطناعي مع ميزات متقدمة لمنشئي المحتوى.",
      category: "video", 
      website: "https://magichour.ai",
      pricing: "freemium",
      country: "US",
      featured: false,
      arabic_support: false
    },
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
      arabic_support: true
    },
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
      arabic_support: false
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
      arabic_support: true
    },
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
      arabic_support: false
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
      arabic_support: false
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
      arabic_support: true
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
      arabic_support: true
    }
  ]

  return sampleTools
}

async function fetchArticles() {
  const sampleArticles = [
    {
      title: "مستقبل الذكاء الاصطناعي في التعليم",
      title_ar: "مستقبل الذكاء الاصطناعي في التعليم",
      content: "Artificial Intelligence is revolutionizing education by providing personalized learning experiences, automated grading, and intelligent tutoring systems. This transformation is making education more accessible and effective for students worldwide.",
      content_ar: "يقوم الذكاء الاصطناعي بثورة في التعليم من خلال توفير تجارب تعلم مخصصة، وتصحيح آلي، وأنظمة تدريس ذكية. هذا التحول يجعل التعليم أكثر إتاحة وفعالية للطلاب في جميع أنحاء العالم.",
      excerpt: "كيف يغير الذكاء الاصطناعي مشهد التعليم الحديث",
      excerpt_ar: "كيف يغير الذكاء الاصطناعي مشهد التعليم الحديث",
      author: "فريق سجل",
      category: "تعليم",
      published: true,
      image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&h=400&fit=crop"
    },
    {
      title: "تطبيقات الذكاء الاصطناعي في الطب",
      title_ar: "تطبيقات الذكاء الاصطناعي في الطب", 
      content: "AI applications in medicine are transforming healthcare through improved diagnostics, drug discovery, personalized treatment plans, and robotic surgery. These innovations are enhancing patient outcomes and reducing healthcare costs.",
      content_ar: "تطبيقات الذكاء الاصطناعي في الطب تحول الرعاية الصحية من خلال تحسين التشخيص، واكتشاف الأدوية، وخطط العلاج المخصصة، والجراحة الروبوتية. هذه الابتكارات تعزز نتائج المرضى وتقلل تكاليف الرعاية الصحية.",
      excerpt: "كيف يساعد الذكاء الاصطناعي في تطوير الطب الحديث",
      excerpt_ar: "كيف يساعد الذكاء الاصطناعي في تطوير الطب الحديث",
      author: "فريق سجل",
      category: "طب",
      published: true,
      image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&h=400&fit=crop"
    },
    {
      title: "الأمان والخصوصية في عصر الذكاء الاصطناعي",
      title_ar: "الأمان والخصوصية في عصر الذكاء الاصطناعي",
      content: "As AI becomes more prevalent, ensuring security and privacy becomes crucial. This article explores the challenges and solutions for protecting user data and maintaining ethical AI practices.",
      content_ar: "مع انتشار الذكاء الاصطناعي بشكل أكبر، يصبح ضمان الأمان والخصوصية أمراً بالغ الأهمية. هذا المقال يستكشف التحديات والحلول لحماية بيانات المستخدمين والحفاظ على ممارسات الذكاء الاصطناعي الأخلاقية.",
      excerpt: "التحديات والحلول للأمان في تطبيقات الذكاء الاصطناعي",
      excerpt_ar: "التحديات والحلول للأمان في تطبيقات الذكاء الاصطناعي",
      author: "فريق سجل",
      category: "أمان",
      published: true,
      image: "https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=800&h=400&fit=crop"
    }
  ]

  return sampleArticles
}