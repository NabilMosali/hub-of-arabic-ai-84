import React, { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, ExternalLink, TrendingUp, Zap, RefreshCw } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';

const News = () => {
  const { t, isRTL } = useLanguage();
  const [newsItems, setNewsItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchNews = async () => {
    try {
      const { data, error } = await supabase
        .from('news')
        .select('*')
        .eq('published', true)
        .order('created_at', { ascending: false });

      if (error) throw error;

      setNewsItems(data || []);
    } catch (error) {
      console.error('Error fetching news:', error);
    } finally {
      setLoading(false);
    }
  };

  // جلب الأخبار من Supabase
  useEffect(() => {
    fetchNews();
  }, []);

  // جلب أخبار جديدة من المصادر
  const handleRefreshNews = async () => {
    setRefreshing(true);
    try {
      const { data, error } = await supabase.functions.invoke('fetch-ai-news');
      
      if (error) throw error;
      
      toast.success(isRTL ? `تم جلب ${data.newsCount} خبر جديد` : `Fetched ${data.newsCount} new articles`);
      await fetchNews(); // إعادة تحميل الأخبار
    } catch (error) {
      console.error('Error refreshing news:', error);
      toast.error(isRTL ? 'حدث خطأ أثناء تحديث الأخبار' : 'Error refreshing news');
    } finally {
      setRefreshing(false);
    }
  };

  // البيانات النموذجية كـ fallback
  const sampleNews = [
    {
      id: 1,
      title: {
        ar: 'OpenAI تطلق GPT-4 Turbo بميزات جديدة ومحسنة',
        en: 'OpenAI Launches GPT-4 Turbo with New Enhanced Features'
      },
      summary: {
        ar: 'شركة OpenAI أعلنت عن إطلاق النسخة المحسنة من GPT-4 Turbo مع ميزات جديدة تشمل سرعة أكبر وتكلفة أقل.',
        en: 'OpenAI announced the launch of an improved version of GPT-4 Turbo with new features including higher speed and lower cost.'
      },
      source: 'TechCrunch',
      date: '2024-01-20',
      category: {
        ar: 'تحديثات المنتجات',
        en: 'Product Updates'
      },
      trending: true,
      urgent: false
    },
    {
      id: 2,
      title: {
        ar: 'Google تكشف عن Gemini Ultra: منافس قوي لـ GPT-4',
        en: 'Google Reveals Gemini Ultra: Strong Competitor to GPT-4'
      },
      summary: {
        ar: 'Google تكشف النقاب عن نموذجها الجديد Gemini Ultra الذي يهدف إلى منافسة GPT-4 في الأداء والقدرات.',
        en: 'Google unveils its new Gemini Ultra model that aims to compete with GPT-4 in performance and capabilities.'
      },
      source: 'The Verge',
      date: '2024-01-18',
      category: {
        ar: 'نماذج جديدة',
        en: 'New Models'
      },
      trending: true,
      urgent: true
    },
    {
      id: 3,
      title: {
        ar: 'الاتحاد الأوروبي يقر قانون الذكاء الاصطناعي الشامل',
        en: 'EU Passes Comprehensive AI Act'
      },
      summary: {
        ar: 'الاتحاد الأوروبي يصدر أول قانون شامل لتنظيم الذكاء الاصطناعي في العالم، مما يؤثر على جميع شركات التكنولوجيا.',
        en: 'The European Union issues the world\'s first comprehensive law to regulate artificial intelligence, affecting all technology companies.'
      },
      source: 'Reuters',
      date: '2024-01-15',
      category: {
        ar: 'سياسات وقوانين',
        en: 'Policies & Laws'
      },
      trending: false,
      urgent: true
    },
    {
      id: 4,
      title: {
        ar: 'Microsoft تستثمر 10 مليار دولار إضافية في OpenAI',
        en: 'Microsoft Invests Additional $10 Billion in OpenAI'
      },
      summary: {
        ar: 'Microsoft تعلن عن استثمار إضافي قدره 10 مليار دولار في OpenAI لتعزيز شراكتهما الاستراتيجية في مجال الذكاء الاصطناعي.',
        en: 'Microsoft announces an additional $10 billion investment in OpenAI to strengthen their strategic partnership in artificial intelligence.'
      },
      source: 'Wall Street Journal',
      date: '2024-01-12',
      category: {
        ar: 'استثمارات',
        en: 'Investments'
      },
      trending: false,
      urgent: false
    },
    {
      id: 5,
      title: {
        ar: 'Meta تطلق نموذج Llama 3 مفتوح المصدر',
        en: 'Meta Releases Open Source Llama 3 Model'
      },
      summary: {
        ar: 'شركة Meta تعلن عن إطلاق نموذج Llama 3 مفتوح المصدر مع تحسينات كبيرة في الأداء والقدرات اللغوية.',
        en: 'Meta announces the release of the open-source Llama 3 model with significant improvements in performance and language capabilities.'
      },
      source: 'AI News',
      date: '2024-01-10',
      category: {
        ar: 'مفتوح المصدر',
        en: 'Open Source'
      },
      trending: true,
      urgent: false
    }
  ];

  const categories = [
    { ar: 'جميع الأخبار', en: 'All News' },
    { ar: 'تحديثات المنتجات', en: 'Product Updates' },
    { ar: 'نماذج جديدة', en: 'New Models' },
    { ar: 'سياسات وقوانين', en: 'Policies & Laws' },
    { ar: 'استثمارات', en: 'Investments' },
    { ar: 'مفتوح المصدر', en: 'Open Source' }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="py-24 bg-gradient-to-br from-blue-500/20 to-purple-500/20">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-4xl md:text-6xl font-bold gradient-text mb-6">
              {isRTL ? 'أخبار الذكاء الاصطناعي' : 'AI News'}
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-8">
              {isRTL 
                ? 'آخر التطورات والأخبار في عالم الذكاء الاصطناعي من جميع أنحاء العالم'
                : 'Latest developments and news in the world of AI from around the world'
              }
            </p>
            <Button 
              onClick={handleRefreshNews} 
              disabled={refreshing}
              className="ai-button-primary"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
              {refreshing 
                ? (isRTL ? 'جاري التحديث...' : 'Refreshing...') 
                : (isRTL ? 'تحديث الأخبار' : 'Refresh News')
              }
            </Button>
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
                {isRTL ? category.ar : category.en}
              </Button>
            ))}
          </div>
        </div>
      </section>

      {/* News Grid */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          {loading ? (
            <div className="text-center py-16">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
              <p className="mt-4 text-muted-foreground">
                {isRTL ? 'جاري تحميل الأخبار...' : 'Loading news...'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Main News */}
              <div className="lg:col-span-2">
                <div className="space-y-6">
                  {(newsItems.length > 0 ? newsItems : sampleNews).slice(0, 3).map((news) => (
                  <Card key={news.id} className="ai-card group cursor-pointer overflow-hidden">
                    {news.image && (
                      <div className="relative h-64 w-full overflow-hidden">
                        <img 
                          src={news.image} 
                          alt={isRTL ? news.title_ar : news.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute top-4 right-4 flex gap-2">
                          {news.urgent && (
                            <Badge variant="destructive" className="text-xs">
                              <Zap className="h-3 w-3 mr-1" />
                              عاجل
                            </Badge>
                          )}
                          {news.trending && (
                            <Badge variant="default" className="text-xs">
                              <TrendingUp className="h-3 w-3 mr-1" />
                              رائج
                            </Badge>
                          )}
                        </div>
                      </div>
                    )}
                    <CardHeader>
                      <div className="flex items-center gap-2 mb-2">
                        {!news.image && news.urgent && (
                          <Badge variant="destructive" className="text-xs">
                            <Zap className="h-3 w-3 mr-1" />
                            عاجل
                          </Badge>
                        )}
                        {!news.image && news.trending && (
                          <Badge variant="default" className="text-xs">
                            <TrendingUp className="h-3 w-3 mr-1" />
                            رائج
                          </Badge>
                        )}
                        <Badge variant="secondary">{news.category}</Badge>
                      </div>
                      <CardTitle className="group-hover:text-primary transition-colors text-xl">
                        {isRTL ? news.title_ar : news.title}
                      </CardTitle>
                      <CardDescription className="text-base line-clamp-3">
                        {isRTL ? news.summary_ar : news.summary}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between text-sm text-muted-foreground">
                        <div className="flex items-center gap-4">
                          <span>{news.source}</span>
                          <div className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            <span>{new Date(news.created_at).toLocaleDateString('ar-SA')}</span>
                          </div>
                        </div>
                        <Button size="sm" className="ai-button-primary" asChild>
                          <Link to={`/news/${news.id}`}>
                            {isRTL ? 'قراءة المزيد' : 'Read More'}
                          </Link>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-8">
              {/* Trending News */}
              <Card className="ai-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-primary" />
                    الأخبار الرائجة
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {(newsItems.length > 0 ? newsItems : sampleNews).filter(news => news.trending).map((news) => (
                      <div key={news.id} className="p-3 rounded-lg bg-muted/50 hover:bg-muted cursor-pointer transition-colors">
                        <h4 className="font-medium text-sm mb-1 line-clamp-2">
                          {isRTL ? news.title_ar : news.title}
                        </h4>
                        <p className="text-xs text-muted-foreground">
                          {news.source} • {new Date(news.created_at).toLocaleDateString('ar-SA')}
                        </p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Recent News */}
              <Card className="ai-card">
                <CardHeader>
                  <CardTitle>أحدث الأخبار</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {(newsItems.length > 0 ? newsItems : sampleNews).slice(3).map((news) => (
                      <div key={news.id} className="p-3 rounded-lg bg-muted/50 hover:bg-muted cursor-pointer transition-colors">
                        <h4 className="font-medium text-sm mb-1 line-clamp-2">
                          {isRTL ? news.title_ar : news.title}
                        </h4>
                        <p className="text-xs text-muted-foreground">
                          {news.source} • {new Date(news.created_at).toLocaleDateString('ar-SA')}
                        </p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default News;