import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock, TrendingUp, Zap, ExternalLink, Newspaper } from 'lucide-react';
import { cn } from '@/lib/utils';

interface NewsCardProps {
  id: string;
  title: string;
  summary?: string;
  image?: string;
  source: string;
  category: string;
  createdAt: string;
  trending?: boolean;
  urgent?: boolean;
  isRTL?: boolean;
  variant?: 'default' | 'featured' | 'compact' | 'horizontal';
  className?: string;
}

// صور Unsplash حقيقية ومتنوعة حسب الفئة
const CATEGORY_IMAGES: Record<string, string[]> = {
  technology: [
    'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&q=80', // AI robot
    'https://images.unsplash.com/photo-1555255707-c07966088b7b?w=800&q=80', // circuit board
    'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&q=80', // tech abstract
    'https://images.unsplash.com/photo-1531746790731-6c087fecd65a?w=800&q=80', // AI face
    'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=800&q=80', // robot head
    'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800&q=80', // white robot
    'https://images.unsplash.com/photo-1535378620166-273708d44e4c?w=800&q=80', // AI brain
    'https://images.unsplash.com/photo-1676299081847-c3a8e67d5617?w=800&q=80', // ChatGPT style
    'https://images.unsplash.com/photo-1684163761882-ae3c1a020a47?w=800&q=80', // AI illustration
  ],
  business: [
    'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80', // analytics
    'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&q=80', // dashboard
    'https://images.unsplash.com/photo-1553729459-efe14ef6055d?w=800&q=80', // money growth
    'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800&q=80', // trading
    'https://images.unsplash.com/photo-1559526324-593bc073d938?w=800&q=80', // startup office
    'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=800&q=80', // team work
    'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=800&q=80', // business tech
  ],
  research: [
    'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=800&q=80', // research lab
    'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=800&q=80', // scientist woman
    'https://images.unsplash.com/photo-1576086213369-97a306d36557?w=800&q=80', // neural network
    'https://images.unsplash.com/photo-1580894894513-541e068a3e2b?w=800&q=80', // code screen
    'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&q=80', // coding laptop
    'https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?w=800&q=80', // data center
    'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&q=80', // server room
  ],
  updates: [
    'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800&q=80', // news
    'https://images.unsplash.com/photo-1495020689067-958852a7765e?w=800&q=80', // newspaper
    'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=800&q=80', // mobile news
    'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=800&q=80', // presentation
    'https://images.unsplash.com/photo-1512758017271-d7b84c2113f1?w=800&q=80', // typing
  ],
  products: [
    'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&q=80',
    'https://images.unsplash.com/photo-1696446702183-cbd5ff9c7e0e?w=800&q=80',
    'https://images.unsplash.com/photo-1684163761882-ae3c1a020a47?w=800&q=80',
    'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=800&q=80',
  ],
  models: [
    'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=800&q=80',
    'https://images.unsplash.com/photo-1676299081847-c3a8e67d5617?w=800&q=80',
    'https://images.unsplash.com/photo-1535378620166-273708d44e4c?w=800&q=80',
    'https://images.unsplash.com/photo-1531746790731-6c087fecd65a?w=800&q=80',
  ],
  policies: [
    'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=800&q=80',
    'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=800&q=80',
    'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80',
  ],
  investments: [
    'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800&q=80',
    'https://images.unsplash.com/photo-1553729459-efe14ef6055d?w=800&q=80',
    'https://images.unsplash.com/photo-1559526324-593bc073d938?w=800&q=80',
  ],
  opensource: [
    'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&q=80',
    'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&q=80',
    'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=800&q=80',
  ],
  general: [
    'https://images.unsplash.com/photo-1655720828018-edd2daec9349?w=800&q=80',
    'https://images.unsplash.com/photo-1593376893114-1aed528d80cf?w=800&q=80',
    'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800&q=80',
    'https://images.unsplash.com/photo-1515378791036-0648a3ef77b2?w=800&q=80',
    'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800&q=80',
  ]
};

// Get random image from category with consistent seed based on title
const getCategoryImage = (category: string, title?: string): string => {
  const images = CATEGORY_IMAGES[category.toLowerCase()] || CATEGORY_IMAGES['general'];
  // Use title hash for consistent image per news item
  if (title) {
    const hash = title.split('').reduce((a, b) => ((a << 5) - a + b.charCodeAt(0)) | 0, 0);
    return images[Math.abs(hash) % images.length];
  }
  return images[Math.floor(Math.random() * images.length)];
};

// تنسيق التاريخ النسبي
const formatRelativeDate = (dateString: string, isRTL: boolean): string => {
  const date = new Date(dateString);
  const now = new Date();
  const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
  
  if (diffInHours < 1) return isRTL ? 'منذ دقائق' : 'Minutes ago';
  if (diffInHours < 24) return isRTL ? `منذ ${diffInHours} ساعة` : `${diffInHours}h ago`;
  if (diffInHours < 48) return isRTL ? 'أمس' : 'Yesterday';
  const days = Math.floor(diffInHours / 24);
  if (days < 7) return isRTL ? `منذ ${days} أيام` : `${days}d ago`;
  return date.toLocaleDateString(isRTL ? 'ar-SA' : 'en-US', { 
    month: 'short', 
    day: 'numeric' 
  });
};

const NewsCard: React.FC<NewsCardProps> = ({
  id,
  title,
  summary,
  image,
  source,
  category,
  createdAt,
  trending = false,
  urgent = false,
  isRTL = false,
  variant = 'default',
  className,
}) => {
  const displayImage = image && image.startsWith('http') && !image.includes('placeholder') 
    ? image 
    : getCategoryImage(category, title);
  const formattedDate = formatRelativeDate(createdAt, isRTL);

  if (variant === 'featured') {
    return (
      <Link to={`/news/${id}`} className="block group">
        <Card className={cn(
          "overflow-hidden border-0 shadow-2xl hover:shadow-3xl transition-all duration-500",
          "bg-gradient-to-br from-card via-card to-muted/20",
          className
        )}>
          <div className="relative h-[400px] md:h-[500px] overflow-hidden">
            <img 
              src={displayImage} 
              alt={title}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
              onError={(e) => {
                e.currentTarget.src = getCategoryImage(category, title);
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
            
            {/* Badges */}
            <div className="absolute top-4 right-4 rtl:left-4 rtl:right-auto flex gap-2 flex-wrap">
              {urgent && (
                <Badge variant="destructive" className="animate-pulse shadow-lg backdrop-blur-sm">
                  <Zap className="h-3 w-3 mr-1 rtl:ml-1 rtl:mr-0" />
                  {isRTL ? 'عاجل' : 'Breaking'}
                </Badge>
              )}
              {trending && (
                <Badge className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white shadow-lg">
                  <TrendingUp className="h-3 w-3 mr-1 rtl:ml-1 rtl:mr-0" />
                  {isRTL ? 'رائج' : 'Trending'}
                </Badge>
              )}
            </div>
            
            {/* Content */}
            <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8 text-white">
              <Badge variant="secondary" className="mb-4 bg-white/20 text-white border-0 backdrop-blur-sm">
                {category}
              </Badge>
              <h2 className="text-2xl md:text-4xl font-bold mb-4 group-hover:text-primary transition-colors leading-tight">
                {title}
              </h2>
              {summary && (
                <p className="text-white/85 text-lg line-clamp-2 mb-6 leading-relaxed">
                  {summary}
                </p>
              )}
              <div className="flex items-center gap-4 text-sm text-white/70">
                <span className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-3 py-1.5 rounded-full">
                  <Clock className="h-4 w-4" />
                  {formattedDate}
                </span>
                <span className="bg-white/10 backdrop-blur-sm px-3 py-1.5 rounded-full">{source}</span>
              </div>
            </div>
          </div>
        </Card>
      </Link>
    );
  }

  if (variant === 'horizontal') {
    return (
      <Link to={`/news/${id}`} className="block group">
        <Card className={cn(
          "overflow-hidden hover:shadow-xl transition-all duration-300 border border-border/50 hover:border-primary/30",
          className
        )}>
          <div className="flex flex-col md:flex-row">
            <div className="relative w-full md:w-72 h-48 md:h-auto overflow-hidden flex-shrink-0">
              <img 
                src={displayImage} 
                alt={title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                onError={(e) => {
                  e.currentTarget.src = getCategoryImage(category, title);
                }}
              />
              {(trending || urgent) && (
                <div className="absolute top-3 right-3 rtl:left-3 rtl:right-auto flex gap-1">
                  {urgent && <Badge variant="destructive" className="text-xs"><Zap className="h-2 w-2" /></Badge>}
                  {trending && <Badge className="text-xs bg-yellow-500"><TrendingUp className="h-2 w-2" /></Badge>}
                </div>
              )}
            </div>
            <CardContent className="p-5 flex flex-col justify-between flex-1">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Badge variant="secondary" className="text-xs">{category}</Badge>
                  <span className="text-xs text-muted-foreground">{source}</span>
                </div>
                <h3 className="font-bold text-xl mb-3 line-clamp-2 group-hover:text-primary transition-colors">
                  {title}
                </h3>
                {summary && (
                  <p className="text-muted-foreground text-sm line-clamp-3 leading-relaxed">
                    {summary}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground mt-4 pt-4 border-t border-border/50">
                <Clock className="h-3.5 w-3.5" />
                {formattedDate}
              </div>
            </CardContent>
          </div>
        </Card>
      </Link>
    );
  }

  if (variant === 'compact') {
    return (
      <Link to={`/news/${id}`} className="block group">
        <div className={cn(
          "flex gap-4 p-4 rounded-xl hover:bg-muted/50 transition-colors",
          className
        )}>
          <div className="w-20 h-20 rounded-lg overflow-hidden flex-shrink-0">
            <img 
              src={displayImage} 
              alt={title}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.currentTarget.src = getCategoryImage(category, title);
              }}
            />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-medium text-sm line-clamp-2 group-hover:text-primary transition-colors mb-1">
              {title}
            </h4>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span>{source}</span>
              <span>•</span>
              <span>{formattedDate}</span>
            </div>
          </div>
        </div>
      </Link>
    );
  }

  // Default variant
  return (
    <Link to={`/news/${id}`} className="block group">
      <Card className={cn(
        "h-full overflow-hidden hover:shadow-xl transition-all duration-300",
        "border border-border/50 hover:border-primary/30 bg-card",
        className
      )}>
        <div className="relative h-52 overflow-hidden">
          <img 
            src={displayImage} 
            alt={title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={(e) => {
              e.currentTarget.src = getCategoryImage(category, title);
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          {(trending || urgent) && (
            <div className="absolute top-3 right-3 rtl:left-3 rtl:right-auto flex gap-1">
              {urgent && <Badge variant="destructive" className="text-xs shadow-lg"><Zap className="h-2 w-2" /></Badge>}
              {trending && <Badge className="text-xs bg-yellow-500 text-black shadow-lg"><TrendingUp className="h-2 w-2" /></Badge>}
            </div>
          )}
        </div>
        <CardContent className="p-5">
          <Badge variant="secondary" className="mb-3 text-xs font-medium">
            {category}
          </Badge>
          <h3 className="font-bold text-lg mb-3 line-clamp-2 group-hover:text-primary transition-colors leading-snug">
            {title}
          </h3>
          {summary && (
            <p className="text-muted-foreground text-sm line-clamp-2 mb-4 leading-relaxed">
              {summary}
            </p>
          )}
          <div className="flex items-center justify-between text-xs text-muted-foreground pt-3 border-t border-border/50">
            <span className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-primary" />
              {formattedDate}
            </span>
            <span className="font-medium">{source}</span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
};

export default NewsCard;
