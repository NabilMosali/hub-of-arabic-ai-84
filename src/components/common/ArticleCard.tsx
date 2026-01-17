import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, Clock, User, ArrowRight, BookOpen } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ArticleCardProps {
  id: string;
  title: string;
  excerpt?: string;
  image?: string;
  author: string;
  category: string;
  createdAt: string;
  readTime?: string;
  isRTL?: boolean;
  variant?: 'default' | 'featured' | 'horizontal' | 'minimal';
  className?: string;
}

// صور بديلة حسب فئة المقال
const getCategoryImage = (category: string): string => {
  const categoryImages: Record<string, string> = {
    'تعلم الآلة': 'https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=800&q=80',
    'التعلم العميق': 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=800&q=80',
    'معالجة اللغة الطبيعية': 'https://images.unsplash.com/photo-1516110833967-0b5716ca1387?w=800&q=80',
    'الرؤية الحاسوبية': 'https://images.unsplash.com/photo-1559757175-0eb30cd8c063?w=800&q=80',
    'الروبوتات': 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800&q=80',
    'الشبكات العصبية': 'https://images.unsplash.com/photo-1545987796-200677ee1011?w=800&q=80',
    'الذكاء الاصطناعي الأخلاقي': 'https://images.unsplash.com/photo-1589254065878-42c9da997008?w=800&q=80',
    'Machine Learning': 'https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=800&q=80',
    'Deep Learning': 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=800&q=80',
  };
  return categoryImages[category] || 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&q=80';
};

const ArticleCard: React.FC<ArticleCardProps> = ({
  id,
  title,
  excerpt,
  image,
  author,
  category,
  createdAt,
  readTime = '5 min',
  isRTL = false,
  variant = 'default',
  className,
}) => {
  const displayImage = image && image.startsWith('http') && !image.includes('placeholder') 
    ? image 
    : getCategoryImage(category);
  
  const formattedDate = new Date(createdAt).toLocaleDateString(isRTL ? 'ar-SA' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });

  if (variant === 'featured') {
    return (
      <Link to={`/blog/${id}`} className="block group">
        <Card className={cn(
          "overflow-hidden border-0 shadow-2xl hover:shadow-3xl transition-all duration-500",
          "bg-gradient-to-br from-card via-card to-primary/5",
          className
        )}>
          <div className="grid md:grid-cols-2 gap-0">
            <div className="relative h-64 md:h-[400px] overflow-hidden">
              <img 
                src={displayImage} 
                alt={title}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                onError={(e) => {
                  e.currentTarget.src = getCategoryImage(category);
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-r from-transparent to-background/50 md:block hidden" />
            </div>
            <div className="p-8 flex flex-col justify-center">
              <Badge className="w-fit mb-4 bg-primary/10 text-primary border-primary/20">
                {category}
              </Badge>
              <h2 className="text-2xl md:text-3xl font-bold mb-4 group-hover:text-primary transition-colors leading-tight">
                {title}
              </h2>
              {excerpt && (
                <p className="text-muted-foreground text-lg mb-6 line-clamp-3 leading-relaxed">
                  {excerpt}
                </p>
              )}
              <div className="flex items-center gap-4 text-sm text-muted-foreground mb-6">
                <span className="flex items-center gap-2">
                  <User className="h-4 w-4 text-primary" />
                  {author}
                </span>
                <span className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-primary" />
                  {formattedDate}
                </span>
                <span className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-primary" />
                  {isRTL ? `${readTime} قراءة` : readTime}
                </span>
              </div>
              <Button className="ai-button-primary w-fit group/btn">
                {isRTL ? 'قراءة المقال' : 'Read Article'}
                <ArrowRight className={cn(
                  "h-4 w-4 group-hover/btn:translate-x-1 transition-transform",
                  isRTL ? "mr-2 rotate-180" : "ml-2"
                )} />
              </Button>
            </div>
          </div>
        </Card>
      </Link>
    );
  }

  if (variant === 'horizontal') {
    return (
      <Link to={`/blog/${id}`} className="block group">
        <Card className={cn(
          "overflow-hidden hover:shadow-xl transition-all duration-300 border border-border/50 hover:border-primary/30",
          className
        )}>
          <div className="flex flex-col sm:flex-row">
            <div className="relative w-full sm:w-64 h-48 sm:h-auto overflow-hidden flex-shrink-0">
              <img 
                src={displayImage} 
                alt={title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                onError={(e) => {
                  e.currentTarget.src = getCategoryImage(category);
                }}
              />
            </div>
            <CardContent className="p-5 flex flex-col justify-between flex-1">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Badge variant="secondary" className="text-xs">{category}</Badge>
                </div>
                <h3 className="font-bold text-xl mb-3 line-clamp-2 group-hover:text-primary transition-colors">
                  {title}
                </h3>
                {excerpt && (
                  <p className="text-muted-foreground text-sm line-clamp-2 leading-relaxed">
                    {excerpt}
                  </p>
                )}
              </div>
              <div className="flex items-center justify-between text-xs text-muted-foreground mt-4 pt-4 border-t border-border/50">
                <span className="flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5" />
                  {author}
                </span>
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" />
                  {formattedDate}
                </span>
              </div>
            </CardContent>
          </div>
        </Card>
      </Link>
    );
  }

  if (variant === 'minimal') {
    return (
      <Link to={`/blog/${id}`} className="block group">
        <div className={cn(
          "flex gap-4 p-4 rounded-xl hover:bg-muted/50 transition-colors border-b border-border/30 last:border-0",
          className
        )}>
          <div className="w-24 h-24 rounded-xl overflow-hidden flex-shrink-0">
            <img 
              src={displayImage} 
              alt={title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform"
              onError={(e) => {
                e.currentTarget.src = getCategoryImage(category);
              }}
            />
          </div>
          <div className="flex-1 min-w-0">
            <Badge variant="outline" className="text-xs mb-2">{category}</Badge>
            <h4 className="font-semibold line-clamp-2 group-hover:text-primary transition-colors mb-2">
              {title}
            </h4>
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span>{author}</span>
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
    <Link to={`/blog/${id}`}>
      <Card className={cn(
        "ai-card group cursor-pointer hover:shadow-elegant overflow-hidden h-full",
        className
      )}>
        <div className="aspect-video relative overflow-hidden">
          <img 
            src={displayImage} 
            alt={title}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            loading="lazy"
            onError={(e) => {
              e.currentTarget.src = getCategoryImage(category);
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent"></div>
          <div className="absolute top-4 right-4 rtl:left-4 rtl:right-auto">
            <Badge className="bg-primary/90 backdrop-blur-sm shadow-lg">
              {category}
            </Badge>
          </div>
          <div className="absolute bottom-4 left-4 right-4 rtl:text-right">
            <div className="flex items-center gap-2 text-xs text-white/80">
              <BookOpen className="h-3.5 w-3.5" />
              <span>{isRTL ? `${readTime} قراءة` : readTime}</span>
            </div>
          </div>
        </div>
        <CardHeader className="pb-3">
          <CardTitle className="text-xl font-bold group-hover:text-primary transition-colors line-clamp-2 mb-2 leading-snug">
            {title}
          </CardTitle>
          <CardDescription className="line-clamp-3 text-base leading-relaxed">
            {excerpt}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between text-sm text-muted-foreground pb-4 border-b border-border/50">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                <User className="h-4 w-4 text-primary" />
              </div>
              <span className="font-medium">{author}</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-primary" />
              <span>{formattedDate}</span>
            </div>
          </div>
          <Button className="w-full ai-button-primary group/btn mt-4" size="lg">
            {isRTL ? 'قراءة المزيد' : 'Read More'}
            <ArrowRight className={cn(
              "h-5 w-5 group-hover/btn:translate-x-1 transition-transform",
              isRTL ? "mr-2 rotate-180" : "ml-2"
            )} />
          </Button>
        </CardContent>
      </Card>
    </Link>
  );
};

export default ArticleCard;
