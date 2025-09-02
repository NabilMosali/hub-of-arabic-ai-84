import React from 'react';
import { ExternalLink, Star, Users, Globe, Crown } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';

interface AITool {
  id: string;
  name: string;
  description: string;
  category: string;
  pricing: 'free' | 'paid' | 'freemium';
  website: string;
  logo?: string;
  rating?: number;
  users?: string;
  supportedLanguages: string[];
  features: string[];
  country?: string;
  addedDate: string;
}

interface AIToolCardProps {
  tool: AITool;
  featured?: boolean;
}

const AIToolCard: React.FC<AIToolCardProps> = ({ tool, featured = false }) => {
  const { t, isRTL } = useLanguage();

  const getPricingBadgeVariant = (pricing: AITool['pricing']) => {
    switch (pricing) {
      case 'free':
        return 'secondary';
      case 'paid':
        return 'default';
      case 'freemium':
        return 'outline';
      default:
        return 'secondary';
    }
  };

  const formatUserCount = (users: string) => {
    if (!users) return '';
    return users.includes('M') ? `${users} Users` : `${users}+ Users`;
  };

  return (
    <div className={`group relative overflow-hidden bg-card border border-border rounded-2xl hover:shadow-xl transition-all duration-300 hover:-translate-y-1 ${featured ? 'ring-2 ring-primary shadow-lg' : 'shadow-sm'}`}>
      {featured && (
        <div className="absolute top-4 left-4 rtl:right-4 rtl:left-auto z-10">
          <Badge className="bg-gradient-to-r from-primary to-accent text-white border-0 shadow-lg">
            <Crown className="h-3 w-3 mr-1 rtl:ml-1 rtl:mr-0" />
            {isRTL ? 'مميز' : 'Featured'}
          </Badge>
        </div>
      )}

      {/* Tool Preview Image */}
      <div className="relative h-48 bg-gradient-to-br from-primary/5 to-accent/5 overflow-hidden">
        {tool.logo && tool.logo !== '/placeholder.svg' ? (
          <img
            src={tool.logo}
            alt={`${tool.name} preview`}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
            onError={(e) => {
              const target = e.currentTarget as HTMLImageElement;
              target.onerror = null;
              target.parentElement!.innerHTML = `
                <div class="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/10 to-accent/10">
                  <div class="text-center">
                    <div class="w-16 h-16 mx-auto mb-2 rounded-2xl bg-gradient-to-r from-primary to-accent flex items-center justify-center">
                      <span class="text-white font-bold text-2xl">${tool.name.charAt(0)}</span>
                    </div>
                    <p class="text-muted-foreground text-sm">${tool.name}</p>
                  </div>
                </div>
              `;
            }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/10 to-accent/10">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-2 rounded-2xl bg-gradient-to-r from-primary to-accent flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-2xl">{tool.name.charAt(0)}</span>
              </div>
              <p className="text-muted-foreground text-sm">{tool.name}</p>
            </div>
          </div>
        )}
        
        {/* Country Flag */}
        {tool.country && (
          <div className="absolute top-4 right-4 rtl:left-4 rtl:right-auto">
            <img
              src={`https://cdnjs.cloudflare.com/ajax/libs/flag-icon-css/3.5.0/flags/4x3/${tool.country.toLowerCase()}.svg`}
              alt={tool.country}
              className="w-6 h-4 rounded object-cover shadow-sm"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-6">
        {/* Header with Logo and Name */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3 rtl:space-x-reverse">
            <div className="w-12 h-12 rounded-xl bg-background border-2 border-border shadow-sm flex items-center justify-center overflow-hidden flex-shrink-0">
              {tool.logo && tool.logo !== '/placeholder.svg' ? (
                <img
                  src={tool.logo}
                  alt={`${tool.name} logo`}
                  className="w-full h-full object-cover"
                  loading="lazy"
                  onError={(e) => {
                    const target = e.currentTarget as HTMLImageElement;
                    target.onerror = null;
                    target.parentElement!.innerHTML = `
                      <span class="text-primary font-bold text-lg">${tool.name.charAt(0)}</span>
                    `;
                  }}
                />
              ) : (
                <span className="text-primary font-bold text-lg">{tool.name.charAt(0)}</span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-bold text-lg text-foreground group-hover:text-primary transition-colors duration-200 truncate">
                {tool.name}
              </h3>
              <div className="flex items-center space-x-3 rtl:space-x-reverse text-sm text-muted-foreground mt-1">
                {tool.rating && (
                  <div className="flex items-center space-x-1 rtl:space-x-reverse">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span className="font-medium">{tool.rating}</span>
                  </div>
                )}
                {tool.users && (
                  <div className="flex items-center space-x-1 rtl:space-x-reverse">
                    <Users className="h-4 w-4" />
                    <span>{formatUserCount(tool.users)}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Pricing and Category Badges */}
        <div className="flex flex-wrap gap-2 mb-4">
          <Badge variant={getPricingBadgeVariant(tool.pricing)} className="font-medium">
            {t(`tools.badge.${tool.pricing}`)}
          </Badge>
          
          <Badge variant="outline" className="font-medium">
            {t(`category.${tool.category.toLowerCase()}`)}
          </Badge>

          {tool.supportedLanguages.includes('Arabic') && (
            <Badge variant="secondary" className="bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-300 dark:border-green-800">
              <Globe className="h-3 w-3 mr-1 rtl:ml-1 rtl:mr-0" />
              {t('tools.badge.arabic')}
            </Badge>
          )}
        </div>

        {/* Description */}
        <p className="text-muted-foreground text-sm leading-relaxed mb-4 line-clamp-3">
          {tool.description}
        </p>

        {/* Key Features */}
        {tool.features && tool.features.length > 0 && (
          <div className="mb-6">
            <h4 className="text-sm font-semibold text-foreground mb-2">
              {isRTL ? 'الميزات الرئيسية:' : 'Key Features:'}
            </h4>
            <div className="flex flex-wrap gap-1">
              {tool.features.slice(0, 3).map((feature, index) => (
                <span
                  key={index}
                  className="text-xs px-3 py-1.5 bg-muted/50 text-muted-foreground rounded-full border border-border/50 font-medium"
                >
                  {feature}
                </span>
              ))}
              {tool.features.length > 3 && (
                <span className="text-xs px-3 py-1.5 bg-primary/10 text-primary rounded-full border border-primary/20 font-medium">
                  +{tool.features.length - 3} {isRTL ? 'المزيد' : 'more'}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-border">
          <span className="text-xs text-muted-foreground font-medium">
            {isRTL ? 'أُضيف في' : 'Added'} {new Date(tool.addedDate).toLocaleDateString(isRTL ? 'ar-SA' : 'en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric'
            })}
          </span>
          
          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            <Button variant="outline" size="sm" className="hover:bg-muted/80" asChild>
              <a
                href={tool.website}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center space-x-1 rtl:space-x-reverse"
              >
                <span className="text-xs">{t('tools.button.visit')}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </Button>
            <Button 
              size="sm" 
              className="bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 text-white shadow-sm hover:shadow-md transition-all duration-200" 
              asChild
            >
              <Link to={`/tools/${tool.id}`} className="flex items-center space-x-1 rtl:space-x-reverse">
                <span className="text-xs font-medium">{t('tools.button.details')}</span>
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIToolCard;