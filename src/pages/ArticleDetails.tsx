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
      <section className="relative py-20 overflow-hidden border-b border-border/50">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-accent/5 to-background"></div>
        <div className="container mx-auto px-4 relative z-10">
          <Button variant="ghost" className="mb-6 hover:translate-x-2 transition-transform" asChild>
            <Link to="/articles">
              <ArrowLeft className="h-4 w-4 ml-2" /> {isRTL ? 'رجوع إلى المقالات' : 'Back to Articles'}
            </Link>
          </Button>
          
          {article.image && (
            <div className="aspect-video max-w-5xl mx-auto rounded-2xl overflow-hidden shadow-elegant mb-8">
              <img 
                src={article.image} 
                alt={title} 
                className="w-full h-full object-cover" 
                loading="lazy" 
              />
            </div>
          )}
          
          <div className="max-w-4xl mx-auto text-center">
            <div className="flex items-center justify-center gap-4 mb-6">
              <Badge className="bg-primary/90 backdrop-blur-sm shadow-lg text-base px-4 py-1">
                {article.category}
              </Badge>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold gradient-text mb-6 leading-tight">
              {title}
            </h1>
            <div className="flex items-center justify-center gap-6 text-muted-foreground mb-4">
              <div className="flex items-center gap-2">
                <User className="h-5 w-5 text-primary" />
                <span className="font-medium">{article.author}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-primary" />
                <span>{new Date(article.created_at || '').toLocaleDateString(isRTL ? 'ar-SA' : 'en-US')}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-primary" />
                <span>5 دقائق</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Article Content */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <article className="prose dark:prose-invert max-w-4xl mx-auto prose-lg prose-headings:gradient-text prose-a:text-primary prose-strong:text-foreground prose-code:text-primary">
            <div dangerouslySetInnerHTML={{ __html: content || '' }} />
          </article>
        </div>
      </section>
    </div>
  );
};

export default ArticleDetails;
