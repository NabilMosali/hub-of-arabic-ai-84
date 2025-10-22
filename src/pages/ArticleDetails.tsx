import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, User, Calendar, Clock } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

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

const ArticleDetails: React.FC = () => {
  const { id } = useParams();
  const { isRTL } = useLanguage();
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchArticle = async () => {
      const { data, error } = await supabase
        .from('articles')
        .select('*')
        .eq('id', id)
        .single();
      if (!error) setArticle(data as unknown as Article);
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

  if (loading) return <div className="container mx-auto px-4 py-16">{isRTL ? 'جارِ التحميل...' : 'Loading...'}</div>;
  if (!article) return <div className="container mx-auto px-4 py-16">{isRTL ? 'لم يتم العثور على المقال' : 'Article not found'}</div>;

  const title = isRTL ? article.title_ar || article.title : article.title;
  const content = isRTL ? article.content_ar || article.content : article.content;

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative py-16 overflow-hidden border-b border-border/50">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-accent/5 to-background"></div>
        <div className="container mx-auto px-4 relative z-10">
          <Button variant="ghost" className="mb-6 hover:translate-x-2 transition-transform" asChild>
            <Link to="/blog">
              <ArrowLeft className={`h-4 w-4 ${isRTL ? 'ml-2' : 'mr-2'}`} /> 
              {isRTL ? 'رجوع إلى المدونة' : 'Back to Blog'}
            </Link>
          </Button>
          
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center gap-4 mb-6 flex-wrap">
              <Badge className="bg-primary/90 backdrop-blur-sm shadow-lg text-base px-4 py-1">
                {article.category}
              </Badge>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-primary" />
                  <span>{new Date(article.created_at || '').toLocaleDateString(isRTL ? 'ar-SA' : 'en-US')}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-primary" />
                  <span>{isRTL ? '5 دقائق قراءة' : '5 min read'}</span>
                </div>
              </div>
            </div>
            
            <h1 className="text-3xl md:text-5xl font-bold gradient-text mb-6 leading-tight">
              {title}
            </h1>
            
            <div className="flex items-center gap-3 mb-8 pb-6 border-b border-border/50">
              <div className="flex items-center gap-2">
                <User className="h-5 w-5 text-primary" />
                <span className="font-medium text-lg">{article.author}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Image */}
      {article.image && (
        <section className="py-8 bg-muted/20">
          <div className="container mx-auto px-4">
            <div className="aspect-video max-w-5xl mx-auto rounded-2xl overflow-hidden shadow-elegant">
              <img 
                src={article.image} 
                alt={title} 
                className="w-full h-full object-cover" 
                loading="lazy" 
              />
            </div>
          </div>
        </section>
      )}

      {/* Article Content */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <article className="prose dark:prose-invert max-w-4xl mx-auto prose-lg
            prose-headings:font-bold prose-headings:gradient-text prose-headings:mb-4 prose-headings:mt-8
            prose-h2:text-3xl prose-h3:text-2xl prose-h4:text-xl prose-h5:text-lg
            prose-p:text-foreground/90 prose-p:leading-relaxed prose-p:mb-4
            prose-a:text-primary prose-a:no-underline hover:prose-a:underline
            prose-strong:text-foreground prose-strong:font-semibold
            prose-ul:my-6 prose-ul:list-disc prose-ul:pl-6
            prose-ol:my-6 prose-ol:list-decimal prose-ol:pl-6
            prose-li:text-foreground/90 prose-li:mb-2
            prose-code:text-primary prose-code:bg-muted prose-code:px-2 prose-code:py-1 prose-code:rounded
            prose-pre:bg-muted prose-pre:border prose-pre:border-border
            prose-blockquote:border-l-4 prose-blockquote:border-primary prose-blockquote:pl-4 prose-blockquote:italic
            prose-table:border-collapse prose-table:w-full
            prose-th:bg-muted prose-th:p-3 prose-th:text-left prose-th:font-semibold prose-th:border prose-th:border-border
            prose-td:p-3 prose-td:border prose-td:border-border
            prose-img:rounded-lg prose-img:shadow-md prose-img:my-8
            [&_h2]:scroll-mt-20 [&_h3]:scroll-mt-20 [&_h4]:scroll-mt-20">
            <div dangerouslySetInnerHTML={{ __html: content || '' }} />
          </article>
        </div>
      </section>

      {/* Related Articles Section */}
      <section className="py-16 bg-muted/20 border-t border-border/50">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl font-bold gradient-text mb-4">
              {isRTL ? 'مقالات ذات صلة' : 'Related Articles'}
            </h2>
            <p className="text-muted-foreground mb-8">
              {isRTL ? 'اكتشف المزيد من المقالات المتخصصة' : 'Discover more specialized articles'}
            </p>
            <Button asChild className="ai-button-primary" size="lg">
              <Link to="/blog">
                {isRTL ? 'تصفح جميع المقالات' : 'Browse All Articles'}
                <ArrowLeft className={`h-5 w-5 ${isRTL ? 'mr-2' : 'ml-2'}`} />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ArticleDetails;
