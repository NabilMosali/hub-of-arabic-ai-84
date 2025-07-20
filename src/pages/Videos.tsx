import React, { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Play, Clock, Eye, ThumbsUp, User, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

const Videos = () => {
  const { t } = useLanguage();
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('');

  useEffect(() => {
    fetchVideos();
  }, []);

  const fetchVideos = async () => {
    try {
      const { data, error } = await supabase
        .from('videos')
        .select('*')
        .eq('published', true)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setVideos(data || []);
    } catch (error) {
      console.error('Error fetching videos:', error);
    } finally {
      setLoading(false);
    }
  };

  const mockVideos = [
    {
      id: 1,
      title: {
        ar: 'شرح شامل لـ ChatGPT للمبتدئين',
        en: 'Complete ChatGPT Guide for Beginners'
      },
      description: {
        ar: 'تعلم كيفية استخدام ChatGPT من الصفر حتى الاحتراف مع أمثلة عملية وتطبيقات متقدمة.',
        en: 'Learn how to use ChatGPT from scratch to professional level with practical examples and advanced applications.'
      },
      duration: '25:30',
      views: '15.2K',
      likes: '1.2K',
      author: 'نبيل موصلي',
      date: '2024-01-20',
      category: {
        ar: 'تعليمي',
        en: 'Educational'
      },
      thumbnail: '/api/placeholder/400/250',
      featured: true
    },
    {
      id: 2,
      title: {
        ar: 'مقارنة بين نماذج الذكاء الاصطناعي المختلفة',
        en: 'Comparison Between Different AI Models'
      },
      description: {
        ar: 'مقارنة تفصيلية بين GPT-4، Claude، Gemini وأهم نماذج الذكاء الاصطناعي المتاحة حالياً.',
        en: 'Detailed comparison between GPT-4, Claude, Gemini and the most important AI models currently available.'
      },
      duration: '18:45',
      views: '8.7K',
      likes: '654',
      author: 'نبيل موصلي',
      date: '2024-01-18',
      category: {
        ar: 'مقارنات',
        en: 'Comparisons'
      },
      thumbnail: '/api/placeholder/400/250',
      featured: false
    },
    {
      id: 3,
      title: {
        ar: 'كيفية إنشاء تطبيق ذكي باستخدام الذكاء الاصطناعي',
        en: 'How to Build a Smart App Using AI'
      },
      description: {
        ar: 'خطوات عملية لبناء تطبيق ذكي من الصفر باستخدام أدوات الذكاء الاصطناعي الحديثة.',
        en: 'Practical steps to build a smart application from scratch using modern AI tools.'
      },
      duration: '42:15',
      views: '12.3K',
      likes: '985',
      author: 'نبيل موصلي',
      date: '2024-01-15',
      category: {
        ar: 'تطوير',
        en: 'Development'
      },
      thumbnail: '/api/placeholder/400/250',
      featured: true
    },
    {
      id: 4,
      title: {
        ar: 'أفضل أدوات الذكاء الاصطناعي لعام 2024',
        en: 'Best AI Tools for 2024'
      },
      description: {
        ar: 'استعراض شامل لأفضل أدوات الذكاء الاصطناعي المتاحة في 2024 مع تقييمات وتوصيات.',
        en: 'Comprehensive review of the best AI tools available in 2024 with ratings and recommendations.'
      },
      duration: '32:20',
      views: '20.1K',
      likes: '1.8K',
      author: 'نبيل موصلي',
      date: '2024-01-12',
      category: {
        ar: 'مراجعات',
        en: 'Reviews'
      },
      thumbnail: '/api/placeholder/400/250',
      featured: false
    },
    {
      id: 5,
      title: {
        ar: 'مستقبل الذكاء الاصطناعي والتحديات المقبلة',
        en: 'Future of AI and Upcoming Challenges'
      },
      description: {
        ar: 'نظرة عميقة على مستقبل تقنيات الذكاء الاصطناعي والتحديات التي نواجهها في السنوات القادمة.',
        en: 'Deep look at the future of AI technologies and challenges we face in the coming years.'
      },
      duration: '28:55',
      views: '9.4K',
      likes: '723',
      author: 'نبيل موصلي',
      date: '2024-01-10',
      category: {
        ar: 'تحليلات',
        en: 'Analysis'
      },
      thumbnail: '/api/placeholder/400/250',
      featured: false
    },
    {
      id: 6,
      title: {
        ar: 'استخدام الذكاء الاصطناعي في الأعمال التجارية',
        en: 'Using AI in Business'
      },
      description: {
        ar: 'كيفية تطبيق تقنيات الذكاء الاصطناعي في الأعمال التجارية لزيادة الكفاءة والأرباح.',
        en: 'How to apply AI technologies in business to increase efficiency and profits.'
      },
      duration: '35:10',
      views: '11.8K',
      likes: '891',
      author: 'نبيل موصلي',
      date: '2024-01-08',
      category: {
        ar: 'أعمال',
        en: 'Business'
      },
      thumbnail: '/api/placeholder/400/250',
      featured: false
    }
  ];

  const displayVideos = videos.length > 0 ? videos : mockVideos;
  const featuredVideos = displayVideos.filter(video => video.featured);

  const categories = [
    { ar: 'جميع الفيديوهات', en: 'All Videos' },
    { ar: 'تعليمي', en: 'Educational' },
    { ar: 'مقارنات', en: 'Comparisons' },
    { ar: 'تطوير', en: 'Development' },
    { ar: 'مراجعات', en: 'Reviews' },
    { ar: 'تحليلات', en: 'Analysis' },
    { ar: 'أعمال', en: 'Business' }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">جاري تحميل الفيديوهات...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="py-24 bg-gradient-to-br from-red-500/20 to-orange-500/20">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-4xl md:text-6xl font-bold gradient-text mb-6">
              مركز فيديوهات الذكاء الاصطناعي
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-8">
              تعلم الذكاء الاصطناعي من خلال فيديوهات تعليمية باللغة العربية
            </p>
          </div>
        </div>
      </section>

      {/* Categories Filter */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap gap-2 justify-center mb-12">
            {categories.map((category, index) => (
              <Button
                key={index}
                variant={index === 0 ? "default" : "outline"}
                className="ai-button-secondary"
              >
                {category.ar}
              </Button>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Videos */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold mb-8 text-center">الفيديوهات المميزة</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-16">
            {featuredVideos.map((video) => (
              <Card key={video.id} className="ai-card group cursor-pointer overflow-hidden">
                <div className="relative">
                  <div className="aspect-video bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                    <div className="bg-white/90 backdrop-blur-sm rounded-full p-4 group-hover:scale-110 transition-transform">
                      <Play className="h-8 w-8 text-primary" />
                    </div>
                  </div>
                  <div className="absolute top-4 right-4">
                    <Badge className="bg-red-500 text-white">مميز</Badge>
                  </div>
                  <div className="absolute bottom-4 right-4 bg-black/80 text-white px-2 py-1 rounded text-sm">
                    {video.duration}
                  </div>
                </div>
                <CardHeader>
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="secondary">{video.category.ar}</Badge>
                  </div>
                  <CardTitle className="group-hover:text-primary transition-colors">
                    {video.title_ar || video.title?.ar}
                  </CardTitle>
                  <CardDescription>
                    {video.description_ar || video.description?.ar}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1">
                        <User className="h-4 w-4" />
                        <span>{video.author}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Eye className="h-4 w-4" />
                        <span>{video.views}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <ThumbsUp className="h-4 w-4" />
                        <span>{video.likes}</span>
                      </div>
                    </div>
                    <span>{new Date(video.created_at).toLocaleDateString('ar-SA')}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* All Videos */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold mb-8 text-center">جميع الفيديوهات</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {displayVideos.map((video) => (
              <Card key={video.id} className="ai-card group cursor-pointer overflow-hidden">
                <div className="relative">
                  <div className="aspect-video bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                    <div className="bg-white/90 backdrop-blur-sm rounded-full p-3 group-hover:scale-110 transition-transform">
                      <Play className="h-6 w-6 text-primary" />
                    </div>
                  </div>
                  <div className="absolute bottom-2 right-2 bg-black/80 text-white px-2 py-1 rounded text-xs">
                    {video.duration}
                  </div>
                </div>
                <CardHeader className="pb-2">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="secondary" className="text-xs">{video.category.ar}</Badge>
                  </div>
                  <CardTitle className="text-lg group-hover:text-primary transition-colors line-clamp-2">
                    {video.title_ar || video.title?.ar}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1">
                        <Eye className="h-3 w-3" />
                        <span>{video.views}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <ThumbsUp className="h-3 w-3" />
                        <span>{video.likes}</span>
                      </div>
                    </div>
                    <span>{new Date(video.created_at).toLocaleDateString('ar-SA')}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Load More */}
      <section className="py-12 text-center">
        <div className="container mx-auto px-4">
          <Button size="lg" className="ai-button-outline">
            تحميل المزيد من الفيديوهات
          </Button>
        </div>
      </section>
    </div>
  );
};

export default Videos;