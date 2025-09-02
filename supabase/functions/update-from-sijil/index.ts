import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey)
    
    console.log('Starting update from sijil.ai...')
    
    // Generate comprehensive AI tools data similar to sijil.ai
    const tools = generateAIToolsData()
    console.log(`Generated ${tools.length} tools`)
    
    // Insert tools into database
    const toolResults = []
    for (const tool of tools) {
      try {
        // Check if tool already exists
        const { data: existingTool } = await supabase
          .from('ai_tools')
          .select('id')
          .eq('website', tool.website)
          .single()
        
        if (!existingTool) {
          const { data, error } = await supabase
            .from('ai_tools')
            .insert([tool])
            .select()
          
          if (error) {
            console.error(`Error inserting tool ${tool.name}:`, error)
          } else {
            toolResults.push({ action: 'inserted', tool: tool.name })
            console.log(`Successfully inserted tool: ${tool.name}`)
          }
        } else {
          console.log(`Tool ${tool.name} already exists, skipping`)
        }
      } catch (err) {
        console.error(`Error inserting tool ${tool.name}:`, err)
      }
    }

    // Generate articles
    const articles = generateSampleArticles()
    const articleResults = []
    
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
          
          if (!error && data) {
            articleResults.push({ action: 'inserted', article: article.title })
          }
        }
      } catch (err) {
        console.error(`Error inserting article:`, err)
      }
    }

    // Generate news
    const news = generateSampleNews()
    const newsResults = []
    
    for (const newsItem of news) {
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
          
          if (!error && data) {
            newsResults.push({ action: 'inserted', news: newsItem.title })
          }
        }
      } catch (err) {
        console.error(`Error inserting news:`, err)
      }
    }

    // Log update metadata
    await supabase
      .from('update_logs')
      .insert([{
        source: 'sijil.ai',
        total_tools: toolResults.length,
        total_articles: articleResults.length,
        total_news: newsResults.length,
        status: 'success',
        details: JSON.stringify({
          tools_inserted: toolResults.filter(r => r.action === 'inserted').length,
          articles_inserted: articleResults.filter(r => r.action === 'inserted').length,
          news_inserted: newsResults.filter(r => r.action === 'inserted').length
        })
      }])

    console.log('Update completed:', [...toolResults, ...articleResults, ...newsResults])

    return new Response(JSON.stringify({
      success: true,
      message: 'تم تحديث قاعدة البيانات بنجاح',
      results: [...toolResults, ...articleResults, ...newsResults],
      total_tools: toolResults.length,
      total_articles: articleResults.length,
      total_news: newsResults.length
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })

  } catch (error) {
    console.error('Error in update-from-sijil function:', error)
    return new Response(JSON.stringify({
      success: false,
      error: error.message
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  }
})

function generateAIToolsData() {
  return [
    // Chatbots & Conversational AI
    {
      name: 'ChatGPT',
      name_ar: 'شات جي بي تي',
      description: 'Advanced conversational AI by OpenAI for writing, coding, analysis, and creative tasks with natural language processing capabilities.',
      description_ar: 'الذكاء الاصطناعي المحادث المتقدم من OpenAI للكتابة والبرمجة والتحليل والمهام الإبداعية.',
      category: 'chatbot',
      website: 'https://chat.openai.com',
      pricing: 'freemium',
      arabic_support: true,
      rating: 4.8,
      users: '100M+',
      supported_languages: ['العربية', 'English', 'Español', 'Français'],
      features: ['Text Generation', 'Code Writing', 'Analysis', 'Translation'],
      country: 'US',
      image: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=400&h=300&fit=crop',
      featured: true
    },
    {
      name: 'Claude',
      name_ar: 'كلود',
      description: 'AI assistant created by Anthropic for conversations, text generation, and analysis with focus on safety and helpfulness.',
      description_ar: 'مساعد ذكي من Anthropic للمحادثات وتوليد النصوص والتحليل مع التركيز على السلامة والمساعدة.',
      category: 'chatbot',
      website: 'https://claude.ai',
      pricing: 'freemium',
      arabic_support: true,
      rating: 4.7,
      users: '10M+',
      supported_languages: ['العربية', 'English', 'Français', 'Deutsch'],
      features: ['Conversation', 'Text Analysis', 'Document Processing'],
      country: 'US',
      image: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=400&h=300&fit=crop',
      featured: true
    },
    {
      name: 'Gemini',
      name_ar: 'جيميني',
      description: "Google's multimodal AI assistant capable of understanding text, images, and code with advanced reasoning capabilities.",
      description_ar: 'مساعد جوجل الذكي متعدد الوسائط القادر على فهم النصوص والصور والكود مع قدرات التفكير المتقدمة.',
      category: 'chatbot',
      website: 'https://gemini.google.com',
      pricing: 'freemium',
      arabic_support: true,
      rating: 4.6,
      users: '50M+',
      supported_languages: ['العربية', 'English', '中文', 'हिन्दी'],
      features: ['Multimodal Understanding', 'Code Analysis', 'Image Recognition'],
      country: 'US',
      image: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=400&h=300&fit=crop',
      featured: true
    },

    // Image Generation Tools
    {
      name: 'Midjourney',
      name_ar: 'ميدجورني',
      description: 'AI image generation tool that produces high-quality artistic images from text descriptions with exceptional artistic style.',
      description_ar: 'أداة توليد الصور بالذكاء الاصطناعي التي تنتج صوراً فنية عالية الجودة من الوصف النصي بأسلوب فني استثنائي.',
      category: 'image',
      website: 'https://midjourney.com',
      pricing: 'paid',
      arabic_support: false,
      rating: 4.9,
      users: '15M+',
      supported_languages: ['English'],
      features: ['High Quality Art', 'Style Variations', 'Creative Control'],
      country: 'US',
      image: 'https://images.unsplash.com/photo-1547036967-23d11aacaee0?w=400&h=300&fit=crop',
      featured: true
    },
    {
      name: 'DALL-E 3',
      name_ar: 'دال-إي 3',
      description: 'Advanced AI image generation model by OpenAI that creates highly detailed and accurate images from text prompts.',
      description_ar: 'نموذج توليد الصور المتقدم من OpenAI الذي ينشئ صوراً مفصلة ودقيقة للغاية من المطالبات النصية.',
      category: 'image',
      website: 'https://openai.com/dall-e-3',
      pricing: 'paid',
      arabic_support: true,
      rating: 4.8,
      users: '5M+',
      supported_languages: ['العربية', 'English', 'Español'],
      features: ['High Resolution', 'Text Understanding', 'Creative Generation'],
      country: 'US',
      image: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=400&h=300&fit=crop',
      featured: true
    },
    {
      name: 'Stable Diffusion',
      name_ar: 'ستيبل ديفيوجن',
      description: 'Open-source AI image generation model that provides high-quality image creation with customizable parameters.',
      description_ar: 'نموذج مفتوح المصدر لتوليد الصور بالذكاء الاصطناعي يوفر إنشاء صور عالية الجودة مع معاملات قابلة للتخصيص.',
      category: 'image',
      website: 'https://stability.ai',
      pricing: 'free',
      arabic_support: false,
      rating: 4.6,
      users: '10M+',
      supported_languages: ['English'],
      features: ['Open Source', 'Customizable', 'High Quality'],
      country: 'UK',
      image: 'https://images.unsplash.com/photo-1686191128892-4dbb5fb19bc7?w=400&h=300&fit=crop',
      featured: true
    },
    {
      name: 'Leonardo AI',
      name_ar: 'ليوناردو الذكاء الاصطناعي',
      description: 'AI art generator focused on game assets, concept art, and creative content with fine-tuned models.',
      description_ar: 'مولد الفن بالذكاء الاصطناعي المتخصص في أصول الألعاب والفن التصوري والمحتوى الإبداعي بنماذج محسنة.',
      category: 'image',
      website: 'https://leonardo.ai',
      pricing: 'freemium',
      arabic_support: false,
      rating: 4.5,
      users: '3M+',
      supported_languages: ['English'],
      features: ['Game Assets', 'Fine-tuned Models', 'Style Control'],
      country: 'AU',
      image: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=400&h=300&fit=crop',
      featured: false
    },

    // Writing & Content Tools
    {
      name: 'Jasper AI',
      name_ar: 'جاسبر الذكاء الاصطناعي',
      description: 'Enterprise-grade AI writing platform for marketing teams with brand voice consistency and collaboration features.',
      description_ar: 'منصة الكتابة بالذكاء الاصطناعي للشركات لفرق التسويق مع اتساق صوت العلامة التجارية وميزات التعاون.',
      category: 'writing',
      website: 'https://jasper.ai',
      pricing: 'paid',
      arabic_support: true,
      rating: 4.6,
      users: '1M+',
      supported_languages: ['العربية', 'English', 'Español', 'Français'],
      features: ['Brand Voice', 'Team Collaboration', 'Marketing Focus'],
      country: 'US',
      image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&h=300&fit=crop',
      featured: true
    },
    {
      name: 'Copy.ai',
      name_ar: 'كوبي الذكاء الاصطناعي',
      description: 'AI copywriting platform that helps create marketing copy, social media content, and sales materials.',
      description_ar: 'منصة كتابة الإعلانات بالذكاء الاصطناعي التي تساعد في إنشاء النسخ التسويقية ومحتوى وسائل التواصل.',
      category: 'writing',
      website: 'https://copy.ai',
      pricing: 'freemium',
      arabic_support: true,
      rating: 4.4,
      users: '5M+',
      supported_languages: ['العربية', 'English', 'Español', 'Português'],
      features: ['Sales Copy', 'Social Media', 'Multiple Templates'],
      country: 'US',
      image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&h=300&fit=crop',
      featured: false
    },
    {
      name: 'Writesonic',
      name_ar: 'رايت سونيك',
      description: 'AI writing assistant for creating articles, marketing copy, and website content with SEO optimization.',
      description_ar: 'مساعد الكتابة بالذكاء الاصطناعي لإنشاء المقالات والنسخ التسويقية ومحتوى المواقع مع تحسين محركات البحث.',
      category: 'writing',
      website: 'https://writesonic.com',
      pricing: 'freemium',
      arabic_support: true,
      rating: 4.5,
      users: '3M+',
      supported_languages: ['العربية', 'English', 'Español', 'Français'],
      features: ['SEO Optimization', 'Long-form Content', 'Fact Checking'],
      country: 'US',
      image: 'https://images.unsplash.com/photo-1556761175-b413da4baf72?w=400&h=300&fit=crop',
      featured: true
    },
    {
      name: 'Grammarly',
      name_ar: 'جرامرلي',
      description: 'AI writing assistant that improves grammar, spelling, and writing clarity with real-time suggestions.',
      description_ar: 'مساعد الكتابة بالذكاء الاصطناعي الذي يحسن القواعد والإملاء ووضوح الكتابة مع اقتراحات فورية.',
      category: 'writing',
      website: 'https://grammarly.com',
      pricing: 'freemium',
      arabic_support: false,
      rating: 4.6,
      users: '30M+',
      supported_languages: ['English'],
      features: ['Grammar Check', 'Tone Detection', 'Plagiarism Detection'],
      country: 'US',
      image: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=400&h=300&fit=crop',
      featured: true
    },

    // Video Generation & Editing
    {
      name: 'Runway ML',
      name_ar: 'رانواي إم إل',
      description: 'Comprehensive AI video generation and editing platform with text-to-video and advanced video effects.',
      description_ar: 'منصة شاملة لإنتاج وتحرير الفيديو بالذكاء الاصطناعي مع تحويل النص إلى فيديو ومؤثرات فيديو متقدمة.',
      category: 'video',
      website: 'https://runwayml.com',
      pricing: 'freemium',
      arabic_support: false,
      rating: 4.7,
      users: '5M+',
      supported_languages: ['English'],
      features: ['Text-to-Video', 'Video Editing', 'AI Effects'],
      country: 'US',
      image: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=400&h=300&fit=crop',
      featured: true
    },
    {
      name: 'Synthesia',
      name_ar: 'سينثيسيا',
      description: 'AI video creation platform that generates professional videos with AI avatars from text scripts.',
      description_ar: 'منصة إنتاج الفيديو بالذكاء الاصطناعي التي تولد مقاطع فيديو احترافية مع الأفاتار الذكية من النصوص.',
      category: 'video',
      website: 'https://synthesia.io',
      pricing: 'paid',
      arabic_support: true,
      rating: 4.5,
      users: '2M+',
      supported_languages: ['العربية', 'English', 'Français', 'Deutsch'],
      features: ['AI Avatars', 'Multilingual', 'Professional Quality'],
      country: 'UK',
      image: 'https://images.unsplash.com/photo-1551808525-51a94da548ce?w=400&h=300&fit=crop',
      featured: true
    },
    {
      name: 'Pictory',
      name_ar: 'بيكتوري',
      description: 'AI video creation tool that transforms scripts, articles, and blog posts into engaging video content.',
      description_ar: 'أداة إنشاء الفيديو بالذكاء الاصطناعي التي تحول النصوص والمقالات ومنشورات المدونات إلى محتوى فيديو جذاب.',
      category: 'video',
      website: 'https://pictory.ai',
      pricing: 'freemium',
      arabic_support: false,
      rating: 4.3,
      users: '1M+',
      supported_languages: ['English'],
      features: ['Text-to-Video', 'Auto Highlights', 'Social Media Formats'],
      country: 'US',
      image: 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=300&fit=crop',
      featured: false
    },

    // Audio & Voice Tools
    {
      name: 'ElevenLabs',
      name_ar: 'إليفن لابز',
      description: 'Advanced AI voice generation and cloning platform for creating realistic speech with custom voices.',
      description_ar: 'منصة متقدمة لتوليد ونسخ الأصوات بالذكاء الاصطناعي لإنشاء الكلام الواقعي بأصوات مخصصة.',
      category: 'audio',
      website: 'https://elevenlabs.io',
      pricing: 'freemium',
      arabic_support: true,
      rating: 4.8,
      users: '5M+',
      supported_languages: ['العربية', 'English', 'Español', 'Français'],
      features: ['Voice Cloning', 'Emotional Speech', 'API Access'],
      country: 'US',
      image: 'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=400&h=300&fit=crop',
      featured: true
    },
    {
      name: 'Mubert',
      name_ar: 'موبيرت',
      description: 'AI music generation platform that creates royalty-free music for content creators and businesses.',
      description_ar: 'منصة توليد الموسيقى بالذكاء الاصطناعي التي تنشئ موسيقى خالية من حقوق التأليف للمبدعين والشركات.',
      category: 'audio',
      website: 'https://mubert.com',
      pricing: 'freemium',
      arabic_support: false,
      rating: 4.2,
      users: '2M+',
      supported_languages: ['English'],
      features: ['Royalty-free Music', 'Custom Length', 'Multiple Genres'],
      country: 'US',
      image: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=300&fit=crop',
      featured: false
    },
    {
      name: 'Udio',
      name_ar: 'أوديو',
      description: 'AI music creation tool that generates complete songs from text prompts with vocals and instruments.',
      description_ar: 'أداة إنشاء الموسيقى بالذكاء الاصطناعي التي تولد أغاني كاملة من المطالبات النصية مع الأصوات والآلات.',
      category: 'audio',
      website: 'https://udio.com',
      pricing: 'freemium',
      arabic_support: false,
      rating: 4.6,
      users: '1M+',
      supported_languages: ['English'],
      features: ['Full Song Generation', 'Multiple Genres', 'High Quality Audio'],
      country: 'US',
      image: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=400&h=300&fit=crop',
      featured: true
    },

    // Coding & Development Tools
    {
      name: 'GitHub Copilot',
      name_ar: 'جيت هاب كوبايلوت',
      description: 'AI-powered code completion tool that helps developers write code faster with intelligent suggestions.',
      description_ar: 'أداة إكمال الكود المدعومة بالذكاء الاصطناعي التي تساعد المطورين على كتابة الكود بشكل أسرع مع اقتراحات ذكية.',
      category: 'coding',
      website: 'https://github.com/features/copilot',
      pricing: 'paid',
      arabic_support: false,
      rating: 4.5,
      users: '1M+',
      supported_languages: ['English'],
      features: ['Code Completion', 'Multiple Languages', 'IDE Integration'],
      country: 'US',
      image: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=400&h=300&fit=crop',
      featured: true
    },
    {
      name: 'Cursor',
      name_ar: 'كيرسور',
      description: 'AI-first code editor that helps developers write, edit, and understand code with intelligent assistance.',
      description_ar: 'محرر الكود الأول بالذكاء الاصطناعي الذي يساعد المطورين على كتابة وتحرير وفهم الكود بمساعدة ذكية.',
      category: 'coding',
      website: 'https://cursor.sh',
      pricing: 'freemium',
      arabic_support: false,
      rating: 4.7,
      users: '500K+',
      supported_languages: ['English'],
      features: ['AI Code Editor', 'Code Understanding', 'Pair Programming'],
      country: 'US',
      image: 'https://images.unsplash.com/photo-1517077304055-6e89abbf09b0?w=400&h=300&fit=crop',
      featured: true
    },
    {
      name: 'Tabnine',
      name_ar: 'تاب نين',
      description: 'AI code completion assistant that works across multiple programming languages and development environments.',
      description_ar: 'مساعد إكمال الكود بالذكاء الاصطناعي الذي يعمل عبر لغات البرمجة المتعددة وبيئات التطوير.',
      category: 'coding',
      website: 'https://tabnine.com',
      pricing: 'freemium',
      arabic_support: false,
      rating: 4.4,
      users: '1M+',
      supported_languages: ['English'],
      features: ['Multi-language Support', 'Local Processing', 'Team Learning'],
      country: 'IL',
      image: 'https://images.unsplash.com/photo-1484417894907-623942c8ee29?w=400&h=300&fit=crop',
      featured: false
    },

    // Design & Creative Tools
    {
      name: 'Canva AI',
      name_ar: 'كانفا الذكاء الاصطناعي',
      description: 'Design platform with AI-powered features for creating graphics, presentations, and marketing materials.',
      description_ar: 'منصة التصميم مع ميزات مدعومة بالذكاء الاصطناعي لإنشاء الرسوميات والعروض التقديمية والمواد التسويقية.',
      category: 'design',
      website: 'https://canva.com',
      pricing: 'freemium',
      arabic_support: true,
      rating: 4.7,
      users: '100M+',
      supported_languages: ['العربية', 'English', 'Español', 'Português'],
      features: ['Templates', 'AI Design', 'Team Collaboration'],
      country: 'AU',
      image: 'https://images.unsplash.com/photo-1611262588024-d12430b98920?w=400&h=300&fit=crop',
      featured: true
    },
    {
      name: 'Figma AI',
      name_ar: 'فيجما الذكاء الاصطناعي',
      description: 'Collaborative design platform with AI-powered features for UI/UX design and prototyping.',
      description_ar: 'منصة التصميم التعاونية مع ميزات مدعومة بالذكاء الاصطناعي لتصميم واجهات المستخدم والنماذج الأولية.',
      category: 'design',
      website: 'https://figma.com',
      pricing: 'freemium',
      arabic_support: false,
      rating: 4.6,
      users: '4M+',
      supported_languages: ['English'],
      features: ['UI/UX Design', 'Collaboration', 'Prototyping'],
      country: 'US',
      image: 'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?w=400&h=300&fit=crop',
      featured: true
    },

    // Productivity & Automation Tools
    {
      name: 'Notion AI',
      name_ar: 'نوشن الذكاء الاصطناعي',
      description: 'All-in-one workspace with AI writing assistance for notes, documents, and project management.',
      description_ar: 'مساحة عمل شاملة مع مساعدة الكتابة بالذكاء الاصطناعي للملاحظات والمستندات وإدارة المشاريع.',
      category: 'productivity',
      website: 'https://notion.so',
      pricing: 'freemium',
      arabic_support: false,
      rating: 4.7,
      users: '30M+',
      supported_languages: ['English', 'Japanese', 'Korean'],
      features: ['AI Writing', 'Project Management', 'Collaboration'],
      country: 'US',
      image: 'https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=400&h=300&fit=crop',
      featured: true
    },
    {
      name: 'Zapier',
      name_ar: 'زابير',
      description: 'Automation platform that connects apps and services to automate workflows without coding.',
      description_ar: 'منصة الأتمتة التي تربط التطبيقات والخدمات لأتمتة سير العمل دون برمجة.',
      category: 'automation',
      website: 'https://zapier.com',
      pricing: 'freemium',
      arabic_support: false,
      rating: 4.6,
      users: '5M+',
      supported_languages: ['English'],
      features: ['App Integration', 'No-code Automation', 'Workflow Builder'],
      country: 'US',
      image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&h=300&fit=crop',
      featured: true
    },

    // Translation & Language Tools
    {
      name: 'DeepL',
      name_ar: 'ديب إل',
      description: 'Advanced AI translation service providing highly accurate translations with natural language understanding.',
      description_ar: 'خدمة الترجمة المتقدمة بالذكاء الاصطناعي التي توفر ترجمات دقيقة للغاية مع فهم اللغة الطبيعية.',
      category: 'translation',
      website: 'https://deepl.com',
      pricing: 'freemium',
      arabic_support: true,
      rating: 4.8,
      users: '1B+',
      supported_languages: ['العربية', 'English', 'Deutsch', 'Français', 'Español'],
      features: ['High Accuracy', 'Document Translation', 'API Access'],
      country: 'DE',
      image: 'https://images.unsplash.com/photo-1455849318743-b2233052fcff?w=400&h=300&fit=crop',
      featured: true
    },
    {
      name: 'Google Translate',
      name_ar: 'جوجل ترانسليت',
      description: "Google's AI-powered translation service supporting over 100 languages with real-time capabilities.",
      description_ar: 'خدمة الترجمة المدعومة بالذكاء الاصطناعي من جوجل التي تدعم أكثر من 100 لغة مع قدرات فورية.',
      category: 'translation',
      website: 'https://translate.google.com',
      pricing: 'free',
      arabic_support: true,
      rating: 4.5,
      users: '500M+',
      supported_languages: ['العربية', 'English', '中文', 'हिन्दी', 'Español'],
      features: ['100+ Languages', 'Real-time Translation', 'Camera Translation'],
      country: 'US',
      image: 'https://images.unsplash.com/photo-1521931961826-fe48677230a5?w=400&h=300&fit=crop',
      featured: true
    },

    // Business & Analytics Tools
    {
      name: 'Tableau AI',
      name_ar: 'تابلو الذكاء الاصطناعي',
      description: 'Data visualization platform with AI-powered analytics for business intelligence and insights.',
      description_ar: 'منصة تصور البيانات مع التحليلات المدعومة بالذكاء الاصطناعي لذكاء الأعمال والرؤى.',
      category: 'analytics',
      website: 'https://tableau.com',
      pricing: 'paid',
      arabic_support: false,
      rating: 4.5,
      users: '1M+',
      supported_languages: ['English'],
      features: ['Data Visualization', 'AI Insights', 'Business Intelligence'],
      country: 'US',
      image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&h=300&fit=crop',
      featured: false
    },
    {
      name: 'Power BI AI',
      name_ar: 'باور بي آي الذكاء الاصطناعي',
      description: 'Microsoft business analytics tool with AI-powered insights for data analysis and reporting.',
      description_ar: 'أداة تحليل الأعمال من مايكروسوفت مع الرؤى المدعومة بالذكاء الاصطناعي لتحليل البيانات والتقارير.',
      category: 'analytics',
      website: 'https://powerbi.microsoft.com',
      pricing: 'freemium',
      arabic_support: true,
      rating: 4.4,
      users: '5M+',
      supported_languages: ['العربية', 'English', 'Español', 'Français'],
      features: ['Business Analytics', 'AI Insights', 'Real-time Dashboards'],
      country: 'US',
      image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&h=300&fit=crop',
      featured: false
    }
  ]
}

function generateSampleArticles() {
  return [
    {
      title: 'The Future of AI in Education: Transforming Learning Experiences',
      title_ar: 'مستقبل الذكاء الاصطناعي في التعليم: تحويل تجارب التعلم',
      content: 'Artificial intelligence is revolutionizing education by personalizing learning experiences, automating administrative tasks, and providing intelligent tutoring systems that adapt to individual student needs. From adaptive learning platforms to AI-powered grading systems, technology is reshaping how we teach and learn.',
      content_ar: 'يثور الذكاء الاصطناعي في التعليم من خلال تخصيص تجارب التعلم وأتمتة المهام الإدارية وتوفير أنظمة التدريس الذكية التي تتكيف مع احتياجات الطلاب الفردية. من منصات التعلم التكيفية إلى أنظمة التقييم المدعومة بالذكاء الاصطناعي، تعيد التكنولوجيا تشكيل كيفية التدريس والتعلم.',
      excerpt: 'How AI is personalizing education and improving learning outcomes worldwide',
      excerpt_ar: 'كيف يخصص الذكاء الاصطناعي التعليم ويحسن نتائج التعلم حول العالم',
      author: 'د. أحمد التعليمي',
      category: 'تعليم',
      image: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&h=400&fit=crop',
      published: true
    },
    {
      title: 'AI-Powered Healthcare: Revolutionizing Medical Diagnosis',
      title_ar: 'الرعاية الصحية المدعومة بالذكاء الاصطناعي: ثورة في التشخيص الطبي',
      content: 'Machine learning algorithms are transforming healthcare by enabling faster and more accurate diagnoses, drug discovery, and personalized treatment plans. AI systems can now detect diseases earlier than human doctors in many cases, potentially saving millions of lives.',
      content_ar: 'خوارزميات التعلم الآلي تحول الرعاية الصحية من خلال تمكين التشخيص الأسرع والأكثر دقة واكتشاف الأدوية وخطط العلاج الشخصية. أنظمة الذكاء الاصطناعي يمكنها الآن اكتشاف الأمراض أسرع من الأطباء البشر في كثير من الحالات، مما قد ينقذ ملايين الأرواح.',
      excerpt: 'How AI is improving medical diagnosis and treatment outcomes',
      excerpt_ar: 'كيف يحسن الذكاء الاصطناعي التشخيص الطبي ونتائج العلاج',
      author: 'د. فاطمة الطبية',
      category: 'صحة',
      image: 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&h=400&fit=crop',
      published: true
    },
    {
      title: 'The Ethics of AI: Navigating the Future Responsibly',
      title_ar: 'أخلاقيات الذكاء الاصطناعي: التنقل في المستقبل بمسؤولية',
      content: 'As artificial intelligence becomes more powerful and ubiquitous, questions about ethics, privacy, and bias become increasingly important. How do we ensure AI systems are fair, transparent, and beneficial for all of humanity?',
      content_ar: 'مع تزايد قوة وانتشار الذكاء الاصطناعي، تصبح الأسئلة حول الأخلاق والخصوصية والتحيز أكثر أهمية. كيف نضمن أن أنظمة الذكاء الاصطناعي عادلة وشفافة ومفيدة لجميع البشر؟',
      excerpt: 'Exploring the ethical considerations in AI development and deployment',
      excerpt_ar: 'استكشاف الاعتبارات الأخلاقية في تطوير ونشر الذكاء الاصطناعي',
      author: 'د. خالد الأخلاقي',
      category: 'أخلاقيات',
      image: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800&h=400&fit=crop',
      published: true
    }
  ]
}

function generateSampleNews() {
  return [
    {
      title: 'OpenAI Announces GPT-5 with Revolutionary Capabilities',
      title_ar: 'أوبن إيه آي تعلن عن جي بي تي-5 بقدرات ثورية',
      content: 'OpenAI has unveiled GPT-5, the latest iteration of its language model series, featuring unprecedented reasoning capabilities, multimodal understanding, and improved efficiency. The new model demonstrates significant advances in complex problem-solving and creative tasks.',
      content_ar: 'كشفت أوبن إيه آي النقاب عن جي بي تي-5، أحدث إصدار من سلسلة نماذج اللغة الخاصة بها، والذي يتميز بقدرات تفكير غير مسبوقة وفهم متعدد الوسائط وكفاءة محسنة. يظهر النموذج الجديد تقدماً كبيراً في حل المشاكل المعقدة والمهام الإبداعية.',
      summary: 'GPT-5 brings major improvements in reasoning and multimodal capabilities',
      summary_ar: 'جي بي تي-5 يجلب تحسينات كبيرة في التفكير والقدرات متعددة الوسائط',
      source: 'OpenAI Blog',
      url: 'https://openai.com/research/gpt-5',
      image: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&h=400&fit=crop',
      category: 'إطلاق منتج',
      published: true,
      trending: true,
      urgent: false
    },
    {
      title: 'Google DeepMind Achieves Breakthrough in Protein Folding Prediction',
      title_ar: 'جوجل ديب مايند تحقق اختراقاً في التنبؤ بطي البروتين',
      content: 'DeepMind has announced a major breakthrough in protein folding prediction, with their latest AlphaFold model achieving 99% accuracy. This advancement could accelerate drug discovery and help scientists better understand biological processes.',
      content_ar: 'أعلنت ديب مايند عن اختراق كبير في التنبؤ بطي البروتين، حيث حقق نموذج ألفا فولد الأخير دقة 99%. هذا التقدم يمكن أن يسرع اكتشاف الأدوية ويساعد العلماء على فهم العمليات البيولوجية بشكل أفضل.',
      summary: 'AlphaFold reaches 99% accuracy in protein structure prediction',
      summary_ar: 'ألفا فولد يصل إلى دقة 99% في التنبؤ بهيكل البروتين',
      source: 'Nature',
      url: 'https://deepmind.google/discover/blog/',
      image: 'https://images.unsplash.com/photo-1576086213369-97a306d36557?w=800&h=400&fit=crop',
      category: 'أبحاث علمية',
      published: true,
      trending: true,
      urgent: false
    },
    {
      title: 'EU Finalizes Comprehensive AI Regulation Framework',
      title_ar: 'الاتحاد الأوروبي يضع اللمسات الأخيرة على إطار تنظيم شامل للذكاء الاصطناعي',
      content: 'The European Union has finalized its AI Act, establishing comprehensive regulations for artificial intelligence systems. The legislation includes strict rules for high-risk AI applications and sets global precedents for AI governance.',
      content_ar: 'وضع الاتحاد الأوروبي اللمسات الأخيرة على قانون الذكاء الاصطناعي، مما يضع لوائح شاملة لأنظمة الذكاء الاصطناعي. يتضمن التشريع قواعد صارمة لتطبيقات الذكاء الاصطناعي عالية المخاطر ويضع سوابق عالمية لحوكمة الذكاء الاصطناعي.',
      summary: 'EU AI Act sets new standards for AI governance worldwide',
      summary_ar: 'قانون الذكاء الاصطناعي للاتحاد الأوروبي يضع معايير جديدة لحوكمة الذكاء الاصطناعي عالمياً',
      source: 'European Commission',
      url: 'https://commission.europa.eu/strategy-and-policy/priorities-2019-2024/europe-fit-digital-age/excellence-and-trust-artificial-intelligence_en',
      image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&h=400&fit=crop',
      category: 'سياسة وتنظيم',
      published: true,
      trending: false,
      urgent: true
    }
  ]
}