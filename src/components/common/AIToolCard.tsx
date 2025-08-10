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
    <div className={`ai-card group relative overflow-hidden ${featured ? 'ring-2 ring-primary' : ''}`}>
      {featured && (
        <div className="absolute top-3 left-3 rtl:right-3 rtl:left-auto">
          <Badge className="bg-gradient-ai text-white border-0">
            <Crown className="h-3 w-3 mr-1 rtl:ml-1 rtl:mr-0" />
            Featured
          </Badge>
        </div>
      )}

      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3 rtl:space-x-reverse">
          {tool.logo ? (
            <img
              src={tool.logo}
              alt={`${tool.name} logo`}
              className="w-12 h-12 rounded-xl object-cover border border-border"
              loading="lazy"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = '/placeholder.svg';
              }}
            />
          ) : (
            <div className="w-12 h-12 rounded-xl bg-gradient-ai flex items-center justify-center">
              <span className="text-white font-bold text-lg">
                {tool.name.charAt(0)}
              </span>
            </div>
          )}
          <div>
            <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors duration-200">
              {tool.name}
            </h3>
            <div className="flex items-center space-x-2 rtl:space-x-reverse text-sm text-muted-foreground">
              {tool.rating && (
                <div className="flex items-center space-x-1 rtl:space-x-reverse">
                  <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                  <span>{tool.rating}</span>
                </div>
              )}
              {tool.users && (
                <div className="flex items-center space-x-1 rtl:space-x-reverse">
                  <Users className="h-3 w-3" />
                  <span>{formatUserCount(tool.users)}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Country Flag */}
        {tool.country && (
          <img
            src={`https://cdnjs.cloudflare.com/ajax/libs/flag-icon-css/3.5.0/flags/4x3/${tool.country.toLowerCase()}.svg`}
            alt={tool.country}
            className="w-6 h-4 rounded object-cover"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
        )}
      </div>

      {/* Description */}
      <p className="text-muted-foreground text-sm mb-4 line-clamp-3">
        {tool.description}
      </p>

      {/* Badges */}
      <div className="flex flex-wrap gap-2 mb-4">
        <Badge variant={getPricingBadgeVariant(tool.pricing)}>
          {t(`tools.badge.${tool.pricing}`)}
        </Badge>
        
        <Badge variant="outline">
          {t(`category.${tool.category.toLowerCase()}`)}
        </Badge>

        {tool.supportedLanguages.includes('Arabic') && (
          <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
            <Globe className="h-3 w-3 mr-1 rtl:ml-1 rtl:mr-0" />
            {t('tools.badge.arabic')}
          </Badge>
        )}
      </div>

      {/* Features */}
      {tool.features && tool.features.length > 0 && (
        <div className="mb-4">
          <div className="flex flex-wrap gap-1">
            {tool.features.slice(0, 3).map((feature, index) => (
              <span
                key={index}
                className="text-xs px-2 py-1 bg-muted text-muted-foreground rounded-md"
              >
                {feature}
              </span>
            ))}
            {tool.features.length > 3 && (
              <span className="text-xs px-2 py-1 bg-muted text-muted-foreground rounded-md">
                +{tool.features.length - 3} more
              </span>
            )}
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-border">
        <span className="text-xs text-muted-foreground">
          {new Date(tool.addedDate).toLocaleDateString(isRTL ? 'ar' : 'en')}
        </span>
        
          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            <Button variant="outline" size="sm" asChild>
              <a
                href={tool.website}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center space-x-1 rtl:space-x-reverse"
              >
                <span>{t('tools.button.visit')}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </Button>
            <Button size="sm" className="ai-button-primary" asChild>
              <Link to={`/tools/${tool.id}`}>{t('tools.button.details')}</Link>
            </Button>
          </div>
      </div>
    </div>
  );
};

export default AIToolCard;