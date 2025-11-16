import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowRight, LucideIcon } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

interface QuickLink {
  title: string;
  titleAr: string;
  description: string;
  descriptionAr: string;
  href: string;
  icon: LucideIcon;
  color: string;
}

interface QuickLinksProps {
  links: QuickLink[];
  title?: string;
  titleAr?: string;
}

const QuickLinks: React.FC<QuickLinksProps> = ({ links, title, titleAr }) => {
  const { isRTL } = useLanguage();

  return (
    <div className="mb-8 md:mb-12">
      {(title || titleAr) && (
        <h2 className="text-xl md:text-2xl font-bold mb-4 md:mb-6 text-foreground px-2 md:px-0">
          {isRTL ? titleAr : title}
        </h2>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        {links.map((link, index) => {
          const Icon = link.icon;
          return (
            <Link key={index} to={link.href} className="group">
              <Card className="h-full transition-all duration-300 hover:shadow-xl hover:-translate-y-1 border-border/50 hover:border-primary/50 overflow-hidden">
                <CardContent className="p-4 md:p-6">
                  <div className="flex items-start gap-3 md:gap-4">
                    <div 
                      className={`p-2 md:p-3 rounded-xl flex-shrink-0 ${link.color} transition-transform duration-300 group-hover:scale-110`}
                    >
                      <Icon className="h-5 w-5 md:h-6 md:w-6 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-base md:text-lg font-semibold mb-1 md:mb-2 text-foreground group-hover:text-primary transition-colors line-clamp-2">
                        {isRTL ? link.titleAr : link.title}
                      </h3>
                      <p className="text-xs md:text-sm text-muted-foreground mb-2 md:mb-3 line-clamp-2">
                        {isRTL ? link.descriptionAr : link.description}
                      </p>
                      <div className="flex items-center text-primary text-xs md:text-sm font-medium group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform">
                        <span className="truncate">{isRTL ? 'استكشف الآن' : 'Explore Now'}</span>
                        <ArrowRight className={`h-3 w-3 md:h-4 md:w-4 flex-shrink-0 ${isRTL ? 'mr-1 rotate-180' : 'ml-1'}`} />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default QuickLinks;
