import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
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
      <section className="py-10 border-b border-border">
        <div className="container mx-auto px-4">
          <Button variant="ghost" asChild>
            <Link to="/articles">
              <ArrowLeft className="h-4 w-4" /> {isRTL ? 'رجوع' : 'Back'}
            </Link>
          </Button>
          <h1 className="heading-lg mt-4 mb-3">{title}</h1>
          <p className="text-muted-foreground mb-6">{article.author} • {new Date(article.created_at || '').toLocaleDateString(isRTL ? 'ar' : 'en')}</p>
          {article.image && (
            <img src={article.image} alt={title} className="w-full rounded-lg border border-border mb-6" loading="lazy" />
          )}
          <article className="prose dark:prose-invert max-w-none">
            <div dangerouslySetInnerHTML={{ __html: content || '' }} />
          </article>
        </div>
      </section>
    </div>
  );
};

export default ArticleDetails;
