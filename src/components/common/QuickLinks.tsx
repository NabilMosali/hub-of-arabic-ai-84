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
    <div className="mb-12">
      {(title || titleAr) && (
        <h2 className="text-2xl font-bold mb-6 text-foreground">
          {isRTL ? titleAr : title}
        </h2>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {links.map((link, index) => {
          const Icon = link.icon;
          return (
            <Link key={index} to={link.href} className="group">
              <Card className="h-full transition-all duration-300 hover:shadow-xl hover:-translate-y-1 border-border/50 hover:border-primary/50">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div 
                      className={`p-3 rounded-xl ${link.color} transition-transform duration-300 group-hover:scale-110`}
                    >
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold mb-2 text-foreground group-hover:text-primary transition-colors">
                        {isRTL ? link.titleAr : link.title}
                      </h3>
                      <p className="text-sm text-muted-foreground mb-3">
                        {isRTL ? link.descriptionAr : link.description}
                      </p>
                      <div className="flex items-center text-primary text-sm font-medium group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform">
                        {isRTL ? 'استكشف الآن' : 'Explore Now'}
                        <ArrowRight className={`h-4 w-4 ${isRTL ? 'mr-1 rotate-180' : 'ml-1'}`} />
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
