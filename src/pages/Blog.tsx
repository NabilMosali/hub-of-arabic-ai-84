import React, { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, Clock, User, ArrowRight, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Link } from 'react-router-dom';

const Blog = () => {
  const { t } = useLanguage();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);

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

  const mockPosts = [
    {
      id: 1,
      title: {
        ar: 'كيفية استخدام ChatGPT لتحسين الإنتاجية',
        en: 'How to Use ChatGPT to Boost Your Productivity'
      },
      excerpt: {
        ar: 'تعلم أفضل الطرق لاستخدام ChatGPT في المهام اليومية وزيادة الإنتاجية بطرق مبتكرة.',
        en: 'Learn the best ways to use ChatGPT in daily tasks and increase productivity with innovative methods.'
      },
      author: 'نبيل موصلي',
      date: '2024-01-15',
      readTime: '5 دقائق',
      category: {
        ar: 'أدوات الذكاء الاصطناعي',
        en: 'AI Tools'
      },
      image: '/api/placeholder/400/200'
    },
    {
      id: 2,
      title: {
        ar: 'مقارنة شاملة بين نماذج الذكاء الاصطناعي الحديثة',
        en: 'Comprehensive Comparison of Modern AI Models'
      },
      excerpt: {
        ar: 'دراسة تفصيلية لأهم نماذج الذكاء الاصطناعي المتاحة حالياً ومقارنة قدراتها وأداءها.',
        en: 'Detailed study of the most important AI models currently available and comparison of their capabilities and performance.'
      },
      author: 'نبيل موصلي',
      date: '2024-01-10',
      readTime: '8 دقائق',
      category: {
        ar: 'نماذج الذكاء الاصطناعي',
        en: 'AI Models'
      },
      image: '/api/placeholder/400/200'
    },
    {
      id: 3,
      title: {
        ar: 'مستقبل الذكاء الاصطناعي في العالم العربي',
        en: 'The Future of AI in the Arab World'
      },
      excerpt: {
        ar: 'نظرة على التطورات المتوقعة في مجال الذكاء الاصطناعي وتأثيرها على المنطقة العربية.',
        en: 'A look at expected developments in AI and their impact on the Arab region.'
      },
      author: 'نبيل موصلي',
      date: '2024-01-08',
      readTime: '6 دقائق',
      category: {
        ar: 'تحليلات',
        en: 'Analysis'
      },
      image: '/api/placeholder/400/200'
    }
  ];

  const displayArticles = articles.length > 0 ? articles : mockPosts;

  const categories = [
    { ar: 'جميع المقالات', en: 'All Articles' },
    { ar: 'أدوات الذكاء الاصطناعي', en: 'AI Tools' },
    { ar: 'نماذج الذكاء الاصطناعي', en: 'AI Models' },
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
      <section className="py-24 bg-gradient-to-br from-primary/20 to-primary/5">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-4xl md:text-6xl font-bold gradient-text mb-6">
              مدونة الذكاء الاصطناعي
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-8">
              مقالات متخصصة في الذكاء الاصطناعي وتطبيقاته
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

      {/* Blog Posts */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {displayArticles.map((post) => (
              <Card key={post.id} className="ai-card group cursor-pointer">
                <div className="aspect-video bg-gradient-to-br from-primary/20 to-primary/5 rounded-t-lg mb-4"></div>
                <CardHeader>
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="secondary">{post.category.ar}</Badge>
                  </div>
                  <CardTitle className="group-hover:text-primary transition-colors line-clamp-2">
                    {post.title_ar || post.title?.ar}
                  </CardTitle>
                  <CardDescription className="line-clamp-3">
                    {post.excerpt_ar || post.excerpt?.ar}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1">
                        <User className="h-4 w-4" />
                        <span>{post.author}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        <span>{new Date(post.created_at).toLocaleDateString('ar-SA')}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      <span>{post.readTime || '5 دقائق'}</span>
                    </div>
                  </div>
                  <Button className="w-full ai-button-primary group" asChild>
                    <Link to={`/blog/${post.id}`}>
                      قراءة المزيد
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

export default Blog;