import React, { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import QuickLinks from '@/components/common/QuickLinks';
import { Calendar, Clock, User, ArrowRight, Loader2, BookOpen, TrendingUp, ChevronLeft, ChevronRight, Newspaper, Bot, Cpu } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Link } from 'react-router-dom';
import blogHero from '@/assets/blog-hero.jpg';
import N8NLessonsSection from '@/components/automation/N8NLessonsSection';

const ARTICLES_PER_PAGE = 9;

const Blog = () => {
  const { t, isRTL } = useLanguage();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalArticles, setTotalArticles] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState('');

  useEffect(() => {
    fetchArticles();
  }, [currentPage, selectedCategory]);

  const fetchArticles = async () => {
    setLoading(true);
    try {
      // Get total count
      let countQuery = supabase
        .from('articles')
        .select('*', { count: 'exact', head: true })
        .eq('published', true);
      
      if (selectedCategory) {
        countQuery = countQuery.eq('category', selectedCategory);
      }
      
      const { count } = await countQuery;
      setTotalArticles(count || 0);

      // Get paginated articles
      const from = (currentPage - 1) * ARTICLES_PER_PAGE;
      const to = from + ARTICLES_PER_PAGE - 1;

      let query = supabase
        .from('articles')
        .select('*')
        .eq('published', true)
        .order('created_at', { ascending: false })
        .range(from, to);

      if (selectedCategory) {
        query = query.eq('category', selectedCategory);
      }

      const { data, error } = await query;

      if (error) throw error;
      setArticles(data || []);
    } catch (error) {
      console.error('Error fetching articles:', error);
    } finally {
      setLoading(false);
    }
  };

  const categories = [
    { ar: 'الكل', en: 'All', value: '' },
    { ar: 'تعلم الآلة', en: 'Machine Learning', value: 'تعلم الآلة' },
    { ar: 'التعلم العميق', en: 'Deep Learning', value: 'التعلم العميق' },
    { ar: 'معالجة اللغة الطبيعية', en: 'NLP', value: 'معالجة اللغة الطبيعية' },
    { ar: 'الرؤية الحاسوبية', en: 'Computer Vision', value: 'الرؤية الحاسوبية' },
    { ar: 'الروبوتات', en: 'Robotics', value: 'الروبوتات' },
    { ar: 'أنظمة الخبراء', en: 'Expert Systems', value: 'أنظمة الخبراء' },
    { ar: 'الذكاء الاصطناعي التنبؤي', en: 'Predictive AI', value: 'الذكاء الاصطناعي التنبؤي' },
    { ar: 'المركبات الذاتية', en: 'Autonomous Vehicles', value: 'المركبات الذاتية' },
    { ar: 'الألعاب والترفيه', en: 'Gaming & Entertainment', value: 'الألعاب والترفيه' },
    { ar: 'البيانات والخوارزميات', en: 'Data & Algorithms', value: 'البيانات والخوارزميات' },
    { ar: 'الشبكات العصبية', en: 'Neural Networks', value: 'الشبكات العصبية' },
    { ar: 'الذكاء الاصطناعي الأخلاقي', en: 'Ethical AI', value: 'الذكاء الاصطناعي الأخلاقي' },
    { ar: 'الذكاء الاصطناعي التوليدي', en: 'Generative AI', value: 'الذكاء الاصطناعي التوليدي' },
    { ar: 'الأمن السيبراني', en: 'Cybersecurity AI', value: 'الأمن السيبراني' },
    { ar: 'الرعاية الصحية', en: 'Healthcare AI', value: 'الرعاية الصحية' },
    { ar: 'التعليم الذكي', en: 'AI in Education', value: 'التعليم الذكي' },
  ];

  const totalPages = Math.ceil(totalArticles / ARTICLES_PER_PAGE);

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    setCurrentPage(1); // Reset to first page when changing category
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
      {/* Hero Section with Background Image */}
      <section className="relative py-32 overflow-hidden">
        <div className="absolute inset-0">
          <img 
            src={blogHero} 
            alt="AI Blog Hero" 
            className="w-full h-full object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-background/95 via-background/80 to-primary/20"></div>
        </div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <div className="flex items-center justify-center gap-3 mb-6">
              <BookOpen className="h-12 w-12 text-primary animate-pulse-glow" />
            </div>
            <h1 className="text-5xl md:text-7xl font-bold gradient-text mb-6 animate-fade-in">
              {isRTL ? 'مدونة الذكاء الاصطناعي' : 'AI Blog'}
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground mb-8 leading-relaxed">
              {isRTL ? 'استكشف أحدث المقالات والأبحاث في عالم الذكاء الاصطناعي' : 'Explore the latest articles and research in AI'}
            </p>
            <div className="flex items-center justify-center gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                <span>{isRTL ? 'محتوى تقني متخصص' : 'Specialized Content'}</span>
              </div>
              <div className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-primary" />
                <span>{totalArticles} {isRTL ? 'مقالة متاحة' : 'articles'}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Links Section */}
      <section className="py-6 md:py-8 bg-muted/30">
        <div className="container mx-auto px-3 sm:px-4 md:px-6">
          <QuickLinks
            title="Explore More"
            titleAr="اكتشف المزيد"
            links={[
              {
                title: 'News',
                titleAr: 'الأخبار',
                description: 'Latest AI news and updates',
                descriptionAr: 'آخر أخبار وتحديثات الذكاء الاصطناعي',
                href: '/news',
                icon: Newspaper,
                color: 'bg-gradient-to-br from-red-500 to-orange-600'
              },
              {
                title: 'AI Agents',
                titleAr: 'وكلاء الذكاء الاصطناعي',
                description: 'Explore autonomous AI agents',
                descriptionAr: 'استكشف وكلاء الذكاء الاصطناعي المستقلة',
                href: '/agents',
                icon: Bot,
                color: 'bg-gradient-to-br from-green-500 to-teal-600'
              },
              {
                title: 'AI Models',
                titleAr: 'نماذج الذكاء الاصطناعي',
                description: 'Discover AI models and architectures',
                descriptionAr: 'اكتشف نماذج ومعماريات الذكاء الاصطناعي',
                href: '/models',
                icon: Cpu,
                color: 'bg-gradient-to-br from-purple-500 to-pink-600'
              }
            ]}
          />
        </div>
      </section>

      {/* Lessons Section */}
      <N8NLessonsSection />

      {/* Categories Filter */}
      <section className="py-12 bg-gradient-to-b from-muted/50 to-background">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap gap-3 justify-center max-w-5xl mx-auto">
            {categories.map((category, index) => (
              <Button
                key={index}
                variant={selectedCategory === category.value ? "default" : "outline"}
                className={selectedCategory === category.value
                  ? "ai-button-primary shadow-elegant" 
                  : "ai-button-outline hover:scale-105 transition-all"}
                size="lg"
                onClick={() => handleCategoryChange(category.value)}
              >
                {isRTL ? category.ar : category.en}
              </Button>
            ))}
          </div>
          <div className="text-center mt-6">
            <p className="text-muted-foreground">
              {isRTL 
                ? `عرض ${articles.length} من ${totalArticles} مقالة` 
                : `Showing ${articles.length} of ${totalArticles} articles`}
            </p>
          </div>
        </div>
      </section>

      {/* Blog Posts */}
      <section className="py-20 bg-gradient-to-b from-background via-muted/20 to-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold gradient-text mb-4">
              {selectedCategory 
                ? (isRTL ? `مقالات ${selectedCategory}` : `${selectedCategory} Articles`) 
                : (isRTL ? 'أحدث المقالات' : 'Latest Articles')}
            </h2>
            <p className="text-muted-foreground text-lg">
              {isRTL ? 'استكشف مجموعة متنوعة من المقالات المتخصصة' : 'Explore specialized articles'}
            </p>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : articles.length === 0 ? (
            <div className="text-center py-20">
              <BookOpen className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
              <p className="text-xl text-muted-foreground">
                {isRTL ? 'لا توجد مقالات في هذه الفئة' : 'No articles in this category'}
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
                {articles.map((post, index) => (
                  <Card 
                    key={post.id} 
                    className="ai-card group cursor-pointer hover:shadow-elegant overflow-hidden"
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <Link to={`/blog/${post.id}`}>
                      <div className="aspect-video relative overflow-hidden">
                        {post.image ? (
                          <img 
                            src={post.image} 
                            alt={isRTL ? post.title_ar : post.title}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                            loading="lazy"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-primary via-primary/80 to-accent" />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/40 to-transparent"></div>
                        <div className="absolute top-4 right-4">
                          <Badge className="bg-primary/90 backdrop-blur-sm shadow-lg">
                            {post.category}
                          </Badge>
                        </div>
                      </div>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-xl font-bold group-hover:text-primary transition-colors line-clamp-2 mb-3">
                          {isRTL ? post.title_ar : post.title}
                        </CardTitle>
                        <CardDescription className="line-clamp-3 text-base leading-relaxed">
                          {isRTL ? post.excerpt_ar : post.excerpt}
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center justify-between text-sm text-muted-foreground mb-4 pb-4 border-b border-border/50">
                          <div className="flex items-center gap-2">
                            <User className="h-4 w-4 text-primary" />
                            <span className="font-medium">{post.author}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="h-4 w-4 text-primary" />
                            <span>{isRTL ? '5 دقائق' : '5 min'}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                          <Calendar className="h-4 w-4" />
                          <span>{new Date(post.created_at || Date.now()).toLocaleDateString(isRTL ? 'ar-SA' : 'en-US')}</span>
                        </div>
                        <Button className="w-full ai-button-primary group" size="lg">
                          {isRTL ? 'قراءة المزيد' : 'Read More'}
                          <ArrowRight className={`h-5 w-5 ${isRTL ? 'mr-2' : 'ml-2'} group-hover:translate-x-1 transition-transform`} />
                        </Button>
                      </CardContent>
                    </Link>
                  </Card>
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="ai-button-outline"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  
                  <div className="flex items-center gap-2">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                      // Show first page, last page, current page, and pages around current
                      if (
                        page === 1 ||
                        page === totalPages ||
                        (page >= currentPage - 1 && page <= currentPage + 1)
                      ) {
                        return (
                          <Button
                            key={page}
                            variant={currentPage === page ? "default" : "outline"}
                            onClick={() => handlePageChange(page)}
                            className={currentPage === page ? "ai-button-primary" : "ai-button-outline"}
                          >
                            {page}
                          </Button>
                        );
                      } else if (page === currentPage - 2 || page === currentPage + 2) {
                        return <span key={page} className="px-2">...</span>;
                      }
                      return null;
                    })}
                  </div>

                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="ai-button-outline"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </section>
      {/* CTA - News Section */}
      <section className="py-16 bg-gradient-to-br from-primary/5 via-muted/30 to-background border-t border-border/50">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold gradient-text mb-4">
              {isRTL ? 'تابع آخر أخبار الذكاء الاصطناعي' : 'Follow the Latest AI News'}
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              {isRTL 
                ? 'اطلع على أحدث الأخبار والتطورات من أهم المصادر العالمية في مجال الذكاء الاصطناعي'
                : 'Stay updated with the latest developments from top global AI sources'
              }
            </p>
            <Button asChild size="lg" className="ai-button-primary">
              <Link to="/news">
                <Newspaper className="h-5 w-5" />
                {isRTL ? 'تصفح الأخبار' : 'Browse News'}
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Blog;