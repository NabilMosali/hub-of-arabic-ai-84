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
  image?: string;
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
    <div className={`group relative overflow-hidden bg-card border border-border rounded-2xl hover:shadow-lg transition-all duration-300 hover:scale-105 ${featured ? 'ring-2 ring-primary shadow-lg' : 'shadow-sm'}`}>
      {featured && (
        <div className="absolute top-3 left-3 rtl:right-3 rtl:left-auto z-10">
          <Badge className="bg-gradient-to-r from-primary to-accent text-white border-0 shadow-lg">
            <Crown className="h-3 w-3 mr-1 rtl:ml-1 rtl:mr-0" />
            {isRTL ? 'مميز' : 'Featured'}
          </Badge>
        </div>
      )}

      {/* Rating and Users in top corners */}
      <div className="absolute top-3 right-3 rtl:left-3 rtl:right-auto z-10 flex items-center gap-2">
        {tool.rating && (
          <div className="flex items-center space-x-1 rtl:space-x-reverse bg-background/90 backdrop-blur-sm rounded-lg px-2 py-1 shadow-sm">
            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
            <span className="text-xs font-semibold text-foreground">{tool.rating}</span>
          </div>
        )}
        {tool.users && (
          <div className="flex items-center space-x-1 rtl:space-x-reverse bg-background/90 backdrop-blur-sm rounded-lg px-2 py-1 shadow-sm">
            <Users className="h-3 w-3 text-muted-foreground" />
            <span className="text-xs font-medium text-foreground">{tool.users}</span>
          </div>
        )}
      </div>

      {/* Tool Image - High Quality Display */}
      <div className="relative overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900">
        <img
          src={tool.image || `https://img.logo.dev/${new URL(tool.website).hostname}?token=pk_X-3BLLkNS6W6qVVU8-Tr6w&size=800&quality=best&retina=true`}
          alt={`${tool.name} logo`}
          className="w-full h-48 object-contain p-6 group-hover:scale-110 transition-transform duration-300"
          loading="lazy"
          onError={(e) => {
            const target = e.currentTarget as HTMLImageElement;
            if (!target.dataset.fallbackAttempted) {
              target.dataset.fallbackAttempted = 'true';
              // Try Clearbit with maximum resolution
              target.src = `https://logo.clearbit.com/${new URL(tool.website).hostname}?size=800&greyscale=false&format=png`;
              target.onerror = () => {
                // Try high-res Favicon service
                target.src = `https://www.google.com/s2/favicons?domain=${new URL(tool.website).hostname}&sz=512`;
                target.onerror = () => {
                  // Final fallback to letter avatar
                  target.onerror = null;
                  target.parentElement!.innerHTML = `
                    <div class="w-full h-48 flex items-center justify-center">
                      <div class="w-32 h-32 rounded-2xl bg-gradient-to-br from-primary via-accent to-secondary flex items-center justify-center shadow-2xl">
                        <span class="text-white font-bold text-5xl">${tool.name.charAt(0)}</span>
                      </div>
                    </div>
                  `;
                };
              };
            }
          }}
        /></div>

      {/* Content */}
      <div className="p-5">
        {/* Category Badge */}
        <div className="flex justify-center mb-3">
          <Badge 
            variant="secondary" 
            className="bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-900/20 dark:text-orange-300 dark:border-orange-800 px-3 py-1 text-xs font-medium rounded-full"
          >
            {t(`category.${tool.category.toLowerCase()}`)}
          </Badge>
        </div>

        {/* Tool Name */}
        <h3 className="font-bold text-xl text-center text-foreground group-hover:text-primary transition-colors duration-200 mb-3">
          {tool.name}
        </h3>

        {/* Description */}
        <p className="text-muted-foreground text-sm leading-relaxed text-center mb-4 line-clamp-3 min-h-[60px]">
          {tool.description}
        </p>

        {/* Country and Date Info */}
        <div className="flex items-center justify-between text-xs text-muted-foreground mb-4 pb-3 border-b border-border">
          <div className="flex items-center space-x-1 rtl:space-x-reverse">
            {tool.country && (
              <>
                <img
                  src={`https://cdnjs.cloudflare.com/ajax/libs/flag-icon-css/3.5.0/flags/4x3/${tool.country.toLowerCase()}.svg`}
                  alt={tool.country}
                  className="w-4 h-3 rounded object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
                <span>{tool.country}</span>
              </>
            )}
          </div>
          <span>
            {new Date(tool.addedDate).toLocaleDateString(isRTL ? 'ar-SA' : 'en-US', {
              year: 'numeric',
              month: '2-digit',
              day: '2-digit'
            })}
          </span>
        </div>

        {/* Pricing and Language Info */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            <Badge variant={getPricingBadgeVariant(tool.pricing)} className="text-xs font-medium">
              {isRTL && tool.pricing === 'free' ? 'مجاني' : 
               isRTL && tool.pricing === 'paid' ? 'مدفوع' :
               isRTL && tool.pricing === 'freemium' ? 'مجاني + مدفوع' :
               t(`tools.badge.${tool.pricing}`)}
            </Badge>

            {tool.supportedLanguages.includes('Arabic') && (
              <Badge variant="secondary" className="bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-300 dark:border-green-800 text-xs">
                {isRTL ? 'عربي' : 'Arabic'}
              </Badge>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center space-x-2 rtl:space-x-reverse">
          <Button 
            variant="outline" 
            size="sm" 
            className="flex-1 text-xs font-medium hover:bg-orange-50 hover:text-orange-700 hover:border-orange-200" 
            asChild
          >
            <a
              href={tool.website}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center space-x-1 rtl:space-x-reverse"
            >
              <span>{isRTL ? 'زيارة الأداة' : 'Visit Tool'}</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </Button>
          <Button 
            size="sm" 
            className="flex-1 bg-orange-500 hover:bg-orange-600 text-white text-xs font-medium" 
            asChild
          >
            <Link to={`/tools/${tool.id}`} className="flex items-center justify-center space-x-1 rtl:space-x-reverse">
              <span>{isRTL ? 'التفاصيل' : 'Details'}</span>
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default AIToolCard;