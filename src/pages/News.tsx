import React, { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, ExternalLink, TrendingUp, Zap, RefreshCw, Clock, ArrowRight, Search, Filter } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { Input } from '@/components/ui/input';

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
      const { data, error } = await supabase.functions.invoke('fetch-ai-news');
      if (error) throw error;
      toast.success(isRTL ? `تم جلب ${data.newsCount} خبر جديد` : `Fetched ${data.newsCount} new articles`);
      await fetchNews();
    } catch (error) {
      console.error('Error refreshing news:', error);
      toast.error(isRTL ? 'حدث خطأ أثناء تحديث الأخبار' : 'Error refreshing news');
    } finally {
      setRefreshing(false);
    }
  };

  const categories = [
    { id: 'all', ar: 'جميع الأخبار', en: 'All News' },
    { id: 'products', ar: 'تحديثات المنتجات', en: 'Product Updates' },
    { id: 'models', ar: 'نماذج جديدة', en: 'New Models' },
    { id: 'policies', ar: 'سياسات وقوانين', en: 'Policies & Laws' },
    { id: 'investments', ar: 'استثمارات', en: 'Investments' },
    { id: 'opensource', ar: 'مفتوح المصدر', en: 'Open Source' }
  ];

  const filteredNews = newsItems.filter(news => {
    const matchesCategory = selectedCategory === 'all' || news.category === selectedCategory;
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

            <Button 
              onClick={handleRefreshNews} 
              disabled={refreshing}
              className="ai-button-primary"
            >
              <RefreshCw className={`h-4 w-4 ml-2 rtl:mr-2 rtl:ml-0 ${refreshing ? 'animate-spin' : ''}`} />
              {refreshing 
                ? (isRTL ? 'جاري التحديث...' : 'Refreshing...') 
                : (isRTL ? 'تحديث الأخبار' : 'Refresh News')
              }
            </Button>
          </div>
        </div>
      </section>

      {/* Categories Filter - Horizontal Scrollable */}
      <section className="py-6 border-b border-border sticky top-0 bg-background/95 backdrop-blur-sm z-40">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
            <Filter className="h-5 w-5 text-muted-foreground flex-shrink-0" />
            {categories.map((category) => (
              <Button
                key={category.id}
                variant={selectedCategory === category.id ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(category.id)}
                className={`flex-shrink-0 rounded-full transition-all ${
                  selectedCategory === category.id 
                    ? 'bg-primary text-primary-foreground shadow-lg' 
                    : 'hover:bg-muted'
                }`}
              >
                {isRTL ? category.ar : category.en}
              </Button>
            ))}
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
                  <Link to={`/news/${featuredNews.id}`}>
                    <Card className="group overflow-hidden border-0 shadow-xl hover:shadow-2xl transition-all duration-500 bg-gradient-to-br from-card to-muted/20">
                      <div className="relative h-80 overflow-hidden">
                        {featuredNews.image ? (
                          <img 
                            src={featuredNews.image} 
                            alt={isRTL ? featuredNews.title_ar : featuredNews.title}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
                            <TrendingUp className="h-20 w-20 text-primary/30" />
                          </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                        <div className="absolute top-4 right-4 rtl:left-4 rtl:right-auto flex gap-2">
                          {featuredNews.urgent && (
                            <Badge variant="destructive" className="animate-pulse">
                              <Zap className="h-3 w-3 mr-1" />
                              {isRTL ? 'عاجل' : 'Breaking'}
                            </Badge>
                          )}
                          {featuredNews.trending && (
                            <Badge className="bg-yellow-500 text-black">
                              <TrendingUp className="h-3 w-3 mr-1" />
                              {isRTL ? 'رائج' : 'Trending'}
                            </Badge>
                          )}
                        </div>
                        <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                          <Badge variant="secondary" className="mb-3 bg-white/20 text-white border-0">
                            {featuredNews.category}
                          </Badge>
                          <h2 className="text-2xl md:text-3xl font-bold mb-3 group-hover:text-primary transition-colors">
                            {isRTL ? featuredNews.title_ar : featuredNews.title}
                          </h2>
                          <p className="text-white/80 line-clamp-2 mb-4">
                            {isRTL ? featuredNews.summary_ar : featuredNews.summary}
                          </p>
                          <div className="flex items-center gap-4 text-sm text-white/70">
                            <span className="flex items-center gap-1">
                              <Clock className="h-4 w-4" />
                              {formatDate(featuredNews.created_at)}
                            </span>
                            <span>{featuredNews.source}</span>
                          </div>
                        </div>
                      </div>
                    </Card>
                  </Link>
                )}

                {/* Regular Articles Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {regularNews.map((news, index) => (
                    <Link key={news.id} to={`/news/${news.id}`}>
                      <Card 
                        className="group h-full overflow-hidden hover:shadow-xl transition-all duration-300 border border-border/50 hover:border-primary/30"
                        style={{ animationDelay: `${index * 0.1}s` }}
                      >
                        <div className="relative h-48 overflow-hidden">
                          {news.image ? (
                            <img 
                              src={news.image} 
                              alt={isRTL ? news.title_ar : news.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-muted to-muted/50 flex items-center justify-center">
                              <TrendingUp className="h-12 w-12 text-muted-foreground/30" />
                            </div>
                          )}
                          <div className="absolute top-3 right-3 rtl:left-3 rtl:right-auto flex gap-1">
                            {news.urgent && (
                              <Badge variant="destructive" className="text-xs">
                                <Zap className="h-2 w-2" />
                              </Badge>
                            )}
                            {news.trending && (
                              <Badge className="text-xs bg-yellow-500 text-black">
                                <TrendingUp className="h-2 w-2" />
                              </Badge>
                            )}
                          </div>
                        </div>
                        <CardContent className="p-5">
                          <Badge variant="secondary" className="mb-3 text-xs">
                            {news.category}
                          </Badge>
                          <h3 className="font-bold text-lg mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                            {isRTL ? news.title_ar : news.title}
                          </h3>
                          <p className="text-muted-foreground text-sm line-clamp-2 mb-4">
                            {isRTL ? news.summary_ar : news.summary}
                          </p>
                          <div className="flex items-center justify-between text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {formatDate(news.created_at)}
                            </span>
                            <span>{news.source}</span>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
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
                  <CardContent className="space-y-4">
                    {filteredNews.filter(news => news.trending).slice(0, 5).map((news, index) => (
                      <Link key={news.id} to={`/news/${news.id}`}>
                        <div className="flex gap-4 p-3 rounded-xl hover:bg-muted/50 transition-colors group">
                          <span className="text-3xl font-bold text-primary/20 group-hover:text-primary/40 transition-colors">
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          <div className="flex-1">
                            <h4 className="font-medium text-sm line-clamp-2 group-hover:text-primary transition-colors">
                              {isRTL ? news.title_ar : news.title}
                            </h4>
                            <p className="text-xs text-muted-foreground mt-1">
                              {formatDate(news.created_at)}
                            </p>
                          </div>
                        </div>
                      </Link>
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
                  <CardContent className="space-y-4">
                    {filteredNews.slice(0, 6).map((news) => (
                      <Link key={news.id} to={`/news/${news.id}`}>
                        <div className="flex gap-3 p-3 rounded-xl hover:bg-muted/50 transition-colors group">
                          <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
                            {news.image ? (
                              <img 
                                src={news.image} 
                                alt=""
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full bg-muted flex items-center justify-center">
                                <TrendingUp className="h-6 w-6 text-muted-foreground/30" />
                              </div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="font-medium text-sm line-clamp-2 group-hover:text-primary transition-colors">
                              {isRTL ? news.title_ar : news.title}
                            </h4>
                            <p className="text-xs text-muted-foreground mt-1">
                              {news.source} • {formatDate(news.created_at)}
                            </p>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </CardContent>
                </Card>

                {/* Newsletter CTA */}
                <Card className="border-0 shadow-lg bg-gradient-to-br from-primary/10 to-secondary/10">
                  <CardContent className="p-6 text-center">
                    <h3 className="font-bold text-lg mb-2">
                      {isRTL ? 'اشترك في نشرتنا البريدية' : 'Subscribe to Newsletter'}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      {isRTL 
                        ? 'احصل على آخر الأخبار مباشرة في بريدك'
                        : 'Get the latest news directly to your inbox'
                      }
                    </p>
                    <Button className="w-full ai-button-primary">
                      {isRTL ? 'اشترك الآن' : 'Subscribe Now'}
                      <ArrowRight className="h-4 w-4 ml-2 rtl:mr-2 rtl:ml-0 rtl:rotate-180" />
                    </Button>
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
