import React, { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { TrendingUp, Clock, Search, Filter, Newspaper, Share2, Globe, Cpu, BookOpen, Sparkles } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Input } from '@/components/ui/input';
import NewsCard from '@/components/common/NewsCard';
import { Link } from 'react-router-dom';

const News = () => {
  const { t, isRTL } = useLanguage();
  const [newsItems, setNewsItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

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

  useEffect(() => {
    fetchNews();
  }, []);

  const handleRefreshNews = async () => {
    setRefreshing(true);
    try {
      // Try both news functions in parallel
      const [res1, res2] = await Promise.allSettled([
        supabase.functions.invoke('fetch-ai-news'),
        supabase.functions.invoke('fetch-ai-news-rss', { body: { action: 'fetch' } }),
      ]);
      
      let totalNew = 0;
      if (res1.status === 'fulfilled' && res1.value.data?.newNewsCount) {
        totalNew += res1.value.data.newNewsCount;
      }
      if (res2.status === 'fulfilled' && res2.value.data?.scraped) {
        totalNew += res2.value.data.scraped;
      }
      
      toast.success(isRTL ? `تم جلب ${totalNew} خبر جديد` : `Fetched ${totalNew} new articles`);
      await fetchNews();
    } catch (error) {
      console.error('Error refreshing news:', error);
      toast.error(isRTL ? 'حدث خطأ أثناء تحديث الأخبار' : 'Error refreshing news');
    } finally {
      setRefreshing(false);
    }
  };

  const categories = [
    { id: 'all', ar: 'جميع الأخبار', en: 'All News', icon: Newspaper },
    { id: 'technology', ar: 'تكنولوجيا', en: 'Technology', icon: Cpu },
    { id: 'AI News', ar: 'أخبار الذكاء الاصطناعي', en: 'AI News', icon: Sparkles },
    { id: 'Research', ar: 'أبحاث', en: 'Research', icon: BookOpen },
    { id: 'ChatGPT', ar: 'ChatGPT', en: 'ChatGPT', icon: Globe },
    { id: 'Google AI', ar: 'Google AI', en: 'Google AI', icon: Sparkles },
  ];

  const filteredNews = newsItems.filter(news => {
    const matchesCategory = selectedCategory === 'all' || 
      news.category?.toLowerCase() === selectedCategory.toLowerCase();
    const matchesSearch = searchQuery === '' || 
      (news.title_ar?.toLowerCase().includes(searchQuery.toLowerCase()) || 
       news.title?.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const featuredNews = filteredNews.find(news => news.trending || news.urgent);
  const regularNews = filteredNews.filter(news => news !== featuredNews);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return isRTL ? 'منذ دقائق' : 'Minutes ago';
    if (diffInHours < 24) return isRTL ? `منذ ${diffInHours} ساعة` : `${diffInHours} hours ago`;
    if (diffInHours < 48) return isRTL ? 'أمس' : 'Yesterday';
    return date.toLocaleDateString(isRTL ? 'ar-SA' : 'en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section - Modern Blog Style */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-secondary/5 to-background" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=%2260%22 height=%2260%22 viewBox=%220 0 60 60%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cg fill=%22none%22 fill-rule=%22evenodd%22%3E%3Cg fill=%22%239C92AC%22 fill-opacity=%220.03%22%3E%3Cpath d=%22M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z%22/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-50" />
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <Badge className="mb-6 bg-primary/10 text-primary border-primary/20 px-4 py-2">
              <TrendingUp className="h-4 w-4 mr-2 rtl:ml-2 rtl:mr-0" />
              {isRTL ? 'آخر التحديثات' : 'Latest Updates'}
            </Badge>
            
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
              <span className="gradient-text">
                {isRTL ? 'أخبار الذكاء الاصطناعي' : 'AI News'}
              </span>
            </h1>
            
            <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              {isRTL 
                ? 'تابع آخر الأخبار والتطورات في عالم الذكاء الاصطناعي من أهم المصادر العالمية'
                : 'Follow the latest news and developments in the world of AI from top global sources'
              }
            </p>

            {/* Search Bar */}
            <div className="relative max-w-xl mx-auto mb-8">
              <Search className="absolute right-4 rtl:left-4 rtl:right-auto top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input 
                type="text"
                placeholder={isRTL ? 'ابحث في الأخبار...' : 'Search news...'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pr-12 rtl:pl-12 rtl:pr-4 py-6 text-lg rounded-xl border-2 focus:border-primary"
              />
            </div>

          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="py-4 border-b border-border bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-center gap-8 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Newspaper className="h-4 w-4 text-primary" />
              <span>{newsItems.length} {isRTL ? 'خبر' : 'articles'}</span>
            </div>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-yellow-500" />
              <span>{newsItems.filter(n => n.trending).length} {isRTL ? 'رائج' : 'trending'}</span>
            </div>
            <div className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-green-500" />
              <span>{new Set(newsItems.map(n => n.source)).size} {isRTL ? 'مصدر' : 'sources'}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Filter - Horizontal Scrollable */}
      <section className="py-6 border-b border-border sticky top-0 bg-background/95 backdrop-blur-sm z-40">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
            <Filter className="h-5 w-5 text-muted-foreground flex-shrink-0" />
            {categories.map((category) => {
              const Icon = category.icon;
              return (
                <Button
                  key={category.id}
                  variant={selectedCategory === category.id ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory(category.id)}
                  className={`flex-shrink-0 rounded-full transition-all gap-1.5 ${
                    selectedCategory === category.id 
                      ? 'bg-primary text-primary-foreground shadow-lg' 
                      : 'hover:bg-muted'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {isRTL ? category.ar : category.en}
                </Button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          {loading ? (
            <div className="text-center py-16">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
              <p className="mt-4 text-muted-foreground">
                {isRTL ? 'جاري تحميل الأخبار...' : 'Loading news...'}
              </p>
            </div>
          ) : filteredNews.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-muted-foreground">
                {isRTL ? 'لا توجد أخبار متاحة' : 'No news available'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Main News Column */}
              <div className="lg:col-span-2 space-y-8">
                {/* Featured Article */}
                {featuredNews && (
                  <NewsCard
                    id={featuredNews.id}
                    title={isRTL ? featuredNews.title_ar : featuredNews.title}
                    summary={isRTL ? featuredNews.summary_ar : featuredNews.summary}
                    image={featuredNews.image}
                    source={featuredNews.source}
                    category={featuredNews.category}
                    createdAt={featuredNews.created_at}
                    trending={featuredNews.trending}
                    urgent={featuredNews.urgent}
                    isRTL={isRTL}
                    variant="featured"
                  />
                )}

                {/* Regular Articles Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {regularNews.map((news, index) => (
                    <NewsCard
                      key={news.id}
                      id={news.id}
                      title={isRTL ? news.title_ar : news.title}
                      summary={isRTL ? news.summary_ar : news.summary}
                      image={news.image}
                      source={news.source}
                      category={news.category}
                      createdAt={news.created_at}
                      trending={news.trending}
                      urgent={news.urgent}
                      isRTL={isRTL}
                      variant="default"
                      className="animate-fade-in"
                    />
                  ))}
                </div>
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
                {/* Trending Section */}
                <Card className="border-0 shadow-lg bg-gradient-to-br from-card to-muted/30">
                  <CardHeader className="pb-4">
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                        <TrendingUp className="h-4 w-4 text-primary" />
                      </div>
                      {isRTL ? 'الأكثر رواجاً' : 'Trending Now'}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {filteredNews.filter(news => news.trending).slice(0, 5).map((news, index) => (
                      <NewsCard
                        key={news.id}
                        id={news.id}
                        title={isRTL ? news.title_ar : news.title}
                        image={news.image}
                        source={news.source}
                        category={news.category}
                        createdAt={news.created_at}
                        isRTL={isRTL}
                        variant="compact"
                      />
                    ))}
                  </CardContent>
                </Card>

                {/* Recent News */}
                <Card className="border-0 shadow-lg">
                  <CardHeader className="pb-4">
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <div className="w-8 h-8 rounded-lg bg-secondary/10 flex items-center justify-center">
                        <Clock className="h-4 w-4 text-secondary" />
                      </div>
                      {isRTL ? 'أحدث الأخبار' : 'Latest News'}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {filteredNews.slice(0, 6).map((news) => (
                      <NewsCard
                        key={news.id}
                        id={news.id}
                        title={isRTL ? news.title_ar : news.title}
                        image={news.image}
                        source={news.source}
                        category={news.category}
                        createdAt={news.created_at}
                        isRTL={isRTL}
                        variant="compact"
                      />
                    ))}
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </div>
      </section>
      {/* CTA Section - Blog & Articles */}
      <section className="py-16 bg-gradient-to-br from-primary/5 via-muted/30 to-background border-t border-border/50">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold gradient-text mb-4">
              {isRTL ? 'اقرأ مقالاتنا المتخصصة' : 'Read Our Specialized Articles'}
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              {isRTL 
                ? 'استكشف مدونتنا الشاملة للمقالات المتعمقة في الذكاء الاصطناعي والتعلم الآلي'
                : 'Explore our comprehensive blog for in-depth AI and machine learning articles'
              }
            </p>
            <div className="flex items-center justify-center gap-4 flex-wrap">
              <Button asChild size="lg" className="ai-button-primary">
                <Link to="/blog">
                  <BookOpen className="h-5 w-5" />
                  {isRTL ? 'تصفح المدونة' : 'Browse Blog'}
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to="/articles">
                  <Newspaper className="h-5 w-5" />
                  {isRTL ? 'جميع المقالات' : 'All Articles'}
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default News;
