import React from 'react';
import HeroSection from '@/components/common/HeroSection';
import AIToolCard from '@/components/common/AIToolCard';
import PopulateDatabase from '@/components/PopulateDatabase';
import { useLanguage } from '@/contexts/LanguageContext';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowRight, TrendingUp, BookOpen, Video, Zap } from 'lucide-react';

const Index = () => {
  const { t, isRTL } = useLanguage();

  // Sample featured tools
  const featuredTools = [
    {
      id: '1',
      name: 'ChatGPT',
      description: isRTL 
        ? 'نموذج ذكي للمحادثة من OpenAI يساعد في الكتابة والإجابة على الأسئلة والبرمجة والمهام الإبداعية.'
        : 'AI conversational model from OpenAI that helps with writing, answering questions, coding, and creative tasks.',
      category: 'chatbot',
      pricing: 'freemium' as const,
      website: 'https://chat.openai.com',
      logo: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=64&h=64&fit=crop&crop=center',
      rating: 4.8,
      users: '100M',
      supportedLanguages: ['English', 'Arabic'],
      features: ['Text Generation', 'Code Writing', 'Analysis'],
      country: 'US',
      addedDate: '2024-01-01'
    },
    {
      id: '2',
      name: 'Midjourney',
      description: isRTL
        ? 'أداة توليد الصور بالذكاء الاصطناعي تنتج صوراً فنية عالية الجودة من النصوص.'
        : 'AI image generation tool that produces high-quality artistic images from text prompts.',
      category: 'image',
      pricing: 'paid' as const,
      website: 'https://midjourney.com',
      logo: 'https://images.unsplash.com/photo-1633356122102-3fe601e05bd2?w=64&h=64&fit=crop&crop=center',
      rating: 4.7,
      users: '20M',
      supportedLanguages: ['English'],
      features: ['Image Generation', 'Art Creation', 'Style Transfer'],
      country: 'US',
      addedDate: '2024-01-02'
    },
    {
      id: '3',
      name: 'Runway ML',
      description: isRTL
        ? 'منصة شاملة لإنتاج وتحرير الفيديو بالذكاء الاصطناعي مع ميزات متقدمة للمبدعين.'
        : 'Comprehensive AI video generation and editing platform with advanced features for creators.',
      category: 'video',
      pricing: 'freemium' as const,
      website: 'https://runwayml.com',
      logo: 'https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=64&h=64&fit=crop&crop=center',
      rating: 4.6,
      users: '5M',
      supportedLanguages: ['English'],
      features: ['Video Generation', 'Motion Graphics', 'AI Editing'],
      country: 'US',
      addedDate: '2024-01-03'
    }
  ];

  const quickLinks = [
    {
      title: isRTL ? 'أخبار الذكاء الاصطناعي' : 'AI News',
      description: isRTL ? 'آخر التطورات والأخبار' : 'Latest developments and updates',
      icon: TrendingUp,
      href: '/news',
      color: 'bg-blue-500'
    },
    {
      title: isRTL ? 'المدونة' : 'Blog',
      description: isRTL ? 'مقالات ودروس متخصصة' : 'Expert articles and tutorials',
      icon: BookOpen,
      href: '/blog',
      color: 'bg-green-500'
    },
    {
      title: isRTL ? 'مركز الفيديو' : 'Video Hub',
      description: isRTL ? 'فيديوهات تعليمية باللغة العربية' : 'Educational videos in Arabic',
      icon: Video,
      href: '/videos',
      color: 'bg-purple-500'
    },
    {
      title: isRTL ? 'نماذج الذكاء الاصطناعي' : 'AI Models',
      description: isRTL ? 'اكتشف وجرب النماذج المختلفة' : 'Discover and try different models',
      icon: Zap,
      href: '/models',
      color: 'bg-orange-500'
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <HeroSection />

      {/* Featured Tools Section */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="heading-lg mb-4">
              {isRTL ? 'الأدوات المميزة' : 'Featured AI Tools'}
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              {isRTL 
                ? 'اكتشف أفضل أدوات الذكاء الاصطناعي المختارة بعناية لتحسين إنتاجيتك وإبداعك'
                : 'Discover the best AI tools carefully selected to enhance your productivity and creativity'
              }
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            {featuredTools.map((tool, index) => (
              <div key={tool.id} className="animate-fade-in" style={{ animationDelay: `${index * 0.1}s` }}>
                <AIToolCard tool={tool} featured />
              </div>
            ))}
          </div>

          <div className="text-center">
            <Link to="/tools">
              <Button className="ai-button-primary group">
                {isRTL ? 'عرض جميع الأدوات' : 'View All Tools'}
                <ArrowRight className="h-4 w-4 ml-2 rtl:mr-2 rtl:ml-0 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform duration-200" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Quick Links Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="heading-lg mb-4">
              {isRTL ? 'استكشف المزيد' : 'Explore More'}
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              {isRTL 
                ? 'تصفح أقسامنا المختلفة لتجد كل ما تحتاجه في عالم الذكاء الاصطناعي'
                : 'Browse our different sections to find everything you need in the world of AI'
              }
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {quickLinks.map((link, index) => (
              <Link 
                key={link.href} 
                to={link.href}
                className="ai-card group hover:scale-105 transition-all duration-300 animate-fade-in"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className={`w-12 h-12 rounded-xl ${link.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-200`}>
                  <link.icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="font-semibold text-foreground mb-2 group-hover:text-primary transition-colors duration-200">
                  {link.title}
                </h3>
                <p className="text-muted-foreground text-sm">
                  {link.description}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Database Setup Section */}
      <section className="py-16 bg-gradient-to-br from-primary/10 to-secondary/10 border-y border-border/50">
        <div className="container mx-auto px-4 text-center">
          <div className="max-w-4xl mx-auto">
            <h2 className="heading-lg mb-4 text-primary">
              {isRTL ? '🚀 إعداد قاعدة البيانات' : '🚀 Database Setup'}
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto mb-8">
              {isRTL 
                ? 'ابدأ بملء قاعدة البيانات بالمحتوى الأصيل من sijil.ai والمواقع المختلفة. انقر على الزر أدناه لتحديث البيانات.'
                : 'Start by populating the database with authentic content from sijil.ai and various websites. Click the button below to update the data.'
              }
            </p>
            <div className="bg-background/80 backdrop-blur rounded-2xl p-8 shadow-lg border border-border/50 max-w-md mx-auto">
              <PopulateDatabase />
            </div>
            <div className="mt-6 text-sm text-muted-foreground">
              {isRTL 
                ? '⚡ سيتم تحديث: أدوات الذكاء الاصطناعي، الأخبار، المقالات، والفيديوهات'
                : '⚡ Will update: AI Tools, News, Articles, and Videos'
              }
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="py-16 bg-gradient-ai">
        <div className="container mx-auto px-4 text-center">
          <div className="max-w-2xl mx-auto text-white">
            <h2 className="heading-lg mb-4">
              {isRTL ? 'انضم إلى مجتمعنا' : 'Join Our Community'}
            </h2>
            <p className="text-lg opacity-90 mb-8">
              {isRTL 
                ? 'كن أول من يعلم بآخر الأدوات والتقنيات في عالم الذكاء الاصطناعي'
                : 'Be the first to know about the latest tools and technologies in AI'
              }
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4 rtl:sm:space-x-reverse">
              <input
                type="email"
                placeholder={isRTL ? 'أدخل بريدك الإلكتروني' : 'Enter your email'}
                className="w-full sm:w-auto flex-1 max-w-sm px-4 py-3 rounded-xl bg-white/10 backdrop-blur border border-white/20 text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-white/50"
              />
              <Button className="bg-white text-primary hover:bg-gray-100 font-medium px-8 py-3 rounded-xl">
                {isRTL ? 'اشتراك' : 'Subscribe'}
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Index;
