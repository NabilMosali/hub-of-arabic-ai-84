import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

interface NewsItem {
  id: string;
  title: string;
  title_ar?: string;
  summary?: string;
  summary_ar?: string;
  source?: string;
  link?: string;
  created_at?: string;
  category?: string;
}

const NewsDetails: React.FC = () => {
  const { id } = useParams();
  const { isRTL } = useLanguage();
  const [news, setNews] = useState<NewsItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNews = async () => {
      const { data, error } = await supabase
        .from('news')
        .select('*')
        .eq('id', id)
        .single();
      if (!error) setNews(data as unknown as NewsItem);
      setLoading(false);
    };
    fetchNews();
  }, [id]);

  useEffect(() => {
    const titleText = news ? `${isRTL ? (news.title_ar || news.title) : news.title} | AI HUB` : 'News | AI HUB';
    document.title = titleText;
    const meta = document.querySelector('meta[name="description"]') || document.createElement('meta');
    meta.setAttribute('name', 'description');
    meta.setAttribute('content', news ? (news.summary_ar || news.summary || '') : 'News details');
    if (!meta.parentNode) document.head.appendChild(meta);
  }, [news, isRTL]);

  if (loading) return <div className="container mx-auto px-4 py-16">{isRTL ? 'جارِ التحميل...' : 'Loading...'}</div>;
  if (!news) return <div className="container mx-auto px-4 py-16">{isRTL ? 'لم يتم العثور على الخبر' : 'News not found'}</div>;

  const title = isRTL ? news.title_ar || news.title : news.title;
  const summary = isRTL ? news.summary_ar || news.summary : news.summary;

  return (
    <div className="min-h-screen bg-background">
      <section className="py-10 border-b border-border">
        <div className="container mx-auto px-4">
          <Button variant="ghost" asChild>
            <Link to="/news">
              <ArrowLeft className="h-4 w-4" /> {isRTL ? 'رجوع' : 'Back'}
            </Link>
          </Button>
          <h1 className="heading-lg mt-4 mb-3">{title}</h1>
          <p className="text-muted-foreground mb-6">{news.source} • {new Date(news.created_at || '').toLocaleDateString(isRTL ? 'ar' : 'en')}</p>
          <p className="text-foreground text-lg mb-6">{summary}</p>
          {news.link && (
            <Button className="ai-button-primary" asChild>
              <a href={news.link} target="_blank" rel="noopener noreferrer">
                {isRTL ? 'المصدر' : 'Source'} <ExternalLink className="h-4 w-4 ml-2 rtl:mr-2 rtl:ml-0" />
              </a>
            </Button>
          )}
        </div>
      </section>
    </div>
  );
};

export default NewsDetails;
