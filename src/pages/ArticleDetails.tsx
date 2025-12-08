import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, ArrowRight, User, Calendar, Clock, Share2, Bookmark, Eye } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

// Import category images
import blogAiTech from '@/assets/blog-ai-tech.jpg';
import blogAiEthics from '@/assets/blog-ai-ethics.jpg';
import blogAiResearch from '@/assets/blog-ai-research.jpg';
import blogAiEducation from '@/assets/blog-ai-education.jpg';
import blogHero from '@/assets/blog-hero.jpg';

interface Article {
  id: string;
  title: string;
  title_ar?: string;
  content: string;
  content_ar?: string;
  excerpt?: string;
  excerpt_ar?: string;
  author?: string;
  image?: string;
  created_at?: string;
  category?: string;
}

interface RelatedArticle {
  id: string;
  title: string;
  title_ar?: string;
  excerpt?: string;
  excerpt_ar?: string;
  image?: string;
  category?: string;
  created_at?: string;
}

// Get category-specific image
const getCategoryImage = (category?: string): string => {
  if (!category) return blogHero;
  
  const lowerCategory = category.toLowerCase();
  
  if (lowerCategory.includes('ethics') || lowerCategory.includes('أخلاق')) {
    return blogAiEthics;
  }
  if (lowerCategory.includes('research') || lowerCategory.includes('بحث') || lowerCategory.includes('بحوث')) {
    return blogAiResearch;
  }
  if (lowerCategory.includes('education') || lowerCategory.includes('تعليم') || lowerCategory.includes('تعلم')) {
    return blogAiEducation;
  }
  if (lowerCategory.includes('technology') || lowerCategory.includes('تقنية') || lowerCategory.includes('تكنولوجيا')) {
    return blogAiTech;
  }
  
  return blogHero;
};

const ArticleDetails: React.FC = () => {
  const { id } = useParams();
  const { isRTL } = useLanguage();
  const [article, setArticle] = useState<Article | null>(null);
  const [relatedArticles, setRelatedArticles] = useState<RelatedArticle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchArticle = async () => {
      const { data, error } = await supabase
        .from('articles')
        .select('*')
        .eq('id', id)
        .single();
      
      if (!error && data) {
        setArticle(data as unknown as Article);
        
        // Fetch related articles from the same category
        const { data: related } = await supabase
          .from('articles')
          .select('id, title, title_ar, excerpt, excerpt_ar, image, category, created_at')
          .eq('category', data.category)
          .neq('id', id)
          .limit(3);
        
        if (related) {
          setRelatedArticles(related as unknown as RelatedArticle[]);
        }
      }
      setLoading(false);
    };
    fetchArticle();
  }, [id]);

  useEffect(() => {
    const titleText = article ? `${isRTL ? (article.title_ar || article.title) : article.title} | AI HUB` : 'Article | AI HUB';
    document.title = titleText;
    const meta = document.querySelector('meta[name="description"]') || document.createElement('meta');
    meta.setAttribute('name', 'description');
    meta.setAttribute('content', article ? (article.excerpt_ar || article.excerpt || '') : 'Article details');
    if (!meta.parentNode) document.head.appendChild(meta);
  }, [article, isRTL]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-primary/20"></div>
          <p className="text-muted-foreground">{isRTL ? 'جارِ التحميل...' : 'Loading...'}</p>
        </div>
      </div>
    );
  }
  
  if (!article) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">{isRTL ? 'لم يتم العثور على المقال' : 'Article not found'}</h2>
          <Button asChild>
            <Link to="/blog">{isRTL ? 'العودة للمدونة' : 'Back to Blog'}</Link>
          </Button>
        </div>
      </div>
    );
  }

  const title = isRTL ? article.title_ar || article.title : article.title;
  const content = isRTL ? article.content_ar || article.content : article.content;
  const articleImage = article.image && !article.image.includes('placeholder') && !article.image.includes('126f82b7') 
    ? article.image 
    : getCategoryImage(article.category);
  const BackArrow = isRTL ? ArrowRight : ArrowLeft;

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section with Image */}
      <section className="relative h-[50vh] min-h-[400px] overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0">
          <img 
            src={articleImage} 
            alt={title} 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-background/20"></div>
        </div>
        
        {/* Content */}
        <div className="container mx-auto px-4 h-full flex flex-col justify-end pb-12 relative z-10">
          <Button 
            variant="ghost" 
            className="mb-6 w-fit bg-background/20 backdrop-blur-sm hover:bg-background/40 transition-all" 
            asChild
          >
            <Link to="/blog">
              <BackArrow className={`h-4 w-4 ${isRTL ? 'ml-2' : 'mr-2'}`} /> 
              {isRTL ? 'رجوع إلى المدونة' : 'Back to Blog'}
            </Link>
          </Button>
          
          <div className="max-w-4xl">
            <div className="flex items-center gap-3 mb-4 flex-wrap">
              <Badge className="bg-primary text-primary-foreground shadow-lg text-sm px-4 py-1.5">
                {article.category}
              </Badge>
            </div>
            
            <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6 leading-tight drop-shadow-lg">
              {title}
            </h1>
            
            <div className="flex items-center gap-6 flex-wrap text-sm">
              <div className="flex items-center gap-2 bg-background/30 backdrop-blur-sm px-3 py-1.5 rounded-full">
                <User className="h-4 w-4 text-primary" />
                <span className="font-medium">{article.author}</span>
              </div>
              <div className="flex items-center gap-2 bg-background/30 backdrop-blur-sm px-3 py-1.5 rounded-full">
                <Calendar className="h-4 w-4 text-primary" />
                <span>{new Date(article.created_at || '').toLocaleDateString(isRTL ? 'ar-SA' : 'en-US')}</span>
              </div>
              <div className="flex items-center gap-2 bg-background/30 backdrop-blur-sm px-3 py-1.5 rounded-full">
                <Clock className="h-4 w-4 text-primary" />
                <span>{isRTL ? '5 دقائق قراءة' : '5 min read'}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Article Actions */}
      <section className="border-b border-border/50 sticky top-0 bg-background/95 backdrop-blur-sm z-20">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between py-4 max-w-4xl mx-auto">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Eye className="h-4 w-4" />
              <span>{isRTL ? 'مقال مميز' : 'Featured Article'}</span>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" className="h-9 w-9">
                <Share2 className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" className="h-9 w-9">
                <Bookmark className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Article Content */}
      <section className="py-12 md:py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            {/* Featured Image in Content */}
            <div className="mb-10 rounded-2xl overflow-hidden shadow-2xl">
              <img 
                src={articleImage} 
                alt={title}
                className="w-full h-auto object-cover"
              />
            </div>
            
            {/* Article Text Content */}
            <article 
              className="article-content"
              style={{
                fontSize: '1.125rem',
                lineHeight: '1.9',
                color: 'hsl(var(--foreground))'
              }}
            >
              <div 
                className="space-y-6"
                style={{
                  fontFamily: isRTL ? "'Tajawal', 'Cairo', sans-serif" : "'Inter', sans-serif"
                }}
                dangerouslySetInnerHTML={{ __html: content || '' }} 
              />
            </article>
            
            {/* Article Footer */}
            <div className="mt-12 pt-8 border-t border-border">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                    <User className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">{article.author}</p>
                    <p className="text-sm text-muted-foreground">{isRTL ? 'كاتب المقال' : 'Article Author'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Button variant="outline" size="sm" className="gap-2">
                    <Share2 className="h-4 w-4" />
                    {isRTL ? 'مشاركة' : 'Share'}
                  </Button>
                  <Button variant="outline" size="sm" className="gap-2">
                    <Bookmark className="h-4 w-4" />
                    {isRTL ? 'حفظ' : 'Save'}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Related Articles Section */}
      {relatedArticles.length > 0 && (
        <section className="py-16 bg-muted/30 border-t border-border/50">
          <div className="container mx-auto px-4">
            <div className="max-w-6xl mx-auto">
              <h2 className="text-2xl md:text-3xl font-bold mb-8 text-center">
                {isRTL ? 'مقالات ذات صلة' : 'Related Articles'}
              </h2>
              
              <div className="grid md:grid-cols-3 gap-6">
                {relatedArticles.map((related) => {
                  const relatedTitle = isRTL ? related.title_ar || related.title : related.title;
                  const relatedExcerpt = isRTL ? related.excerpt_ar || related.excerpt : related.excerpt;
                  const relatedImage = related.image && !related.image.includes('placeholder') && !related.image.includes('126f82b7')
                    ? related.image
                    : getCategoryImage(related.category);
                  
                  return (
                    <Link 
                      key={related.id} 
                      to={`/blog/${related.id}`}
                      className="group bg-card rounded-xl overflow-hidden border border-border/50 hover:border-primary/50 transition-all hover:shadow-lg"
                    >
                      <div className="aspect-video overflow-hidden">
                        <img 
                          src={relatedImage} 
                          alt={relatedTitle}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <div className="p-4">
                        <Badge variant="secondary" className="mb-2 text-xs">
                          {related.category}
                        </Badge>
                        <h3 className="font-semibold text-lg mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                          {relatedTitle}
                        </h3>
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {relatedExcerpt}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="py-16 border-t border-border/50">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-2xl md:text-3xl font-bold gradient-text mb-4">
              {isRTL ? 'اكتشف المزيد من المقالات' : 'Discover More Articles'}
            </h2>
            <p className="text-muted-foreground mb-8">
              {isRTL ? 'تصفح مكتبتنا الشاملة من المقالات المتخصصة في الذكاء الاصطناعي' : 'Browse our comprehensive library of AI specialized articles'}
            </p>
            <Button asChild className="ai-button-primary" size="lg">
              <Link to="/blog">
                {isRTL ? 'تصفح جميع المقالات' : 'Browse All Articles'}
                <BackArrow className={`h-5 w-5 ${isRTL ? 'mr-2' : 'ml-2'}`} />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ArticleDetails;
