import React, { useEffect, useState } from 'react';
import PageHero from '@/components/common/PageHero';
import heroServices from '@/assets/hero-services.jpg';
import { useLanguage } from '@/contexts/LanguageContext';
import { ArrowRight, CheckCircle, Palette } from 'lucide-react';
import QuickLinks from '@/components/common/QuickLinks';
import AIModelsHubSection from '@/components/services/AIModelsHubSection';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface PortfolioItem {
  id: string;
  title: string;
  title_ar: string;
  description: string | null;
  description_ar: string | null;
  category: string;
  image_url: string;
  display_order: number;
  featured: boolean;
}

const Services = () => {
  const { t, isRTL } = useLanguage();
  const [portfolioItems, setPortfolioItems] = useState<PortfolioItem[]>([]);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  useEffect(() => {
    const fetchPortfolio = async () => {
      const { data } = await supabase
        .from('portfolio')
        .select('*')
        .eq('published', true)
        .eq('category', 'infographic')
        .order('display_order', { ascending: true });
      
      if (data) {
        setPortfolioItems(data);
      }
    };
    fetchPortfolio();
  }, []);

  const services = [
    {
      id: 'strategy',
      titleAr: 'تطوير استراتيجية للذكاء الاصطناعي',
      titleEn: 'AI Strategy Development',
      icon: '📋',
      descriptionAr: 'يساعد المركز العربي للذكاء الاصطناعي AI HUB الشركات في وضع استراتيجيات شاملة للذكاء الاصطناعي، متضمنة تحديد الأهداف الرئيسية، وتحليل السوق، وتقييم البنية التحتية التقنية. نقدم استشارات متخصصة لتحديد الفرص التكنولوجية وتقديم خارطة طريق لتحقيق النجاح. نهدف إلى تعزيز الكفاءة التنافسية للشركات وتمكينها من الاستفادة القصوى من إمكانيات الذكاء الاصطناعي.',
      descriptionEn: 'AI HUB helps companies develop comprehensive AI strategies, including defining key objectives, market analysis, and technical infrastructure assessment. We provide specialized consultations to identify technological opportunities and deliver a roadmap for success. We aim to enhance companies\' competitive efficiency and enable them to maximize AI capabilities.',
      featuresAr: [
        'تحديد الأهداف الرئيسية للذكاء الاصطناعي',
        'تحليل السوق والمنافسين',
        'تقييم البنية التحتية التقنية',
        'وضع خارطة طريق للتنفيذ',
        'تحديد الفرص التكنولوجية'
      ],
      featuresEn: [
        'Define key AI objectives',
        'Market and competitor analysis',
        'Technical infrastructure assessment',
        'Implementation roadmap development',
        'Identify technological opportunities'
      ]
    },
    {
      id: 'data-analysis',
      titleAr: 'تحليل وتجميع البيانات وتحضيرها',
      titleEn: 'Data Analysis, Collection and Preparation',
      icon: '📊',
      descriptionAr: 'يوفر المركز العربي للذكاء الاصطناعي AI HUB خدمات متقدمة لتحليل وتجميع وتحضير البيانات لضمان جاهزيتها لتطبيقات الذكاء الاصطناعي. تشمل خدماتنا تنظيف البيانات، تحويلها، وتحليلها لاستخراج الأنماط والمعلومات القيمة. نهدف إلى تحسين دقة وكفاءة نماذج الذكاء الاصطناعي من خلال توفير بيانات نظيفة ومهيأة بشكل صحيح.',
      descriptionEn: 'AI HUB provides advanced services for data analysis, collection, and preparation to ensure readiness for AI applications. Our services include data cleaning, transformation, and analysis to extract patterns and valuable insights. We aim to improve the accuracy and efficiency of AI models through properly cleaned and prepared data.',
      featuresAr: [
        'تنظيف وتحويل البيانات',
        'استخراج الأنماط والمعلومات القيمة',
        'ضمان جودة البيانات',
        'تحضير البيانات لنماذج الذكاء الاصطناعي',
        'تحليل البيانات المتقدم'
      ],
      featuresEn: [
        'Data cleaning and transformation',
        'Extract patterns and valuable insights',
        'Ensure data quality',
        'Prepare data for AI models',
        'Advanced data analysis'
      ]
    },
    {
      id: 'ai-models',
      titleAr: 'اختيار وتنفيذ نماذج الذكاء الاصطناعي',
      titleEn: 'AI Model Selection and Implementation',
      icon: '🤖',
      descriptionAr: 'يساعد المركز العربي للذكاء الاصطناعي AI HUB الشركات في اختيار النماذج الأكثر ملاءمة لتحقيق أهدافها، ونقوم بتنفيذها لضمان الأداء الأمثل. تشمل خدماتنا تقييم النماذج المختلفة، اختبارها، وتحسينها لتحقيق أفضل النتائج. نسعى لتوفير حلول مخصصة تلبي احتياجات العملاء بدقة وفعالية.',
      descriptionEn: 'AI HUB helps companies select the most suitable models to achieve their goals and implement them to ensure optimal performance. Our services include evaluating different models, testing, and optimizing them for best results. We strive to provide customized solutions that meet client needs with precision and effectiveness.',
      featuresAr: [
        'تقييم واختيار النماذج المناسبة',
        'تحسين أداء النماذج',
        'اختبار وتطوير النماذج',
        'تخصيص الحلول حسب الاحتياجات',
        'ضمان الأداء الأمثل'
      ],
      featuresEn: [
        'Evaluate and select appropriate models',
        'Optimize model performance',
        'Test and develop models',
        'Customize solutions per needs',
        'Ensure optimal performance'
      ]
    },
    {
      id: 'risk-assessment',
      titleAr: 'تقييم المخاطر ومراقبة نماذج الذكاء الاصطناعي',
      titleEn: 'Risk Assessment and AI Model Monitoring',
      icon: '🛡️',
      descriptionAr: 'يوفر المركز العربي للذكاء الاصطناعي AI HUB خدمات شاملة لتقييم المخاطر المرتبطة بنماذج الذكاء الاصطناعي ومراقبة أدائها. نستخدم تقنيات متقدمة لتحليل المخاطر المحتملة وضمان التزام النماذج بالمعايير الأخلاقية والتنظيمية. نهدف إلى تحسين الثقة والأمان في استخدام الذكاء الاصطناعي عبر إجراءات مراقبة دقيقة ومستدامة.',
      descriptionEn: 'AI HUB provides comprehensive services for assessing risks associated with AI models and monitoring their performance. We use advanced techniques to analyze potential risks and ensure model compliance with ethical and regulatory standards. We aim to improve trust and security in AI use through accurate and sustainable monitoring procedures.',
      featuresAr: [
        'تحليل المخاطر المحتملة',
        'مراقبة أداء النماذج',
        'ضمان الالتزام بالمعايير الأخلاقية',
        'تطبيق إجراءات الأمان',
        'المراقبة المستمرة والتحسين'
      ],
      featuresEn: [
        'Analyze potential risks',
        'Monitor model performance',
        'Ensure ethical compliance',
        'Apply security procedures',
        'Continuous monitoring and improvement'
      ]
    },
    {
      id: 'team-building',
      titleAr: 'بناء فريق من خبراء الذكاء الاصطناعي',
      titleEn: 'Building an AI Expert Team',
      icon: '👥',
      descriptionAr: 'يقدم المركز العربي للذكاء الاصطناعي AI HUB استشارات لتكوين فرق متخصصة من خبراء الذكاء الاصطناعي، تشمل تقييم المهارات المطلوبة، توفير التدريب اللازم، وتقديم الدعم الفني. نساعد الشركات في بناء فرق قادرة على تطوير وتنفيذ حلول مبتكرة، مما يساهم في تحقيق النمو والتطور المستدام.',
      descriptionEn: 'AI HUB provides consultations for forming specialized AI expert teams, including assessing required skills, providing necessary training, and offering technical support. We help companies build capable teams for developing and implementing innovative solutions, contributing to sustainable growth and development.',
      featuresAr: [
        'تقييم المهارات المطلوبة',
        'توفير التدريب المتخصص',
        'تقديم الدعم الفني',
        'بناء فرق متخصصة',
        'ضمان النمو المستدام'
      ],
      featuresEn: [
        'Assess required skills',
        'Provide specialized training',
        'Offer technical support',
        'Build specialized teams',
        'Ensure sustainable growth'
      ]
    },
    {
      id: 'nlp',
      titleAr: 'خدمات معالجة اللغة الطبيعية (NLP)',
      titleEn: 'Natural Language Processing (NLP) Services',
      icon: '💬',
      descriptionAr: 'يوفر المركز العربي للذكاء الاصطناعي AI HUB حلولاً متقدمة في مجال معالجة اللغة الطبيعية (NLP) لتحليل وفهم البيانات اللغوية. تشمل خدماتنا تطوير تطبيقات تعتمد على NLP لتحسين التفاعل مع العملاء، تحليل النصوص، واستخراج المعلومات. نهدف إلى تحسين تجربة المستخدم وزيادة الكفاءة التشغيلية عبر تقنيات اللغة الطبيعية.',
      descriptionEn: 'AI HUB provides advanced solutions in Natural Language Processing (NLP) for analyzing and understanding linguistic data. Our services include developing NLP-based applications to improve customer interaction, text analysis, and information extraction. We aim to improve user experience and increase operational efficiency through natural language technologies.',
      featuresAr: [
        'تطوير تطبيقات معالجة اللغة',
        'تحليل النصوص المتقدم',
        'استخراج المعلومات الذكي',
        'تحسين التفاعل مع العملاء',
        'دعم اللغة العربية المتخصص'
      ],
      featuresEn: [
        'Develop language processing apps',
        'Advanced text analysis',
        'Intelligent information extraction',
        'Improve customer interaction',
        'Specialized Arabic language support'
      ]
    },
    {
      id: 'chatbots',
      titleAr: 'تطوير المحادثة الآلية',
      titleEn: 'Chatbot Development',
      icon: '🤖',
      descriptionAr: 'يقدم المركز العربي للذكاء الاصطناعي AI HUB خدمات تطوير أنظمة المحادثة الآلية لتحسين تجربة العملاء وتعزيز الكفاءة التشغيلية. تشمل خدماتنا تصميم وتنفيذ حلول تعتمد على الذكاء الاصطناعي لتقديم دعم فوري وتفاعلي للعملاء. نسعى لإنشاء تجارب محادثة طبيعية وفعالة تلبي احتياجات العملاء بمرونة ودقة.',
      descriptionEn: 'AI HUB provides chatbot system development services to improve customer experience and enhance operational efficiency. Our services include designing and implementing AI-based solutions for providing instant and interactive customer support. We strive to create natural and effective conversation experiences that meet customer needs with flexibility and accuracy.',
      featuresAr: [
        'تصميم روبوتات المحادثة الذكية',
        'دعم العملاء التفاعلي',
        'تجارب محادثة طبيعية',
        'الدعم الفوري للعملاء',
        'التكامل مع الأنظمة الموجودة'
      ],
      featuresEn: [
        'Design intelligent chatbots',
        'Interactive customer support',
        'Natural conversation experiences',
        'Instant customer support',
        'Integration with existing systems'
      ]
    },
    {
      id: 'ai-ethics',
      titleAr: 'خدمات أخلاقيات الذكاء الاصطناعي وحوكمته',
      titleEn: 'AI Ethics and Governance Services',
      icon: '⚖️',
      descriptionAr: 'يوفر المركز العربي للذكاء الاصطناعي AI HUB استشارات لضمان التزام نماذج الذكاء الاصطناعي بالمعايير الأخلاقية والسياسات الحوكمة. نساعد الشركات في تطوير سياسات وإجراءات لضمان الاستخدام المسؤول والآمن للذكاء الاصطناعي.',
      descriptionEn: 'AI HUB provides consultations to ensure AI models comply with ethical standards and governance policies. We help companies develop policies and procedures to ensure responsible and safe AI use.',
      featuresAr: [
        'تطوير سياسات الأخلاقيات',
        'ضمان الاستخدام المسؤول',
        'تطبيق معايير الحوكمة',
        'إجراءات الامتثال',
        'الاستشارات الأخلاقية المتخصصة'
      ],
      featuresEn: [
        'Develop ethics policies',
        'Ensure responsible use',
        'Apply governance standards',
        'Compliance procedures',
        'Specialized ethical consultations'
      ]
    }
  ];

  const [dbServices, setDbServices] = useState<any[]>([]);
  useEffect(() => {
    (supabase as any).from('services').select('*').eq('published', true).order('display_order').then(({ data }: any) => setDbServices(data || []));
  }, []);

  return (
    <div className="min-h-screen overflow-x-hidden">
      <PageHero
        image={heroServices}
        badge={{ ar: 'استشارات وحلول للأعمال', en: 'Consulting & business solutions' }}
        title={{ ar: 'حوّل أعمالك مع', en: 'Transform your business with' }}
        highlight={{ ar: 'الذكاء الاصطناعي', en: 'AI' }}
        description={{ ar: 'استراتيجية، وكلاء أذكياء، أتمتة، وتحليل بيانات — نصمّمها وننفّذها لتناسب مؤسستك وتحقق نتائج قابلة للقياس.', en: 'Strategy, intelligent agents, automation and data analysis — designed and delivered for your organisation with measurable results.' }}
        primary={{ ar: 'احجز استشارة', en: 'Book a consultation', href: '/contact' }}
        secondary={{ ar: 'تصفّح الدورات', en: 'Browse courses', href: '/courses' }}
        stats={[{ value: '50+', ar: 'مشروع منفّذ', en: 'Projects' }, { value: '24/7', ar: 'دعم', en: 'Support' }, { value: '6', ar: 'مجالات خبرة', en: 'Expertise areas' }, { value: 'AR/EN', ar: 'لغتان', en: 'Two languages' }]}
      />

      {dbServices.length > 0 && (
        <section className="py-6 md:py-10">
          <div className="container mx-auto px-4 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {dbServices.map((sv) => (
              <Link key={sv.id} to={sv.link || '/contact'} className="block rounded-2xl border bg-card overflow-hidden hover:shadow-lg transition">
                {sv.image && <img src={sv.image} alt={isRTL ? sv.title_ar : sv.title} className="h-44 w-full object-cover" loading="lazy" />}
                <div className="p-5">
                  <h3 className="font-bold text-lg mb-2">{isRTL ? sv.title_ar : sv.title}</h3>
                  <p className="text-sm text-muted-foreground">{isRTL ? sv.description_ar : sv.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* AI HUB Services Highlight */}
      <section className="py-6 md:py-10">
        <div className="container mx-auto px-4 sm:px-5 md:px-6 grid md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          <Link to="/services/ai-agent" className="block group">
            <div className="relative overflow-hidden rounded-2xl md:rounded-3xl border border-primary/30 bg-gradient-to-br from-primary/10 via-card/60 to-accent/10 backdrop-blur-xl p-6 md:p-8 transition hover:shadow-glow h-full">
              <div className="inline-flex items-center gap-2 text-xs px-3 py-1 rounded-full bg-primary/10 text-primary mb-3">
                {isRTL ? '🤖 وكيل تنفيذي' : '🤖 Executing agent'}
              </div>
              <h2 className="heading-md mb-2">{isRTL ? 'وكيل الذكاء الاصطناعي' : 'AI Agent'}</h2>
              <p className="text-muted-foreground text-sm md:text-base mb-4">
                {isRTL
                  ? 'وكيل ذكي يقسّم مهمتك إلى خطوات، يبحث في كتالوج المهارات الجاهزة، يقرأ الويب، وينفّذ ما يمكن تنفيذه.'
                  : 'An agent that breaks your task into steps, searches ready-made skills, reads the web, and executes what it can.'}
              </p>
              <Button className="ai-button-primary">
                {isRTL ? 'شغّل الوكيل' : 'Run the Agent'}
                <ArrowRight className="w-4 h-4 ml-2 rtl:mr-2 rtl:ml-0 rtl:rotate-180" />
              </Button>
            </div>
          </Link>

          <Link to="/services/skills-studio" className="block group">
            <div className="relative overflow-hidden rounded-2xl md:rounded-3xl border border-primary/30 bg-gradient-to-br from-primary/10 via-card/60 to-accent/10 backdrop-blur-xl p-6 md:p-8 transition hover:shadow-glow h-full">
              <div className="inline-flex items-center gap-2 text-xs px-3 py-1 rounded-full bg-primary/10 text-primary mb-3">
                {isRTL ? '🛠️ جديد' : '🛠️ New'}
              </div>
              <h2 className="heading-md mb-2">{isRTL ? 'استوديو المهارات' : 'Skills Studio'}</h2>
              <p className="text-muted-foreground text-sm md:text-base mb-4">
                {isRTL ? 'أنشئ ملف مهارة SKILL.md جاهزاً لوكلاء الذكاء الاصطناعي، وافحص أي مهارة قبل استخدامها.' : 'Create a ready SKILL.md for AI agents and inspect any skill before using it.'}
              </p>
              <Button className="ai-button-primary">
                {isRTL ? 'افتح الاستوديو' : 'Open Studio'}
                <ArrowRight className="w-4 h-4 ml-2 rtl:mr-2 rtl:ml-0 rtl:rotate-180" />
              </Button>
            </div>
          </Link>


          <Link to="/services/ai-hub-services" className="block group">
            <div className="relative overflow-hidden rounded-2xl md:rounded-3xl border border-primary/30 bg-gradient-to-br from-primary/10 via-card/60 to-accent/10 backdrop-blur-xl p-6 md:p-8 transition hover:shadow-glow h-full">
              <div className="inline-flex items-center gap-2 text-xs px-3 py-1 rounded-full bg-primary/10 text-primary mb-3">
                {isRTL ? '✨ جديد' : '✨ New'}
              </div>
              <h2 className="heading-md mb-2">AI HUB Services</h2>
              <p className="text-muted-foreground text-sm md:text-base mb-4">
                {isRTL
                  ? 'منظومة متكاملة لخدمات الذكاء الاصطناعي للمؤسسات: SaaS، أتمتة، بنية تحتية، حوكمة، وكلاء أذكياء.'
                  : 'A complete enterprise AI services ecosystem: SaaS, automation, infrastructure, governance, and intelligent agents.'}
              </p>
              <Button className="ai-button-primary">
                {isRTL ? 'استكشف المنصة' : 'Explore Platform'}
                <ArrowRight className="w-4 h-4 ml-2 rtl:mr-2 rtl:ml-0 rtl:rotate-180" />
              </Button>
            </div>
          </Link>

          <Link to="/services/free-ai-chat" className="block group">
            <div className="relative overflow-hidden rounded-2xl md:rounded-3xl border border-accent/30 bg-gradient-to-br from-accent/10 via-card/60 to-primary/10 backdrop-blur-xl p-6 md:p-8 transition hover:shadow-glow h-full">
              <div className="inline-flex items-center gap-2 text-xs px-3 py-1 rounded-full bg-accent/10 text-accent mb-3">
                {isRTL ? '💬 مجاني' : '💬 Free'}
              </div>
              <h2 className="heading-md mb-2">{isRTL ? 'محادثة AI مجانية' : 'Free AI Chat'}</h2>
              <p className="text-muted-foreground text-sm md:text-base mb-4">
                {isRTL
                  ? 'تحدث مع ChatGPT, Gemini, Claude, DeepSeek, Grok وأكثر — مجاناً، بدون تسجيل، وبدون حدود.'
                  : 'Chat with ChatGPT, Gemini, Claude, DeepSeek, Grok and more — free, no login, unlimited.'}
              </p>
              <Button className="ai-button-primary">
                {isRTL ? 'ابدأ المحادثة' : 'Start Chatting'}
                <ArrowRight className="w-4 h-4 ml-2 rtl:mr-2 rtl:ml-0 rtl:rotate-180" />
              </Button>
            </div>
          </Link>

          <Link to="/services/ai-services-hub" className="block group">
            <div className="relative overflow-hidden rounded-2xl md:rounded-3xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 via-card/60 to-primary/10 backdrop-blur-xl p-6 md:p-8 transition hover:shadow-glow h-full">
              <div className="inline-flex items-center gap-2 text-xs px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-500 mb-3">
                {isRTL ? '🚀 شامل' : '🚀 All-in-One'}
              </div>
              <h2 className="heading-md mb-2">{isRTL ? 'مركز خدمات الذكاء الاصطناعي' : 'AI Services Hub'}</h2>
              <p className="text-muted-foreground text-sm md:text-base mb-4">
                {isRTL
                  ? 'كل أدوات الذكاء الاصطناعي في مكان واحد: محادثة، صور، صوت، فيديو، مستندات، ووكلاء.'
                  : 'Every AI tool in one place: chat, image, voice, video, documents, and agents.'}
              </p>
              <Button className="ai-button-primary">
                {isRTL ? 'استكشف المركز' : 'Explore Hub'}
                <ArrowRight className="w-4 h-4 ml-2 rtl:mr-2 rtl:ml-0 rtl:rotate-180" />
              </Button>
            </div>
          </Link>
        </div>
      </section>

      {/* AI Models Hub */}
      <AIModelsHubSection />

      {/* Quick Links Section */}
      <section className="py-4 sm:py-6 md:py-8 bg-muted/30">
        <div className="container mx-auto px-4 sm:px-5 md:px-6">
          <QuickLinks
            title="Join Our Team"
            titleAr="انضم إلى فريقنا"
            links={[
              {
                title: 'Join Us',
                titleAr: 'انضم إلينا',
                description: 'Be part of our AI community',
                descriptionAr: 'كن جزءاً من مجتمع الذكاء الاصطناعي',
                href: '/join',
                icon: UserPlus,
                color: 'bg-gradient-to-br from-indigo-500 to-blue-600'
              }
            ]}
          />
        </div>
      </section>

      {/* Services Section */}
      <section className="py-10 sm:py-12 md:py-16">
        <div className="container mx-auto px-4 sm:px-5 md:px-6">
          <div className="space-y-10 sm:space-y-12 md:space-y-16">
            {services.map((service, index) => (
              <div 
                key={service.id}
                className={`max-w-6xl mx-auto ${index % 2 === 0 ? '' : 'bg-muted/30 rounded-xl sm:rounded-2xl md:rounded-3xl p-4 sm:p-6 md:p-8'}`}
              >
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 md:gap-12 items-center">
                  <div className={`${index % 2 === 1 ? 'lg:order-2' : ''}`}>
                    <div className="flex items-center gap-3 sm:gap-4 mb-4 sm:mb-6">
                      <div className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 bg-primary/10 rounded-xl sm:rounded-2xl flex items-center justify-center text-2xl sm:text-3xl flex-shrink-0">
                        {service.icon}
                      </div>
                      <h2 className="heading-sm sm:heading-md text-primary">
                        {isRTL ? service.titleAr : service.titleEn}
                      </h2>
                    </div>
                    <p className="text-muted-foreground text-sm sm:text-base leading-relaxed mb-4 sm:mb-6">
                      {isRTL ? service.descriptionAr : service.descriptionEn}
                    </p>
                    <Link to="/contact">
                      <Button variant="outline" className="group text-sm sm:text-base">
                        {t('services.requestService')}
                        <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 ml-2 rtl:mr-2 rtl:ml-0 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform duration-200" />
                      </Button>
                    </Link>
                  </div>
                  
                  <div className={`${index % 2 === 1 ? 'lg:order-1' : ''}`}>
                    <div className="ai-card p-4 sm:p-5 md:p-6">
                      <h3 className="font-semibold text-foreground mb-3 sm:mb-4 text-sm sm:text-base">
                        {t('services.whatWeOffer')}
                      </h3>
                      <ul className="space-y-2 sm:space-y-3">
                        {(isRTL ? service.featuresAr : service.featuresEn).map((feature, featureIndex) => (
                          <li key={featureIndex} className="flex items-start gap-2 sm:gap-3">
                            <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 text-primary mt-0.5 flex-shrink-0" />
                            <span className="text-muted-foreground text-sm sm:text-base">{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Portfolio Section - Infographic Design */}
      <section className="py-10 sm:py-12 md:py-16 bg-muted/30">
        <div className="container mx-auto px-4 sm:px-5 md:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4 mb-6 sm:mb-8 justify-center text-center sm:text-start">
              <div className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 bg-primary/10 rounded-xl sm:rounded-2xl flex items-center justify-center flex-shrink-0">
                <Palette className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 text-primary" />
              </div>
              <div>
                <h2 className="heading-md text-primary">
                  {isRTL ? 'أعمالنا - تصميم إنفوجرافيك' : 'Our Works - Infographic Design'}
                </h2>
                <p className="text-muted-foreground text-sm sm:text-base">
                  {isRTL ? 'نماذج من تصاميمنا الاحترافية' : 'Samples of our professional designs'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5 md:gap-6">
              {portfolioItems.map((item, index) => (
                <div 
                  key={item.id}
                  className="ai-card overflow-hidden group hover:scale-[1.02] transition-all duration-300 cursor-pointer"
                  onClick={() => setSelectedImage(item.image_url)}
                >
                  <div className="relative h-48 sm:h-56 md:h-64 overflow-hidden">
                    <img 
                      src={item.image_url} 
                      alt={isRTL ? item.title_ar : item.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-3 sm:p-4">
                      <span className="text-white font-medium text-sm sm:text-base">
                        {isRTL ? 'اضغط للتكبير' : 'Click to enlarge'}
                      </span>
                    </div>
                  </div>
                  <div className="p-3 sm:p-4">
                    <h3 className="font-semibold text-foreground mb-1 sm:mb-2 group-hover:text-primary transition-colors text-sm sm:text-base">
                      {isRTL ? item.title_ar : item.title}
                    </h3>
                    <p className="text-muted-foreground text-xs sm:text-sm line-clamp-2">
                      {isRTL ? item.description_ar : item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Image Modal */}
      {selectedImage && (
        <div 
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-2 sm:p-4"
          onClick={() => setSelectedImage(null)}
        >
          <div className="relative max-w-5xl max-h-[90vh] overflow-auto w-full">
            <img 
              src={selectedImage} 
              alt="Portfolio item"
              className="w-full max-h-[85vh] object-contain rounded-lg mx-auto"
            />
            <button 
              className="absolute top-2 right-2 sm:top-4 sm:right-4 bg-white/20 hover:bg-white/30 text-white rounded-full p-1.5 sm:p-2 transition-colors"
              onClick={() => setSelectedImage(null)}
            >
              <span className="sr-only">Close</span>
              ✕
            </button>
          </div>
        </div>
      )}

      <section className="py-10 sm:py-12 md:py-16 bg-primary/5">
        <div className="container mx-auto px-4 sm:px-5 md:px-6">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="heading-md sm:heading-lg mb-4 sm:mb-6">
              {t('services.readyToTransform')}
            </h2>
            <p className="text-muted-foreground text-sm sm:text-base md:text-lg mb-6 sm:mb-8 px-2">
              {t('services.readyDesc')}
            </p>
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
              <Link to="/contact">
                <Button className="ai-button-primary text-sm sm:text-base md:text-lg px-5 sm:px-6 md:px-8 py-3 md:py-4 group w-full sm:w-auto">
                  {t('services.contactToday')}
                  <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 ml-2 rtl:mr-2 rtl:ml-0 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform duration-200" />
                </Button>
              </Link>
              <Link to="/about">
                <Button variant="outline" className="text-sm sm:text-base md:text-lg px-5 sm:px-6 md:px-8 py-3 md:py-4 group w-full sm:w-auto">
                  {t('services.learnMore')}
                  <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 ml-2 rtl:mr-2 rtl:ml-0 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform duration-200" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Services;
