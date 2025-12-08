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
      <section className="py-12 md:py-16">
        <div className="container mx-auto px-4">
          <article className="prose dark:prose-invert max-w-4xl mx-auto prose-lg
            prose-headings:font-bold prose-headings:text-foreground prose-headings:mb-4 prose-headings:mt-8
            prose-h2:text-2xl md:prose-h2:text-3xl prose-h3:text-xl md:prose-h3:text-2xl prose-h4:text-lg md:prose-h4:text-xl
            prose-p:text-foreground/90 prose-p:leading-relaxed prose-p:mb-6
            prose-a:text-primary prose-a:no-underline hover:prose-a:underline
            prose-strong:text-foreground prose-strong:font-semibold
            prose-ul:my-6 prose-ul:list-disc prose-ul:pl-6
            prose-ol:my-6 prose-ol:list-decimal prose-ol:pl-6
            prose-li:text-foreground/90 prose-li:mb-2
            prose-code:text-primary prose-code:bg-muted prose-code:px-2 prose-code:py-1 prose-code:rounded
            prose-pre:bg-muted prose-pre:border prose-pre:border-border prose-pre:rounded-lg
            prose-blockquote:border-l-4 prose-blockquote:border-primary prose-blockquote:bg-muted/50 prose-blockquote:pl-6 prose-blockquote:py-4 prose-blockquote:italic prose-blockquote:rounded-r-lg
            prose-table:border-collapse prose-table:w-full
            prose-th:bg-muted prose-th:p-3 prose-th:text-left prose-th:font-semibold prose-th:border prose-th:border-border
            prose-td:p-3 prose-td:border prose-td:border-border
            prose-img:rounded-xl prose-img:shadow-lg prose-img:my-8">
            <div dangerouslySetInnerHTML={{ __html: content || '' }} />
          </article>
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
