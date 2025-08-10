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

  const categories = [
    { ar: 'جميع المقالات', en: 'All Articles' },
    { ar: 'تعليم', en: 'Education' },
    { ar: 'أدوات', en: 'Tools' },
    { ar: 'تحليلات', en: 'Analysis' },
    { ar: 'تطبيقات عملية', en: 'Practical Applications' }
  ];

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
      <section className="py-24 bg-gradient-to-br from-blue-500/20 to-purple-500/20">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-4xl mx-auto">
            <div className="flex items-center justify-center gap-3 mb-6">
              <BookOpen className="h-12 w-12 text-primary" />
              <h1 className="text-4xl md:text-6xl font-bold gradient-text">
                مركز المقالات
              </h1>
            </div>
            <p className="text-lg md:text-xl text-muted-foreground mb-8">
              مقالات متعمقة ودراسات شاملة في مجال الذكاء الاصطناعي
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
                onClick={() => setSelectedCategory(index === 0 ? '' : category.ar)}
              >
                {category.ar}
              </Button>
            ))}
          </div>
        </div>
      </section>

      {/* Articles Grid */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold mb-8 text-center">أحدث المقالات</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {displayArticles.map((article) => (
              <Card key={article.id} className="ai-card group cursor-pointer h-full">
                <div className="aspect-video bg-gradient-to-br from-primary/20 to-primary/5 rounded-t-lg relative overflow-hidden">
                  {article.image && (
                    <img 
                      src={article.image} 
                      alt={article.title_ar}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                </div>
                <CardHeader>
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="secondary">{article.category}</Badge>
                  </div>
                  <CardTitle className="group-hover:text-primary transition-colors line-clamp-2">
                    {article.title_ar}
                  </CardTitle>
                  <CardDescription className="line-clamp-3">
                    {article.excerpt_ar}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col justify-between">
                  <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1">
                        <User className="h-4 w-4" />
                        <span>{article.author}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        <span>{new Date(article.created_at).toLocaleDateString('ar-SA')}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      <span>5 دقائق</span>
                    </div>
                  </div>
                  <Button className="w-full ai-button-primary group" asChild>
                    <Link to={`/articles/${article.id}`}>
                      قراءة المقال كاملاً
                      <ArrowRight className="h-4 w-4 mr-2 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </Button>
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
            تحميل المزيد من المقالات
          </Button>
        </div>
      </section>
    </div>
  );
};

export default Articles;