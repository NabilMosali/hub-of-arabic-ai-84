import React, { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, Clock, User, ArrowRight, Loader2, BookOpen } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Link } from 'react-router-dom';

const Articles = () => {
  const { t } = useLanguage();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('');

  useEffect(() => {
    fetchArticles();
  }, []);

  const fetchArticles = async () => {
    try {
      const { data, error } = await supabase
        .from('articles')
        .select('*')
        .eq('published', true)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setArticles(data || []);
    } catch (error) {
      console.error('Error fetching articles:', error);
    } finally {
      setLoading(false);
    }
  };

  const mockArticles = [
    {
      id: 1,
      title_ar: 'خطوات تعلم الذكاء الاصطناعي: دليل شامل للمبتدئين',
      excerpt_ar: 'دليل شامل للمبتدئين لبدء تعلم الذكاء الاصطناعي من الصفر',
      content_ar: 'أصبح الذكاء الاصطناعي من أهم المجالات التكنولوجية في العالم اليوم...',
      author: 'نبيل موصلي',
      category: 'تعليم',
      created_at: '2024-01-15',
      image: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=600&h=400&fit=crop'
    },
    {
      id: 2,
      title_ar: 'أفضل أدوات الذكاء الاصطناعي لعام 2024',
      excerpt_ar: 'استكشف أهم أدوات الذكاء الاصطناعي التي تعيد تشكيل الإنتاجية في 2024',
      content_ar: 'مراجعة شاملة لأفضل أدوات الذكاء الاصطناعي المتاحة في 2024...',
      author: 'نبيل موصلي',
      category: 'أدوات',
      created_at: '2024-01-12',
      image: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=600&h=400&fit=crop'
    }
  ];

  const displayArticles = articles.length > 0 ? articles : mockArticles;

  const [visibleArticles, setVisibleArticles] = useState(12);

  const categories = [
    { ar: 'الكل', en: 'All' },
    { ar: 'تعليم', en: 'Education' },
    { ar: 'أدوات', en: 'Tools' },
    { ar: 'تحليلات', en: 'Analysis' },
    { ar: 'تطبيقات عملية', en: 'Practical Applications' },
    { ar: 'أتمتة', en: 'Automation' }
  ];

  const filteredArticles = selectedCategory && selectedCategory !== 'الكل'
    ? displayArticles.filter(article => article.category === selectedCategory)
    : displayArticles;

  const articlesToShow = filteredArticles.slice(0, visibleArticles);
  const hasMore = visibleArticles < filteredArticles.length;

  const loadMore = () => {
    setVisibleArticles(prev => prev + 12);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">جاري تحميل المقالات...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-accent/10 to-background"></div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <div className="flex items-center justify-center gap-3 mb-6 animate-fade-in">
              <BookOpen className="h-16 w-16 text-primary animate-pulse-glow" />
            </div>
            <h1 className="text-5xl md:text-7xl font-bold gradient-text mb-6 animate-fade-in">
              مركز المقالات المتخصصة
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground mb-8 leading-relaxed">
              مقالات متعمقة ودراسات شاملة في الذكاء الاصطناعي والأتمتة
            </p>
            <div className="flex items-center justify-center gap-8 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-primary" />
                <span>{displayArticles.length} مقالة متخصصة</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Filter */}
      <section className="py-12 bg-gradient-to-b from-muted/50 to-background">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap gap-3 justify-center mb-8 max-w-5xl mx-auto">
            {categories.map((category, index) => (
              <Button
                key={index}
                variant={selectedCategory === category.ar || (index === 0 && !selectedCategory) ? "default" : "outline"}
                className={selectedCategory === category.ar || (index === 0 && !selectedCategory) 
                  ? "ai-button-primary shadow-elegant" 
                  : "ai-button-outline hover:scale-105 transition-all"}
                size="lg"
                onClick={() => setSelectedCategory(index === 0 ? '' : category.ar)}
              >
                {category.ar}
              </Button>
            ))}
          </div>
          <div className="text-center">
            <p className="text-muted-foreground text-lg">
              عرض {articlesToShow.length} من {filteredArticles.length} مقالة
            </p>
          </div>
        </div>
      </section>

      {/* Articles Grid */}
      <section className="py-20 bg-gradient-to-b from-background via-muted/20 to-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold gradient-text mb-4">
              {selectedCategory ? `مقالات ${selectedCategory}` : 'أحدث المقالات'}
            </h2>
            <p className="text-muted-foreground text-lg">
              محتوى تقني متخصص ومفصل
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {articlesToShow.map((article, index) => (
              <Card 
                key={article.id} 
                className="ai-card group cursor-pointer h-full flex flex-col hover:shadow-elegant overflow-hidden"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <Link to={`/articles/${article.id}`} className="flex-1 flex flex-col">
                  <div className="aspect-video bg-gradient-to-br from-primary via-primary/80 to-accent rounded-t-lg relative overflow-hidden group-hover:scale-105 transition-transform duration-500">
                    {article.image && (
                      <img 
                        src={article.image} 
                        alt={article.title_ar}
                        className="w-full h-full object-cover opacity-80"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent"></div>
                    <div className="absolute top-4 right-4">
                      <Badge className="bg-primary/90 backdrop-blur-sm shadow-lg">
                        {article.category}
                      </Badge>
                    </div>
                  </div>
                  <CardHeader className="flex-1">
                    <CardTitle className="text-lg font-bold group-hover:text-primary transition-colors line-clamp-2 mb-2">
                      {article.title_ar}
                    </CardTitle>
                    <CardDescription className="line-clamp-3 text-base leading-relaxed">
                      {article.excerpt_ar}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between text-xs text-muted-foreground mb-4 pb-4 border-b border-border/50">
                      <div className="flex items-center gap-2">
                        <User className="h-3 w-3 text-primary" />
                        <span className="font-medium">{article.author}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-3 w-3 text-primary" />
                        <span>5 دقائق</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mb-4">
                      <Calendar className="h-3 w-3" />
                      <span>{new Date(article.created_at).toLocaleDateString('ar-SA')}</span>
                    </div>
                    <Button className="w-full ai-button-primary group" size="sm">
                      قراءة المقال
                      <ArrowRight className="h-4 w-4 mr-2 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </CardContent>
                </Link>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Load More */}
      {hasMore && (
        <section className="py-16 text-center">
          <div className="container mx-auto px-4">
            <Button 
              size="lg" 
              className="ai-button-outline px-12 py-6 text-lg shadow-elegant hover:shadow-glow"
              onClick={loadMore}
            >
              تحميل المزيد من المقالات
              <ArrowRight className="h-5 w-5 mr-3" />
            </Button>
          </div>
        </section>
      )}
    </div>
  );
};

export default Articles;