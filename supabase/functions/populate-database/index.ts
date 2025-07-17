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

    // إدخال أدوات الذكاء الاصطناعي
    const aiTools = [
      {
        name: 'Writesonic',
        name_ar: 'Writesonic',
        description: 'AI-powered writing platform for marketing content with chatbots, article writers, and marketing tools.',
        description_ar: 'منصة توحد أدوات الذكاء الاصطناعي للكتابة التسويقية، تشمل مساعد الدردشة بالذكاء الاصطناعي، وكاتب المقالات، وأدوات التسويق.',
        category: 'writing',
        website: 'https://writesonic.com',
        pricing: 'Freemium',
        arabic_support: true,
        rating: 4.5,
        users: '5M+',
        supported_languages: ['English', 'Arabic'],
        features: ['Content Creation', 'SEO Writing', 'Chatbot', 'Marketing'],
        country: 'US',
        image: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?w=400&h=400&fit=crop',
        featured: true
      },
      {
        name: 'Unscreen',
        name_ar: 'Unscreen',
        description: 'Automatically remove video backgrounds without green screens or complex techniques.',
        description_ar: 'أداة تقوم بإزالة خلفيات الفيديو تلقائيًا دون الحاجة إلى الشاشات الخضراء أو التقنيات المعقدة.',
        category: 'video',
        website: 'https://unscreen.com',
        pricing: 'Freemium',
        arabic_support: false,
        rating: 4.3,
        users: '2M+',
        supported_languages: ['English'],
        features: ['Background Removal', 'Video Editing', 'Automatic Processing'],
        country: 'Germany',
        image: 'https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=400&h=400&fit=crop',
        featured: false
      },
      {
        name: 'Synthesia',
        name_ar: 'Synthesia',
        description: 'Create AI videos with human presenters in over 80 languages without cameras or studios.',
        description_ar: 'إنشاء فيديوهات بالذكاء الاصطناعي مع مقدمين بشريين بأكثر من 80 لغة دون كاميرات أو استوديوهات.',
        category: 'video',
        website: 'https://synthesia.io',
        pricing: 'Paid',
        arabic_support: true,
        rating: 4.7,
        users: '1M+',
        supported_languages: ['English', 'Arabic'],
        features: ['AI Avatars', 'Text-to-Video', 'Multilingual', 'Professional Quality'],
        country: 'UK',
        image: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=400&h=400&fit=crop',
        featured: true
      },
      {
        name: 'Claude',
        name_ar: 'Claude',
        description: 'Advanced AI assistant by Anthropic focused on safety and helpfulness.',
        description_ar: 'مساعد ذكي متقدم من Anthropic يركز على الأمان والمساعدة الفعالة.',
        category: 'chatbot',
        website: 'https://claude.ai',
        pricing: 'Freemium',
        arabic_support: true,
        rating: 4.6,
        users: '10M+',
        supported_languages: ['English', 'Arabic'],
        features: ['Analysis', 'Code Review', 'Writing', 'Research'],
        country: 'US',
        image: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=400&h=400&fit=crop',
        featured: true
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

    // حفظ البيانات في قاعدة البيانات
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