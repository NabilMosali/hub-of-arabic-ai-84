import React, { useEffect, useState } from 'react';
import HeroSection from '@/components/common/HeroSection';
import AIToolCard from '@/components/common/AIToolCard';

import Announcement from '@/components/common/Announcement';
import PopulateDatabase from '@/components/PopulateDatabase';
import { useLanguage } from '@/contexts/LanguageContext';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowRight, TrendingUp, BookOpen, Video, Zap, Newspaper, Sparkles, Star, Palette, Phone, Mail, Briefcase, Bot, Image as ImageIcon, Code, Music, GraduationCap, Download, Globe, Shield, Search, Eye } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import NewsCard from '@/components/common/NewsCard';
import VideoShowcase from '@/components/home/VideoShowcase';
import blackFridayAd from '@/assets/black-friday-claude.jpg.asset.json';
import AnnouncementsSection from '@/components/home/AnnouncementsSection';
import ClaudeStarIcon from '@/components/claude-guide/ClaudeStarIcon';
import { shortcutStyles } from '@/components/claude-guide/styles';
import { ExternalLink } from 'lucide-react';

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

interface FeaturedTool {
  id: string;
  name: string;
  name_ar: string;
  description_ar: string;
  category: string;
  image: string | null;
  website: string;
  pricing: string;
  rating: number | null;
}

const Index = () => {
  const { t, isRTL } = useLanguage();
  const [portfolioItems, setPortfolioItems] = useState<PortfolioItem[]>([]);
  const [newsItems, setNewsItems] = useState<NewsItem[]>([]);
  const [featuredTools, setFeaturedTools] = useState<FeaturedTool[]>([]);
  const [lessons, setLessons] = useState<any[]>([]);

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

    const fetchFeaturedTools = async () => {
      const { data } = await supabase
        .from('ai_tools')
        .select('id, name, name_ar, description_ar, category, image, website, pricing, rating')
        .eq('featured', true)
        .limit(6);
      
      if (data) {
        setFeaturedTools(data);
      }
    };

    const fetchLessons = async () => {
      const { data } = await supabase
        .from('n8n_lessons')
        .select('*')
        .order('display_order', { ascending: true })
        .limit(4);
      if (data) setLessons(data);
    };

    fetchPortfolio();
    fetchNews();
    fetchFeaturedTools();
    fetchLessons();
  }, []);

  // Get tool logo from website or image
  const getToolLogo = (tool: FeaturedTool) => {
    if (tool.image && tool.image !== '/placeholder.svg') {
      return tool.image;
    }
    try {
      const domain = new URL(tool.website).hostname;
      return `https://logo.clearbit.com/${domain}`;
    } catch {
      return `https://www.google.com/s2/favicons?domain=${tool.website}&sz=128`;
    }
  };

  // Get category icon based on category
  const getCategoryIcon = (category: string) => {
    const lowerCat = category.toLowerCase();
    if (lowerCat.includes('chatbot') || lowerCat.includes('محادثة') || lowerCat.includes('روبوت')) return Bot;
    if (lowerCat.includes('image') || lowerCat.includes('صور')) return ImageIcon;
    if (lowerCat.includes('video') || lowerCat.includes('فيديو')) return Video;
    if (lowerCat.includes('code') || lowerCat.includes('برمجة')) return Code;
    if (lowerCat.includes('audio') || lowerCat.includes('صوت') || lowerCat.includes('موسيقى')) return Music;
    if (lowerCat.includes('design') || lowerCat.includes('تصميم')) return Palette;
    return Zap;
  };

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
      title: isRTL ? 'دروس وشروحات' : 'Tutorials & Guides',
      description: isRTL ? 'دروس تعليمية شاملة في الذكاء الاصطناعي والأتمتة' : 'Comprehensive AI & automation tutorials',
      icon: GraduationCap,
      href: '/blog#lessons',
      color: 'bg-amber-500'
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

      {/* Wakil AI HUB Shortcut */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <Link to="/wakil" className="block group">
            <div className="relative overflow-hidden rounded-3xl border border-primary/30 bg-gradient-to-br from-primary/10 via-card to-accent/10 p-8 md:p-12 transition-all duration-300 hover:shadow-xl hover:shadow-primary/10 hover:border-primary/50">
              <div className="flex flex-col md:flex-row items-center gap-8">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shrink-0">
                  <Bot className="h-10 w-10 text-primary-foreground" />
                </div>
                <div className="flex-1 text-center md:text-start">
                  <Badge className="mb-3 bg-primary/10 text-primary border-primary/20">
                    <Sparkles className="h-3 w-3 mr-1 rtl:ml-1 rtl:mr-0" />
                    {isRTL ? 'خدمة جديدة' : 'New Service'}
                  </Badge>
                  <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-2 group-hover:text-primary transition-colors">
                    {isRTL ? 'وكيل AI HUB — كل أدوات الذكاء الاصطناعي في مكان واحد' : 'Wakil AI HUB — All AI tools in one place'}
                  </h2>
                  <p className="text-muted-foreground max-w-2xl">
                    {isRTL
                      ? 'منصة عربية موحدة: نصوص، صور، فيديو، صوت، مستندات، تسويق، ووكلاء ذكيون ينفذون مهامك عنك.'
                      : 'A unified Arabic platform: text, image, video, voice, documents, marketing, and smart agents that work for you.'}
                  </p>
                </div>
                <Button size="lg" className="ai-button-primary shrink-0 group-hover:scale-105 transition-transform">
                  {isRTL ? 'اكتشف المنصة' : 'Discover the Platform'}
                  <ArrowRight className="h-4 w-4 ml-2 rtl:mr-2 rtl:ml-0" />
                </Button>
              </div>
            </div>
          </Link>
        </div>
      </section>

      {/* Claude Code learning shortcut */}
      <section className="py-12 claude-shortcut">
        <style>{shortcutStyles}</style>
        <div className="container mx-auto px-4">
          <a href="/claude" target="_blank" rel="noopener noreferrer" className="block group">
            <div className="cg-short-card relative overflow-hidden rounded-3xl border p-8 md:p-12 transition-all duration-300">
              <div className="flex flex-col md:flex-row items-center gap-8">
                <div className="cg-short-tile w-20 h-20 rounded-2xl flex items-center justify-center shrink-0">
                  <ClaudeStarIcon className="h-10 w-10" />
                </div>
                <div className="flex-1 text-center md:text-start">
                  <Badge className="cg-short-badge mb-3">{isRTL ? 'دليل جديد' : 'New Guide'}</Badge>
                  <h2 className="text-2xl md:text-3xl font-bold mb-2">{isRTL ? 'تعلّم Claude Code بالعربي' : 'Learn Claude Code in Arabic'}</h2>
                  <p className="cg-short-muted max-w-2xl">{isRTL ? 'وحدات تفاعلية، محاكي طرفية، مولّد CLAUDE.md واختبار مستوى — مجاناً.' : 'Interactive modules, a terminal simulator, a CLAUDE.md builder, and a level quiz — free.'}</p>
                </div>
                <span className="cg-short-cta inline-flex items-center justify-center gap-2 rounded-md px-8 py-3 text-sm font-medium shrink-0">
                  {isRTL ? 'افتح الدليل' : 'Open Guide'}<ExternalLink className="h-4 w-4" />
                </span>
              </div>
            </div>
          </a>
        </div>
      </section>

      <VideoShowcase />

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
              const CategoryIcon = getCategoryIcon(tool.category);
              const toolLogo = getToolLogo(tool);
              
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
                    {/* Tool logo */}
                    <div className="w-14 h-14 mx-auto mb-3 rounded-xl bg-gradient-to-br from-primary/10 via-accent/5 to-secondary/10 flex items-center justify-center group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 shadow-sm overflow-hidden">
                      <img 
                        src={toolLogo} 
                        alt={tool.name}
                        className="w-10 h-10 object-contain"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.style.display = 'none';
                          target.parentElement!.innerHTML = `<span class="text-primary"><svg class="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg></span>`;
                        }}
                      />
                    </div>
                    
                    {/* Tool name */}
                    <h3 className="font-bold text-sm mb-1.5 text-center group-hover:text-primary transition-colors line-clamp-1">
                      {isRTL ? tool.name_ar : tool.name}
                    </h3>
                    
                    {/* Short description */}
                    <p className="text-xs text-muted-foreground text-center line-clamp-2 mb-3 min-h-[32px]">
                      {tool.description_ar}
                    </p>
                    
                    {/* Rating and pricing */}
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-yellow-500/10">
                        <Star className="h-3 w-3 fill-yellow-500 text-yellow-500" />
                        <span className="font-medium text-yellow-600 dark:text-yellow-400">{tool.rating || 4.5}</span>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-[10px] font-medium ${
                        tool.pricing?.toLowerCase().includes('free')
                          ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400'
                          : 'bg-orange-500/10 text-orange-600 dark:text-orange-400'
                      }`}>
                        {isRTL 
                          ? tool.pricing?.toLowerCase().includes('free') ? 'فريميوم' : 'مدفوع'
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

      <section className="py-16 bg-gradient-to-br from-purple-500/5 via-primary/5 to-pink-500/5">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-10">
              <Badge className="mb-4 bg-purple-500/10 text-purple-500 border-purple-500/20 text-sm px-4 py-1">
                <Bot className="h-4 w-4 mr-2" />
                {isRTL ? 'جديد - منصة وكلاء الذكاء الاصطناعي' : 'New - AI Agents Platform'}
              </Badge>
              <h2 className="heading-lg mb-4">
                {isRTL ? 'ابنِ وكيل ذكاء اصطناعي لعملك' : 'Build an AI Agent for Your Business'}
              </h2>
              <p className="text-muted-foreground text-lg max-w-3xl mx-auto mb-8">
                {isRTL 
                  ? 'أنشئ وكلاء ذكاء اصطناعي للرد على العملاء، جمع البيانات، تشغيل الأتمتة، والنشر عبر الموقع وواتساب وتيليجرام'
                  : 'Create AI agents to respond to customers, collect data, run automations, and deploy across website, WhatsApp, and Telegram'}
              </p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
              {[
                { icon: '🤖', title: isRTL ? 'دعم العملاء' : 'Customer Support' },
                { icon: '📈', title: isRTL ? 'توليد العملاء' : 'Lead Generation' },
                { icon: '🛒', title: isRTL ? 'مساعد التسوق' : 'Shopping Assistant' },
                { icon: '📅', title: isRTL ? 'حجز المواعيد' : 'Appointment Booking' },
              ].map((item, i) => (
                <div key={i} className="ai-card text-center p-4 hover:scale-105 transition-transform">
                  <div className="text-3xl mb-2">{item.icon}</div>
                  <p className="font-medium text-sm">{item.title}</p>
                </div>
              ))}
            </div>
            <div className="text-center">
              <Link to="/ai-agents-platform">
                <Button className="ai-button-primary text-lg px-8 py-4 group bg-gradient-to-r from-purple-600 to-primary">
                  <Bot className="h-5 w-5 mr-2" />
                  {isRTL ? 'ابدأ بناء وكيلك الذكي' : 'Start Building Your AI Agent'}
                  <ArrowRight className="w-5 h-5 ml-2 rtl:mr-2 rtl:ml-0 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform duration-200" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-gradient-to-br from-pink-500/5 via-purple-500/5 to-primary/5">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-8">
              <Badge className="mb-4 px-4 py-2 bg-primary/10 text-primary border-primary/20">
                <Sparkles className="h-4 w-4 ml-1" />
                {isRTL ? 'أدوات تسويق ذكية مجانية' : 'Free Marketing Intelligence Tools'}
              </Badge>
              <h2 className="heading-lg mb-2">{isRTL ? 'منصة التسويق الذكي' : 'Marketing Intelligence Platform'}</h2>
              <p className="text-muted-foreground">{isRTL ? 'حلل، خطط، ونفّذ حملاتك التسويقية باحترافية' : 'Analyze, plan, and execute your marketing campaigns professionally'}</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Link to="/website-analyzer" className="block">
                <Card className="h-full p-6 border-2 hover:border-primary/40 transition-all group cursor-pointer">
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <Globe className="h-7 w-7 text-white" />
                  </div>
                  <Badge className="mb-2 bg-primary/10 text-primary">{isRTL ? 'أداة مجانية' : 'Free Tool'}</Badge>
                  <h3 className="text-xl font-bold mb-2">{isRTL ? 'محلل ظهور الموقع في AI' : 'AI Visibility Analyzer'}</h3>
                  <p className="text-muted-foreground text-sm mb-4">{isRTL ? 'تحليل SEO • AEO • GEO • E-E-A-T' : 'SEO • AEO • GEO • E-E-A-T Analysis'}</p>
                  <Button className="ai-button-primary w-full">{isRTL ? 'جرّب الآن' : 'Try Now'} <ArrowRight className="h-4 w-4 mr-2" /></Button>
                </Card>
              </Link>
              <Link to="/social-media-analyzer" className="block">
                <Card className="h-full p-6 border-2 hover:border-pink-500/40 transition-all group cursor-pointer">
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-pink-500 to-rose-500 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <TrendingUp className="h-7 w-7 text-white" />
                  </div>
                  <Badge className="mb-2 bg-pink-500/10 text-pink-600">{isRTL ? 'جديد 🔥' : 'New 🔥'}</Badge>
                  <h3 className="text-xl font-bold mb-2">{isRTL ? 'محلل السوشيال ميديا' : 'Social Media Intelligence'}</h3>
                  <p className="text-muted-foreground text-sm mb-4">{isRTL ? 'تحليل التفاعل • الجمهور • المنافسة' : 'Engagement • Audience • Competition'}</p>
                  <Button className="w-full bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white">{isRTL ? 'جرّب الآن' : 'Try Now'} <ArrowRight className="h-4 w-4 mr-2" /></Button>
                </Card>
              </Link>
              <Link to="/media-buyer" className="block">
                <Card className="h-full p-6 border-2 hover:border-orange-500/40 transition-all group cursor-pointer">
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-orange-500 to-yellow-500 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <Briefcase className="h-7 w-7 text-white" />
                  </div>
                  <Badge className="mb-2 bg-orange-500/10 text-orange-600">{isRTL ? 'جديد 🔥' : 'New 🔥'}</Badge>
                  <h3 className="text-xl font-bold mb-2">{isRTL ? 'AI Media Buyer' : 'AI Media Buyer'}</h3>
                  <p className="text-muted-foreground text-sm mb-4">{isRTL ? 'تخطيط الحملات • الميزانية • الأداء' : 'Campaign Planning • Budget • Performance'}</p>
                  <Button className="w-full bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 text-white">{isRTL ? 'خطط حملتك' : 'Plan Campaign'} <ArrowRight className="h-4 w-4 mr-2" /></Button>
                </Card>
              </Link>
            </div>
          </div>
        </div>
      </section>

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


      <AnnouncementsSection />

      <section className="py-12 bg-gradient-to-br from-primary/5 to-secondary/5">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="flex flex-col items-center gap-6 bg-card/80 backdrop-blur-sm border border-primary/10 rounded-2xl p-6 md:p-8">
              {/* Goal Text */}
              <div className="text-center">
                <p className="text-lg md:text-xl font-semibold text-foreground">
                  <span className="text-primary">{isRTL ? '💡 هدفنا:' : '💡 Our Goal:'}</span>{' '}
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
                  className="flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-white rounded-full transition-all shadow-lg"
                >
                  <Briefcase className="h-5 w-5" />
                  <span className="text-sm font-medium">Portfolio</span>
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

    </div>
  );
};

export default Index;
