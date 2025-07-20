import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // إدخال أدوات الذكاء الاصطناعي من بيانات sijil.ai الحقيقية
    const aiTools = [
      {
        name: 'Writesonic',
        name_ar: 'رايتسونيك',
        description: 'AI-powered writing platform that unifies AI tools for marketing copy, including AI chatbot (Chatsonic), AI article writer, and marketing tools.',
        description_ar: 'منصة توحد أدوات الذكاء الاصطناعي للكتابة التسويقية، تشمل مساعد الدردشة بالذكاء الاصطناعي (Chatsonic)، وكاتب المقالات بالذكاء الاصطناعي، وأدوات التسويق.',
        category: 'writing',
        website: 'https://writesonic.com',
        pricing: 'freemium',
        arabic_support: true,
        rating: 4.5,
        users: '5M+',
        supported_languages: ['English', 'Arabic'],
        features: ['Content Writing', 'SEO Optimization', 'Marketing Copy', 'AI Chatbot'],
        country: 'US',
        image: 'https://images.unsplash.com/photo-1542744095-fcf48d80b0fd?w=400&h=300&fit=crop',
        featured: true
      },
      {
        name: 'Unscreen',
        name_ar: 'انسكرين',
        description: 'Automatically removes video backgrounds without complex techniques like chroma keying or green screens.',
        description_ar: 'أداة تقوم بإزالة خلفيات الفيديو تلقائياً دون الحاجة إلى تقنيات معقدة مثل الشاشات الخضراء.',
        category: 'video',
        website: 'https://unscreen.com',
        pricing: 'freemium',
        arabic_support: false,
        rating: 4.3,
        users: '2M+',
        supported_languages: ['English'],
        features: ['Background Removal', 'Video Editing', 'Automatic Processing'],
        country: 'AT',
        image: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=400&h=300&fit=crop',
        featured: true
      },
      {
        name: 'Magic Hour',
        name_ar: 'ماجيك آور',
        description: 'Integrated platform for AI video creation, simplifying content production from idea to actual production.',
        description_ar: 'منصة متكاملة لإنشاء الفيديو بالذكاء الاصطناعي، تهدف إلى تبسيط إنتاج المحتوى من مرحلة الفكرة إلى الإنتاج الفعلي.',
        category: 'video',
        website: 'https://magichour.ai',
        pricing: 'paid',
        arabic_support: false,
        rating: 4.4,
        users: '1M+',
        supported_languages: ['English'],
        features: ['Video Generation', 'Content Production', 'AI Creation'],
        country: 'US',
        image: 'https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=400&h=300&fit=crop',
        featured: true
      },
      {
        name: 'Visily',
        name_ar: 'فيزيلي',
        description: 'AI-powered UI design platform that enables users to create wireframes, flowcharts, and interactive interface designs.',
        description_ar: 'منصة تصميم واجهات الاستخدام مدعومة بالذكاء الاصطناعي، تمكن المستخدم من إنشاء wireframes، خرائط التدفق، وتصاميم واجهات تفاعلية.',
        category: 'design',
        website: 'https://visily.ai',
        pricing: 'freemium',
        arabic_support: false,
        rating: 4.4,
        users: '500K+',
        supported_languages: ['English'],
        features: ['UI Design', 'Wireframing', 'Prototyping', 'Team Collaboration'],
        country: 'US',
        image: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=400&h=300&fit=crop',
        featured: false
      },
      {
        name: 'Sora',
        name_ar: 'سورا',
        description: 'OpenAI AI model for generating video from text, creating realistic and imaginative high-quality videos.',
        description_ar: 'نموذج ذكاء اصطناعي لتوليد الفيديو من النص، تم تطويره بواسطة شركة OpenAI، يهدف Sora إلى إنشاء مقاطع فيديو واقعية وخيالية عالية الجودة.',
        category: 'video',
        website: 'https://openai.com/sora',
        pricing: 'paid',
        arabic_support: true,
        rating: 4.9,
        users: '1M+',
        supported_languages: ['English', 'Arabic'],
        features: ['Video Generation', 'Text-to-Video', 'Realistic Animation'],
        country: 'US',
        image: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=400&h=300&fit=crop',
        featured: true
      },
      {
        name: 'ChatGPT',
        name_ar: 'شات جي بي تي',
        description: 'Advanced AI conversational model for writing, coding, and creative tasks from OpenAI.',
        description_ar: 'نموذج ذكي متقدم للمحادثة والكتابة والبرمجة والمهام الإبداعية من OpenAI.',
        category: 'chatbot',
        website: 'https://chat.openai.com',
        pricing: 'freemium',
        arabic_support: true,
        rating: 4.8,
        users: '100M+',
        supported_languages: ['English', 'Arabic', 'Spanish', 'French'],
        features: ['Text Generation', 'Code Writing', 'Analysis', 'Creative Writing'],
        country: 'US',
        image: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=400&h=300&fit=crop',
        featured: true
      },
      {
        name: 'Quizizz',
        name_ar: 'كويزيز',
        description: 'Interactive online educational platform offering quizzes, lessons, activities, and homework.',
        description_ar: 'منصة تعليمية تفاعلية عبر الإنترنت تُقدم اختبارات قصيرة ودروسًا وأنشطة وواجبات منزلية.',
        category: 'education',
        website: 'https://quizizz.com',
        pricing: 'freemium',
        arabic_support: true,
        rating: 4.6,
        users: '50M+',
        supported_languages: ['English', 'Arabic'],
        features: ['Interactive Quizzes', 'Gamified Learning', 'Educational Activities'],
        country: 'US',
        image: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=400&h=300&fit=crop',
        featured: false
      },
      {
        name: 'MagicSchool.ai',
        name_ar: 'ماجيك سكول',
        description: 'AI-powered educational platform designed to enhance teaching and learning experiences.',
        description_ar: 'منصة تعليمية مدعومة بالذكاء الاصطناعي مصممة لتحسين تجارب التدريس والتعلم.',
        category: 'education',
        website: 'https://magicschool.ai',
        pricing: 'freemium',
        arabic_support: false,
        rating: 4.5,
        users: '2M+',
        supported_languages: ['English'],
        features: ['Educational AI', 'Teaching Tools', 'Learning Enhancement'],
        country: 'US',
        image: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=400&h=300&fit=crop',
        featured: false
      }
    ];

    // إدخال الأخبار
    const newsItems = [
      {
        title: 'Google Reveals Gemini Ultra: Strong Competitor to GPT-4',
        title_ar: 'Google تكشف عن Gemini Ultra: منافس قوي لـ GPT-4',
        content: 'Google unveiled its new Gemini Ultra model that aims to compete with GPT-4 in performance and capabilities.',
        content_ar: 'Google تكشف النقاب عن نموذجها الجديد Gemini Ultra الذي يهدف إلى منافسة GPT-4 في الأداء والقدرات.',
        summary: 'Google unveils its new Gemini Ultra model that aims to compete with GPT-4.',
        summary_ar: 'Google تكشف النقاب عن نموذجها الجديد Gemini Ultra الذي يهدف إلى منافسة GPT-4.',
        source: 'TechCrunch',
        url: 'https://techcrunch.com',
        category: 'نماذج جديدة',
        trending: true,
        urgent: true,
        published: true,
        image: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=600&h=400&fit=crop'
      },
      {
        title: 'AI Responsibility Report 2024: Our Ongoing Efforts',
        title_ar: 'الذكاء الاصطناعي المسؤول: تقرير 2024 وجهودنا المستمرة',
        content: 'Google shares its 2024 report on responsible AI development and achievements.',
        content_ar: 'Google تشارك تقرير العام 2024 حول تطوير الذكاء الاصطناعي المسؤول والإنجازات المحققة.',
        summary: 'Google releases its annual report on responsible AI practices.',
        summary_ar: 'Google تصدر تقريرها السنوي حول ممارسات الذكاء الاصطناعي المسؤولة.',
        source: 'Google Blog',
        url: 'https://blog.google.com',
        category: 'سياسات وقوانين',
        trending: false,
        urgent: false,
        published: true,
        image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&h=400&fit=crop'
      },
      {
        title: '2024: Year of AI Development - Trends and Achievements',
        title_ar: '2024 عام تطور الذكاء الاصطناعي: الاتجاهات والإنجازات',
        content: 'A comprehensive look at AI developments and achievements in 2024.',
        content_ar: 'نظرة شاملة على تطورات وإنجازات الذكاء الاصطناعي في عام 2024.',
        summary: 'Comprehensive overview of AI progress in 2024.',
        summary_ar: 'نظرة شاملة على تقدم الذكاء الاصطناعي في 2024.',
        source: 'LinkedIn',
        url: 'https://linkedin.com',
        category: 'تحليلات',
        trending: true,
        urgent: false,
        published: true,
        image: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=600&h=400&fit=crop'
      }
    ];

    // إدخال المقالات
    const articles = [
      {
        title: 'Steps to Learn AI: Complete Guide for Beginners',
        title_ar: 'خطوات تعلم الذكاء الاصطناعي: دليل شامل للمبتدئين',
        content: 'AI has become one of the most important technological fields in the world today, with rapid development in various applications from healthcare to e-commerce and education.',
        content_ar: 'أصبح الذكاء الاصطناعي من أهم المجالات التكنولوجية في العالم اليوم، حيث يشهد تطوراً سريعاً في تطبيقاته المتنوعة من الرعاية الصحية إلى التجارة الإلكترونية والتعليم.',
        excerpt: 'Complete guide for beginners to start learning artificial intelligence.',
        excerpt_ar: 'دليل شامل للمبتدئين لبدء تعلم الذكاء الاصطناعي.',
        category: 'تعليم',
        published: true,
        image: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=600&h=400&fit=crop'
      },
      {
        title: 'Best AI Tools for 2024',
        title_ar: 'أفضل أدوات الذكاء الاصطناعي لعام 2024',
        content: 'Comprehensive review of the best AI tools available in 2024 across different categories including writing, image generation, and video creation.',
        content_ar: 'مراجعة شاملة لأفضل أدوات الذكاء الاصطناعي المتاحة في 2024 عبر فئات مختلفة تشمل الكتابة وتوليد الصور وإنشاء الفيديو.',
        excerpt: 'Explore the top AI tools that are reshaping productivity in 2024.',
        excerpt_ar: 'استكشف أهم أدوات الذكاء الاصطناعي التي تعيد تشكيل الإنتاجية في 2024.',
        category: 'أدوات',
        published: true,
        image: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=600&h=400&fit=crop'
      }
    ];

    // إدخال الفيديوهات
    const videos = [
      {
        title: 'Complete ChatGPT Guide for Beginners',
        title_ar: 'شرح شامل لـ ChatGPT للمبتدئين',
        description: 'Learn how to use ChatGPT from scratch to professional level with practical examples and advanced applications.',
        description_ar: 'تعلم كيفية استخدام ChatGPT من الصفر حتى الاحتراف مع أمثلة عملية وتطبيقات متقدمة.',
        youtube_url: 'https://youtube.com/watch?v=example1',
        thumbnail: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=600&h=400&fit=crop',
        duration: '25:30',
        category: 'تعليمي',
        views: '15200',
        likes: '1200',
        featured: true,
        published: true
      },
      {
        title: 'AI Video Creation with Arabic Support',
        title_ar: 'إنشاء الفيديوهات بالذكاء الاصطناعي مع الدعم العربي',
        description: 'Tutorial on creating professional videos using AI tools with Arabic language support.',
        description_ar: 'درس تعليمي حول إنشاء فيديوهات احترافية باستخدام أدوات الذكاء الاصطناعي مع دعم اللغة العربية.',
        youtube_url: 'https://youtube.com/watch?v=example2',
        thumbnail: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=600&h=400&fit=crop',
        duration: '18:45',
        category: 'تطوير',
        views: '8700',
        likes: '654',
        featured: false,
        published: true
      }
    ];

    // مسح البيانات الموجودة أولاً (اختياري)
    console.log('Clearing existing data...')
    await supabaseClient.from('ai_tools').delete().neq('id', '00000000-0000-0000-0000-000000000000')
    await supabaseClient.from('news').delete().neq('id', '00000000-0000-0000-0000-000000000000')
    await supabaseClient.from('articles').delete().neq('id', '00000000-0000-0000-0000-000000000000')
    await supabaseClient.from('videos').delete().neq('id', '00000000-0000-0000-0000-000000000000')

    // حفظ البيانات في قاعدة البيانات
    console.log('Inserting AI tools...')
    const { error: toolsError } = await supabaseClient
      .from('ai_tools')
      .insert(aiTools);

    const { error: newsError } = await supabaseClient
      .from('news')
      .insert(newsItems);

    const { error: articlesError } = await supabaseClient
      .from('articles')
      .insert(articles);

    const { error: videosError } = await supabaseClient
      .from('videos')
      .insert(videos);

    if (toolsError || newsError || articlesError || videosError) {
      throw new Error('Database insertion failed');
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Database populated successfully',
        inserted: {
          tools: aiTools.length,
          news: newsItems.length,
          articles: articles.length,
          videos: videos.length
        }
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});