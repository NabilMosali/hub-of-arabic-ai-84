import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, ArrowRight, ExternalLink, Clock, Newspaper, TrendingUp, Share2, Bookmark, Zap, Calendar } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import FormattedContent from '@/components/common/FormattedContent';
import NewsCard from '@/components/common/NewsCard';

interface NewsItem {
  id: string;
  title: string;
  title_ar?: string;
  summary?: string;
  summary_ar?: string;
  content?: string;
  content_ar?: string;
  source?: string;
  url?: string;
  image?: string;
  created_at?: string;
  category?: string;
  trending?: boolean;
  urgent?: boolean;
}

const getCategoryImage = (category?: string): string => {
  const categoryImages: Record<string, string> = {
    'products': 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=1200&q=80',
    'models': 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=1200&q=80',
    'policies': 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=1200&q=80',
    'investments': 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=1200&q=80',
    'opensource': 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1200&q=80',
  };
  return categoryImages[category?.toLowerCase() || ''] || 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=1200&q=80';
};

const NewsDetails: React.FC = () => {
  const { id } = useParams();
  const { isRTL } = useLanguage();
  const [news, setNews] = useState<NewsItem | null>(null);
  const [relatedNews, setRelatedNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNews = async () => {
      const { data, error } = await supabase
        .from('news')
        .select('*')
        .eq('id', id)
        .single();
      
      if (!error && data) {
        setNews(data as unknown as NewsItem);
        
        // Fetch related news
        const { data: related } = await supabase
          .from('news')
          .select('*')
          .eq('category', data.category)
          .neq('id', id)
          .eq('published', true)
          .limit(3);
        
        if (related) setRelatedNews(related as unknown as NewsItem[]);
      }
      setLoading(false);
    };
    fetchNews();
  }, [id]);

  useEffect(() => {
    const titleText = news ? `${isRTL ? (news.title_ar || news.title) : news.title} | AI HUB` : 'News | AI HUB';
    document.title = titleText;
  }, [news, isRTL]);

  if (loading) return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="animate-pulse flex flex-col items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-primary/20"></div>
        <p className="text-muted-foreground">{isRTL ? 'جارِ التحميل...' : 'Loading...'}</p>
      </div>
    </div>
  );
  
  if (!news) return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center">
        <h2 className="text-2xl font-bold mb-4">{isRTL ? 'لم يتم العثور على الخبر' : 'News not found'}</h2>
        <Button asChild><Link to="/news">{isRTL ? 'العودة للأخبار' : 'Back to News'}</Link></Button>
      </div>
    </div>
  );

  const title = isRTL ? (news.title_ar || news.title) : (news.title || news.title_ar);
  const summary = isRTL ? (news.summary_ar || news.summary) : (news.summary || news.summary_ar);
  const content = isRTL ? (news.content_ar || news.content) : (news.content || news.content_ar);
  
  // تنظيف الملخص من النصوص غير المطلوبة حسب اللغة
  const cleanSummary = (text: string | undefined): string => {
    if (!text) return '';
    // إزالة روابط الصور markdown
    let cleaned = text.replace(/!\[[^\]]*\]\([^)]+\)/g, '');
    
    if (isRTL) {
      // للعربية: احتفظ فقط بالنص العربي
      const lines = cleaned.split('\n').filter(line => {
        const trimmed = line.trim();
        return !trimmed || /[\u0600-\u06FF]/.test(trimmed);
      });
      cleaned = lines.join('\n');
    } else {
      // للإنجليزية: أزل الأسطر العربية البحتة
      const lines = cleaned.split('\n').filter(line => {
        const trimmed = line.trim();
        if (!trimmed) return true;
        const hasArabic = /[\u0600-\u06FF]/.test(trimmed);
        const hasLatin = /[a-zA-Z]{3,}/.test(trimmed);
        return hasLatin || !hasArabic;
      });
      cleaned = lines.join('\n');
    }
    return cleaned.trim();
  };
  
  const displaySummary = cleanSummary(summary);
  const displayImage = news.image && news.image.startsWith('http') ? news.image : getCategoryImage(news.category);
  const BackArrow = isRTL ? ArrowRight : ArrowLeft;

  const formattedDate = new Date(news.created_at || '').toLocaleDateString(isRTL ? 'ar-SA' : 'en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative h-[50vh] min-h-[450px] overflow-hidden">
        <div className="absolute inset-0">
          <img src={displayImage} alt={title} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-background/20"></div>
        </div>
        
        <div className="container mx-auto px-4 h-full flex flex-col justify-end pb-12 relative z-10">
          <Button variant="ghost" className="mb-6 w-fit bg-background/20 backdrop-blur-sm hover:bg-background/40" asChild>
            <Link to="/news">
              <BackArrow className={`h-4 w-4 ${isRTL ? 'ml-2' : 'mr-2'}`} />
              {isRTL ? 'رجوع للأخبار' : 'Back to News'}
            </Link>
          </Button>
          
          <div className="max-w-4xl">
            <div className="flex items-center gap-3 mb-4 flex-wrap">
              <Badge className="bg-primary text-primary-foreground shadow-lg">{news.category}</Badge>
              {news.urgent && <Badge variant="destructive" className="animate-pulse"><Zap className="h-3 w-3 mr-1" />{isRTL ? 'عاجل' : 'Breaking'}</Badge>}
              {news.trending && <Badge className="bg-yellow-500 text-black"><TrendingUp className="h-3 w-3 mr-1" />{isRTL ? 'رائج' : 'Trending'}</Badge>}
            </div>
            
            <h1 className="text-3xl md:text-5xl font-bold text-foreground mb-6 leading-tight">{title}</h1>
            
            <div className="flex items-center gap-4 flex-wrap text-sm">
              <div className="flex items-center gap-2 bg-background/30 backdrop-blur-sm px-3 py-1.5 rounded-full">
                <Newspaper className="h-4 w-4 text-primary" />
                <span className="font-medium">{news.source}</span>
              </div>
              <div className="flex items-center gap-2 bg-background/30 backdrop-blur-sm px-3 py-1.5 rounded-full">
                <Calendar className="h-4 w-4 text-primary" />
                <span>{formattedDate}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Actions Bar */}
      <section className="border-b border-border/50 sticky top-0 bg-background/95 backdrop-blur-sm z-20">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between py-4 max-w-4xl mx-auto">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span>{isRTL ? 'خبر عاجل' : 'Latest News'}</span>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon"><Share2 className="h-4 w-4" /></Button>
              <Button variant="ghost" size="icon"><Bookmark className="h-4 w-4" /></Button>
            </div>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="py-12 md:py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            {/* Summary */}
            {displaySummary && (
              <div className="mb-10 p-6 bg-muted/50 rounded-2xl border-r-4 rtl:border-r-0 rtl:border-l-4 border-primary">
                <p className="text-lg text-foreground/90 leading-relaxed font-medium">{displaySummary}</p>
              </div>
            )}
            
            {/* Main Content */}
            {content ? (
              <FormattedContent content={content} isRTL={isRTL} />
            ) : (
              <div className="text-muted-foreground text-center py-8">
                <p>{isRTL ? 'لا يوجد محتوى تفصيلي لهذا الخبر' : 'No detailed content available'}</p>
              </div>
            )}
            
            {/* Source Link */}
            {news.url && (
              <div className="mt-12 pt-8 border-t border-border">
                <Button className="ai-button-primary" asChild>
                  <a href={news.url} target="_blank" rel="noopener noreferrer">
                    {isRTL ? 'قراءة المصدر الأصلي' : 'Read Original Source'}
                    <ExternalLink className="h-4 w-4 ml-2 rtl:mr-2 rtl:ml-0" />
                  </a>
                </Button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Related News */}
      {relatedNews.length > 0 && (
        <section className="py-16 bg-muted/30 border-t border-border/50">
          <div className="container mx-auto px-4">
            <h2 className="text-2xl md:text-3xl font-bold mb-8 text-center">
              {isRTL ? 'أخبار ذات صلة' : 'Related News'}
            </h2>
            <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
              {relatedNews.map((item) => (
                <NewsCard
                  key={item.id}
                  id={item.id}
                  title={isRTL ? item.title_ar || item.title : item.title}
                  summary={isRTL ? item.summary_ar || item.summary : item.summary}
                  image={item.image}
                  source={item.source || ''}
                  category={item.category || ''}
                  createdAt={item.created_at || ''}
                  trending={item.trending}
                  urgent={item.urgent}
                  isRTL={isRTL}
                />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default NewsDetails;
