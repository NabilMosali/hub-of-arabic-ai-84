import React, { useEffect, useState } from 'react';
import HeroSection from '@/components/common/HeroSection';
import AIToolCard from '@/components/common/AIToolCard';

import Announcement from '@/components/common/Announcement';
import PopulateDatabase from '@/components/PopulateDatabase';
import { useLanguage } from '@/contexts/LanguageContext';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowRight, TrendingUp, BookOpen, Video, Zap, Newspaper, Sparkles, Star, Palette, Phone, Mail, Briefcase } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import NewsCard from '@/components/common/NewsCard';
import TestimonialsSection from '@/components/home/TestimonialsSection';

interface PortfolioItem {
  id: string;
  title: string;
  title_ar: string;
  description: string | null;
  description_ar: string | null;
  image_url: string;
}

interface NewsItem {
  id: string;
  title: string;
  title_ar: string;
  summary: string | null;
  summary_ar: string | null;
  source: string;
  image: string | null;
  created_at: string;
  trending: boolean;
  urgent: boolean;
}

const Index = () => {
  const { t, isRTL } = useLanguage();
  const [portfolioItems, setPortfolioItems] = useState<PortfolioItem[]>([]);
  const [newsItems, setNewsItems] = useState<NewsItem[]>([]);

  useEffect(() => {
    const fetchPortfolio = async () => {
      const { data } = await supabase
        .from('portfolio')
        .select('*')
        .eq('published', true)
        .eq('featured', true)
        .order('display_order', { ascending: true })
        .limit(4);
      
      if (data) {
        setPortfolioItems(data);
      }
    };

    const fetchNews = async () => {
      const { data } = await supabase
        .from('news')
        .select('*')
        .eq('published', true)
        .order('created_at', { ascending: false })
        .limit(4);
      
      if (data) {
        setNewsItems(data);
      }
    };

    fetchPortfolio();
    fetchNews();
  }, []);

  // Sample featured tools - 6 tools with compact design
  const featuredTools = [
    {
      id: '1',
      name: 'ChatGPT',
      description: isRTL 
        ? 'نموذج ذكي للمحادثة من OpenAI'
        : 'AI conversational model from OpenAI',
      category: 'chatbot',
      pricing: 'freemium' as const,
      website: 'https://chat.openai.com',
      logo: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=64&h=64&fit=crop&crop=center',
      rating: 4.8,
      users: '100M',
      supportedLanguages: ['English', 'Arabic'],
      features: ['Text Generation', 'Code Writing'],
      country: 'US',
      addedDate: '2024-01-01'
    },
    {
      id: '2',
      name: 'Midjourney',
      description: isRTL
        ? 'أداة توليد الصور الفنية بالذكاء الاصطناعي'
        : 'AI artistic image generation tool',
      category: 'image',
      pricing: 'paid' as const,
      website: 'https://midjourney.com',
      logo: 'https://images.unsplash.com/photo-1633356122102-3fe601e05bd2?w=64&h=64&fit=crop&crop=center',
      rating: 4.7,
      users: '20M',
      supportedLanguages: ['English'],
      features: ['Image Generation', 'Art Creation'],
      country: 'US',
      addedDate: '2024-01-02'
    },
    {
      id: '3',
      name: 'Claude',
      description: isRTL
        ? 'مساعد ذكي من Anthropic للمحادثة والتحليل'
        : 'AI assistant from Anthropic for conversation and analysis',
      category: 'chatbot',
      pricing: 'freemium' as const,
      website: 'https://claude.ai',
      rating: 4.9,
      users: '50M',
      supportedLanguages: ['English', 'Arabic'],
      features: ['Text Analysis', 'Code Review'],
      country: 'US',
      addedDate: '2024-01-03'
    },
    {
      id: '4',
      name: 'Runway ML',
      description: isRTL
        ? 'منصة إنتاج الفيديو بالذكاء الاصطناعي'
        : 'AI video production platform',
      category: 'video',
      pricing: 'freemium' as const,
      website: 'https://runwayml.com',
      rating: 4.6,
      users: '5M',
      supportedLanguages: ['English'],
      features: ['Video Generation', 'AI Editing'],
      country: 'US',
      addedDate: '2024-01-04'
    },
    {
      id: '5',
      name: 'Gemini',
      description: isRTL
        ? 'نموذج ذكاء اصطناعي متعدد الوسائط من Google'
        : 'Multimodal AI model from Google',
      category: 'chatbot',
      pricing: 'freemium' as const,
      website: 'https://gemini.google.com',
      rating: 4.7,
      users: '80M',
      supportedLanguages: ['English', 'Arabic'],
      features: ['Multimodal', 'Code Generation'],
      country: 'US',
      addedDate: '2024-01-05'
    },
    {
      id: '6',
      name: 'DALL-E 3',
      description: isRTL
        ? 'أداة توليد الصور من OpenAI'
        : 'Image generation tool from OpenAI',
      category: 'image',
      pricing: 'paid' as const,
      website: 'https://openai.com/dall-e-3',
      rating: 4.8,
      users: '30M',
      supportedLanguages: ['English'],
      features: ['Image Generation', 'Text-to-Image'],
      country: 'US',
      addedDate: '2024-01-06'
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
    },
    {
      title: isRTL ? 'أخبار مركز الذكاء الاصطناعي' : 'AI Center News',
      description: isRTL ? 'آخر الأخبار والتطورات من مركزنا' : 'Latest news and developments from our center',
      icon: Newspaper,
      href: '/news',
      color: 'bg-cyan-500'
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <HeroSection />

      {/* Announcement Section */}
      <Announcement />

      {/* Featured Tools Section */}
      <section className="py-20 relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary/5 to-transparent pointer-events-none" />
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center mb-14">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
              <Sparkles className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-primary">
                {isRTL ? 'أدوات مختارة' : 'Curated Selection'}
              </span>
            </div>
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

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 md:gap-4 mb-12">
            {featuredTools.map((tool, index) => {
              // Tool category icons
              const getCategoryIcon = (category: string) => {
                switch (category) {
                  case 'chatbot': return '💬';
                  case 'image': return '🎨';
                  case 'video': return '🎬';
                  default: return '🤖';
                }
              };
              
              return (
                <Link 
                  key={tool.id} 
                  to={`/tools/${tool.id}`}
                  className="group relative bg-card/80 backdrop-blur-sm border border-border/50 rounded-2xl p-4 hover:shadow-xl hover:shadow-primary/10 hover:border-primary/40 hover:-translate-y-1 transition-all duration-300 animate-fade-in"
                  style={{ animationDelay: `${index * 0.08}s` }}
                >
                  {/* Glow effect on hover */}
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-primary/0 to-secondary/0 group-hover:from-primary/5 group-hover:to-secondary/5 transition-all duration-300" />
                  
                  <div className="relative z-10">
                    {/* Icon with gradient background */}
                    <div className="w-14 h-14 mx-auto mb-3 rounded-xl bg-gradient-to-br from-primary/20 via-accent/15 to-secondary/20 flex items-center justify-center group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 shadow-sm">
                      <span className="text-2xl">{getCategoryIcon(tool.category)}</span>
                    </div>
                    
                    {/* Tool name */}
                    <h3 className="font-bold text-sm mb-1.5 text-center group-hover:text-primary transition-colors line-clamp-1">
                      {tool.name}
                    </h3>
                    
                    {/* Short description */}
                    <p className="text-xs text-muted-foreground text-center line-clamp-2 mb-3 min-h-[32px]">
                      {tool.description}
                    </p>
                    
                    {/* Rating and pricing */}
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-yellow-500/10">
                        <Star className="h-3 w-3 fill-yellow-500 text-yellow-500" />
                        <span className="font-medium text-yellow-600 dark:text-yellow-400">{tool.rating}</span>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-[10px] font-medium ${
                        tool.pricing === 'freemium'
                          ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400'
                          : 'bg-orange-500/10 text-orange-600 dark:text-orange-400'
                      }`}>
                        {isRTL 
                          ? tool.pricing === 'freemium' ? 'فريميوم' : 'مدفوع'
                          : tool.pricing
                        }
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          <div className="text-center">
            <Link to="/tools">
              <Button className="ai-button-primary group px-8 py-6 text-base">
                {isRTL ? 'عرض جميع الأدوات' : 'View All Tools'}
                <ArrowRight className="h-5 w-5 ml-2 rtl:mr-2 rtl:ml-0 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform duration-200" />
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

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
            {quickLinks.map((link, index) => (
              <Link 
                key={link.href} 
                to={link.href}
                className="ai-card group hover:scale-105 transition-all duration-300 animate-fade-in"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className={`w-12 h-12 rounded-xl ${link.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-200 mx-auto`}>
                  <link.icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="font-semibold text-foreground mb-2 group-hover:text-primary transition-colors duration-200 text-center">
                  {link.title}
                </h3>
                <p className="text-muted-foreground text-sm text-center">
                  {link.description}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* AI News Section */}
      {newsItems.length > 0 && (
        <section className="py-16 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <div className="flex items-center justify-center gap-3 mb-4">
                <Newspaper className="w-8 h-8 text-primary" />
                <h2 className="heading-lg">
                  {isRTL ? 'أخبار الذكاء الاصطناعي' : 'AI News'}
                </h2>
              </div>
              <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                {isRTL 
                  ? 'آخر الأخبار والتطورات في عالم الذكاء الاصطناعي'
                  : 'Latest news and developments in the world of AI'
                }
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {newsItems.map((news, index) => (
                <NewsCard
                  key={news.id}
                  id={news.id}
                  title={isRTL ? news.title_ar : news.title}
                  summary={isRTL ? news.summary_ar : news.summary}
                  image={news.image}
                  source={news.source}
                  category="technology"
                  createdAt={news.created_at}
                  trending={news.trending}
                  urgent={news.urgent}
                  isRTL={isRTL}
                  variant="default"
                  className="animate-fade-in"
                />
              ))}
            </div>

            <div className="text-center">
              <Link to="/news">
                <Button className="ai-button-primary group">
                  {isRTL ? 'عرض جميع الأخبار' : 'View All News'}
                  <ArrowRight className="h-4 w-4 ml-2 rtl:mr-2 rtl:ml-0 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform duration-200" />
                </Button>
              </Link>
            </div>
          </div>
        </section>
      )}


      {/* Goal Section with Contact Info */}
      <section className="py-12 bg-gradient-to-br from-primary/5 to-secondary/5">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6 bg-card/80 backdrop-blur-sm border border-primary/10 rounded-2xl p-6 md:p-8">
              {/* Goal Text */}
              <div className="flex-1 text-center md:text-right">
                <p className="text-lg md:text-xl font-semibold text-foreground">
                  <span className="text-primary">{isRTL ? 'هدفنا:' : 'Our Goal:'}</span>{' '}
                  {isRTL 
                    ? 'نساعدك تختصر الوقت والجهد، وتحقق أقصى استفادة من أدوات الذكاء الاصطناعي.'
                    : 'We help you save time and effort, and get the most out of AI tools.'
                  }
                </p>
              </div>
              
              {/* Contact & Portfolio Links */}
              <div className="flex flex-wrap items-center justify-center gap-3">
                <Link 
                  to="/portfolio"
                  className="flex items-center gap-2 px-5 py-3 bg-primary/10 hover:bg-primary/20 border border-primary/30 rounded-full transition-all group"
                >
                  <Briefcase className="h-5 w-5 text-primary" />
                  <span className="text-sm font-medium text-foreground">Portfolio</span>
                </Link>
                <a 
                  href="tel:+967770336665"
                  className="flex items-center gap-2 px-5 py-3 bg-green-500/10 hover:bg-green-500/20 border border-green-500/30 rounded-full transition-all"
                >
                  <Phone className="h-5 w-5 text-green-500" />
                  <span className="text-sm font-medium text-foreground" dir="ltr">+967-770336665</span>
                </a>
                <a 
                  href="mailto:info@aihubnm.com"
                  className="flex items-center gap-2 px-5 py-3 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 rounded-full transition-all"
                >
                  <Mail className="h-5 w-5 text-blue-500" />
                  <span className="text-sm font-medium text-foreground">info@aihubnm.com</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Vision & Mission Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              {/* Vision */}
              <div className="ai-card p-8 bg-background/80 backdrop-blur-sm border border-primary/10">
                <div className="text-center mb-6">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <div className="text-2xl">🎯</div>
                  </div>
                  <h3 className="heading-md text-primary mb-4">
                    {isRTL ? 'الرؤيـــة' : 'Vision'}
                  </h3>
                </div>
                <p className="text-foreground leading-relaxed text-center">
                  {isRTL 
                    ? 'أن نكون قوة رائدة في تشكيل مستقبل الذكاء الاصطناعي في الوطن العربي من خلال تمكين الأفراد والمؤسسات على الاستفادة من إمكاناته في إحداث تغيير إيجابي.'
                    : 'To be a leading force in shaping the future of AI in the Arab world by empowering individuals and institutions to harness its potential for positive change.'
                  }
                </p>
              </div>

              {/* Mission */}
              <div className="ai-card p-8 bg-background/80 backdrop-blur-sm border border-primary/10">
                <div className="text-center mb-6">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <div className="text-2xl">🚀</div>
                  </div>
                  <h3 className="heading-md text-primary mb-4">
                    {isRTL ? 'الرســـالة' : 'Mission'}
                  </h3>
                </div>
                <div className="space-y-4">
                  <p className="text-foreground leading-relaxed text-center mb-4">
                    {isRTL 
                      ? 'ملتزمون بتقديم حلول ذكاء اصطناعي مبتكرة ومخصصة تتناول التحديات الواقعية. تتمثل مهمتنا في:'
                      : 'Committed to delivering innovative and customized AI solutions that address real challenges. Our mission includes:'
                    }
                  </p>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-1">•</span>
                      <span>{isRTL ? 'تصميم وتطوير تطبيقات ذكاء اصطناعي متطورة' : 'Design and develop advanced AI applications'}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-1">•</span>
                      <span>{isRTL ? 'تقديم خدمات استشارية متخصصة في مجال الذكاء الاصطناعي' : 'Provide specialized AI consulting services'}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-1">•</span>
                      <span>{isRTL ? 'تقديم برامج تدريبية في الذكاء الاصطناعي' : 'Deliver AI training programs'}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-1">•</span>
                      <span>{isRTL ? 'تعزيز تطوير الذكاء الاصطناعي المسؤول' : 'Promote responsible AI development'}</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Training Courses Section */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="heading-lg mb-4">
              {isRTL ? 'الدورات التدريبية' : 'Training Courses'}
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              {isRTL 
                ? 'طور مهاراتك في الذكاء الاصطناعي مع دوراتنا التدريبية المتخصصة'
                : 'Develop your AI skills with our specialized training courses'
              }
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[
              {
                title: 'التسويق الرقمي باستخدام الذكاء الاصطناعي',
                description: 'تعلم استراتيجيات التسويق المتقدمة',
                icon: '🎯',
                duration: '8 أسابيع'
              },
              {
                title: 'التصميم باستخدام الذكاء الاصطناعي',
                description: 'أدوات التصميم الذكية والإبداعية',
                icon: '🎨',
                duration: '6 أسابيع'
              },
              {
                title: 'البرمجة والتطوير بالذكاء الاصطناعي',
                description: 'تسريع عملية التطوير بأدوات الذكاء الاصطناعي',
                icon: '💻',
                duration: '12 أسبوع'
              },
              {
                title: 'إدارة المشاريع بالذكاء الاصطناعي',
                description: 'أدوات إدارة ذكية لمشاريع أكثر كفاءة',
                icon: '📊',
                duration: '8 أسابيع'
              }
            ].map((course, index) => (
              <div key={index} className="ai-card group hover:scale-105 transition-all duration-300">
                <div className="text-4xl mb-4 text-center">{course.icon}</div>
                <h3 className="font-semibold text-foreground mb-2 group-hover:text-primary transition-colors text-center">
                  {course.title}
                </h3>
                <p className="text-muted-foreground text-sm mb-3 text-center">
                  {course.description}
                </p>
                <div className="flex items-center justify-center gap-4">
                  <span className="text-xs text-primary font-medium">{course.duration}</span>
                  <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">متاح</span>
                </div>
              </div>
            ))}
          </div>
          
          <div className="text-center">
            <Link to="/courses">
              <Button className="ai-button-primary group">
                {isRTL ? 'عرض جميع الدورات' : 'View All Courses'}
                <ArrowRight className="h-4 w-4 ml-2 rtl:mr-2 rtl:ml-0 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform duration-200" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Training Gallery Section */}
      <section className="py-16 bg-gradient-to-br from-primary/5 to-secondary/5">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="heading-lg mb-4">
              {isRTL ? 'معرض الدورات التدريبية' : 'Training Gallery'}
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              {isRTL 
                ? 'لحظات من دوراتنا التدريبية وإنجازات متدربينا'
                : 'Moments from our training courses and achievements of our trainees'
              }
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[
              {
                url: '/training/training-class.jpg',
                title: 'جلسة تدريبية تفاعلية',
                description: 'متدربون يتعلمون تطبيقات الذكاء الاصطناعي'
              },
              {
                url: '/training/training-certificates-1.jpg',
                title: 'حفل تخرج',
                description: 'توزيع الشهادات للمتدربين المتميزين'
              },
              {
                url: '/training/training-lecture-1.jpg',
                title: 'محاضرة تفاعلية',
                description: 'جلسة تدريبية عملية في الذكاء الاصطناعي'
              },
              {
                url: '/training/training-group-1.jpg',
                title: 'فريق المتدربين',
                description: 'مجموعة من المتدربين المتميزين'
              }
            ].map((image, index) => (
              <div key={index} className="ai-card overflow-hidden group hover:scale-105 transition-all duration-300 animate-fade-in" style={{ animationDelay: `${index * 0.1}s` }}>
                <div className="relative h-48 overflow-hidden">
                  <img 
                    src={image.url} 
                    alt={image.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-foreground mb-2 group-hover:text-primary transition-colors">
                    {image.title}
                  </h3>
                  <p className="text-muted-foreground text-sm">
                    {image.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center">
            <Link to="/gallery">
              <Button className="ai-button-primary group">
                {isRTL ? 'عرض جميع الصور' : 'View All Photos'}
                <ArrowRight className="h-4 w-4 ml-2 rtl:mr-2 rtl:ml-0 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform duration-200" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Our Works - Portfolio Section */}
      {portfolioItems.length > 0 && (
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <div className="flex items-center justify-center gap-3 mb-4">
                <Palette className="w-8 h-8 text-primary" />
                <h2 className="heading-lg">
                  {isRTL ? 'من أعمالنا' : 'Our Works'}
                </h2>
              </div>
              <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                {isRTL 
                  ? 'نماذج من تصاميم الإنفوجرافيك الاحترافية التي نفذناها'
                  : 'Samples of professional infographic designs we have created'
                }
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {portfolioItems.map((item, index) => (
                <div 
                  key={item.id}
                  className="ai-card overflow-hidden group hover:scale-105 transition-all duration-300 animate-fade-in"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="relative h-48 overflow-hidden">
                    <img 
                      src={item.image_url} 
                      alt={isRTL ? item.title_ar : item.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold text-foreground mb-2 group-hover:text-primary transition-colors text-sm">
                      {isRTL ? item.title_ar : item.title}
                    </h3>
                  </div>
                </div>
              ))}
            </div>

            <div className="text-center">
              <Link to="/services">
                <Button className="ai-button-primary group">
                  {isRTL ? 'عرض جميع الأعمال' : 'View All Works'}
                  <ArrowRight className="h-4 w-4 ml-2 rtl:mr-2 rtl:ml-0 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform duration-200" />
                </Button>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Consulting Services Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="heading-lg mb-4">
              {isRTL ? 'خدمات مركز الذكاء الاصطناعي الاستشارية' : 'AI Center Consulting Services'}
            </h2>
            <p className="text-muted-foreground text-lg max-w-3xl mx-auto">
              {isRTL 
                ? 'يقدم المركز العربي للذكاء الاصطناعي AI HUB خدمات استشارية في تقنية الذكاء الاصطناعي على تحسين أداء شركتكم ومؤسساتكم وتعزيز قابليتها للتوسع وقدرتها التنافسية عن طريق تمكين أحدث تقنيات الذكاء الاصطناعي'
                : 'AI HUB provides AI technology consulting services to improve your company\'s performance and enhance its scalability and competitiveness through the latest AI technologies'
              }
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            {[
              {
                title: isRTL ? 'تطوير استراتيجية للذكاء الاصطناعي' : 'AI Strategy Development',
                description: isRTL ? 'وضع استراتيجيات شاملة وتحديد الأهداف الرئيسية' : 'Comprehensive strategies and key objectives definition',
                icon: '📋'
              },
              {
                title: isRTL ? 'تحليل وتجميع البيانات' : 'Data Analysis & Preparation',
                description: isRTL ? 'تحليل وتحضير البيانات لتطبيقات الذكاء الاصطناعي' : 'Data analysis and preparation for AI applications',
                icon: '📊'
              },
              {
                title: isRTL ? 'تنفيذ نماذج الذكاء الاصطناعي' : 'AI Model Implementation',
                description: isRTL ? 'اختيار وتنفيذ النماذج الأكثر ملاءمة لأهدافكم' : 'Selection and implementation of the most suitable models',
                icon: '🤖'
              },
              {
                title: isRTL ? 'تقييم المخاطر والمراقبة' : 'Risk Assessment & Monitoring',
                description: isRTL ? 'تقييم شامل للمخاطر ومراقبة الأداء' : 'Comprehensive risk assessment and performance monitoring',
                icon: '🛡️'
              },
              {
                title: isRTL ? 'بناء فريق الخبراء' : 'Expert Team Building',
                description: isRTL ? 'تكوين فرق متخصصة من خبراء الذكاء الاصطناعي' : 'Building specialized AI expert teams',
                icon: '👥'
              },
              {
                title: isRTL ? 'معالجة اللغة الطبيعية' : 'Natural Language Processing',
                description: isRTL ? 'حلول متقدمة في مجال معالجة اللغة الطبيعية' : 'Advanced NLP solutions and services',
                icon: '💬'
              }
            ].map((service, index) => (
              <div key={index} className="ai-card group hover:scale-105 transition-all duration-300 text-center">
                <div className="text-4xl mb-4">{service.icon}</div>
                <h3 className="font-semibold text-foreground mb-2 group-hover:text-primary transition-colors">
                  {service.title}
                </h3>
                <p className="text-muted-foreground text-sm">
                  {service.description}
                </p>
              </div>
            ))}
          </div>

          <div className="text-center">
            <Link to="/services">
              <Button className="ai-button-primary group">
                {isRTL ? 'عرض جميع الخدمات الاستشارية' : 'View All Consulting Services'}
                <ArrowRight className="h-4 w-4 ml-2 rtl:mr-2 rtl:ml-0 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform duration-200" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Automation Overview Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="heading-lg mb-6">
              {isRTL ? 'شركاء النجاح في الأتمتة ووكلاء الذكاء الاصطناعي' : 'Success Partners in Automation and AI Agents'}
            </h2>
            <p className="text-muted-foreground text-lg mb-8 leading-relaxed">
              {isRTL 
                ? 'في عصر الإنتاجية الجديدة، يتم دمج خوارزميات الذكاء الاصطناعي مع آليات الأتمتة الذكية لتنفيذ مهام متكررة وتحليل البيانات واتخاذ قرارات شبه ذاتية، مما يحرر الأفراد للتركيز على الإبداع والابتكار.'
                : 'In the new productivity era, AI algorithms are integrated with smart automation mechanisms to execute repetitive tasks, analyze data, and make semi-autonomous decisions, freeing individuals to focus on creativity and innovation.'
              }
            </p>
            
            <div className="ai-card p-8 bg-gradient-to-br from-primary/5 to-secondary/5 border border-primary/10 mb-12">
              <h3 className="text-2xl font-bold mb-4">
                {isRTL ? 'ما هو AI Automation؟' : 'What is AI Automation?'}
              </h3>
              <p className="text-muted-foreground leading-relaxed mb-4">
                {isRTL 
                  ? 'يقوم AI Automation بالمزج بين الذكاء الاصطناعي والأتمتة لتحقيق عمليات ذكية ذاتية التكيف. لا يقتصر الأمر على تنفيذ تعليمات برمجية محددة مسبقاً، بل يتضمن قدرة النظام على التعلم والتحسين المستمر.'
                  : 'AI Automation combines artificial intelligence with automation to achieve smart, self-adaptive operations. It goes beyond executing pre-defined programming instructions to include the system\'s ability to learn and continuously improve.'
                }
              </p>
              <p className="text-muted-foreground leading-relaxed">
                {isRTL 
                  ? 'تختلف عن الأتمتة التقليدية في أنها لا تتبع منطقاً صلباً، بل تعتمد على المرونة والتعلم والتكيف مع السيناريوهات المختلفة.'
                  : 'It differs from traditional automation by not following rigid logic, instead relying on flexibility, learning, and adaptation to different scenarios.'
                }
              </p>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/automation">
                <Button className="ai-button-primary text-lg px-8 py-4 group">
                  {isRTL ? 'استكشف الأتمتة' : 'Explore Automation'}
                  <ArrowRight className="w-5 h-5 ml-2 rtl:mr-2 rtl:ml-0 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform duration-200" />
                </Button>
              </Link>
              <Link to="/ai-agents">
                <Button variant="outline" className="text-lg px-8 py-4 group">
                  {isRTL ? 'وكلاء الذكاء الاصطناعي' : 'AI Agents'}
                  <ArrowRight className="w-5 h-5 ml-2 rtl:mr-2 rtl:ml-0 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform duration-200" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <TestimonialsSection />
    </div>
  );
};

export default Index;
