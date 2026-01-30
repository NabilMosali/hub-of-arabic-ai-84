import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Scale, Star, CheckCircle2, XCircle, ExternalLink } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

interface CompetitorTool {
  id: string;
  name: string;
  name_ar?: string;
  description: string;
  description_ar?: string;
  image?: string;
  pricing: string;
  rating?: number;
  features?: string[];
  website: string;
}

interface ToolComparisonProps {
  currentTool: {
    id: string;
    name: string;
    name_ar?: string;
    pricing: string;
    rating?: number;
    features?: string[];
    website: string;
    image?: string;
  };
  competitors: CompetitorTool[];
}

export const ToolComparison: React.FC<ToolComparisonProps> = ({ currentTool, competitors }) => {
  const { isRTL } = useLanguage();

  if (competitors.length === 0) {
    return null;
  }

  const getPricingLabel = (pricing: string) => {
    if (pricing === 'free') return isRTL ? 'مجاني' : 'Free';
    if (pricing === 'paid') return isRTL ? 'مدفوع' : 'Paid';
    if (pricing === 'freemium') return isRTL ? 'مجاني + مدفوع' : 'Freemium';
    return pricing;
  };

  const getPricingColor = (pricing: string) => {
    if (pricing === 'free') return 'bg-green-500/20 text-green-400 border-green-500/30';
    if (pricing === 'paid') return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
    return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
  };

  const getToolImage = (tool: { image?: string; website: string; name: string }) => {
    if (tool.image && !tool.image.startsWith('data:')) return tool.image;
    try {
      return `https://www.google.com/s2/favicons?domain=${new URL(tool.website).hostname}&sz=128`;
    } catch {
      return '/placeholder.svg';
    }
  };

  // Take top 3 competitors
  const topCompetitors = competitors.slice(0, 3);

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.35 }}
    >
      <Card className="border-border/50 bg-card/80 backdrop-blur-sm overflow-hidden">
        <div className="bg-gradient-to-r from-indigo-500/10 to-violet-500/10 px-6 py-4 border-b border-border/50">
          <h2 className="text-xl font-bold text-foreground flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center">
              <Scale className="h-5 w-5 text-indigo-500" />
            </div>
            {isRTL ? 'مقارنة مع الأدوات المنافسة' : 'Competitor Comparison'}
          </h2>
        </div>
        <CardContent className="p-6">
          {/* Comparison Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border/50">
                  <th className="text-start p-4 text-muted-foreground font-medium">
                    {isRTL ? 'الأداة' : 'Tool'}
                  </th>
                  <th className="text-center p-4 text-muted-foreground font-medium">
                    {isRTL ? 'التقييم' : 'Rating'}
                  </th>
                  <th className="text-center p-4 text-muted-foreground font-medium">
                    {isRTL ? 'السعر' : 'Pricing'}
                  </th>
                  <th className="text-center p-4 text-muted-foreground font-medium">
                    {isRTL ? 'الميزات' : 'Features'}
                  </th>
                  <th className="text-center p-4 text-muted-foreground font-medium">
                    {isRTL ? 'الإجراء' : 'Action'}
                  </th>
                </tr>
              </thead>
              <tbody>
                {/* Current Tool - Highlighted */}
                <tr className="bg-primary/5 border-b border-primary/20">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-muted/50 flex items-center justify-center overflow-hidden border-2 border-primary/30">
                        <img 
                          src={getToolImage(currentTool)} 
                          alt={currentTool.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src = '/placeholder.svg';
                          }}
                        />
                      </div>
                      <div>
                        <p className="font-bold text-foreground flex items-center gap-2" dir="ltr">
                          {currentTool.name}
                          <Badge className="bg-primary/20 text-primary text-xs">
                            {isRTL ? 'الحالي' : 'Current'}
                          </Badge>
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-center">
                    {currentTool.rating ? (
                      <div className="flex items-center justify-center gap-1">
                        <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                        <span className="font-bold text-yellow-500">{currentTool.rating}</span>
                      </div>
                    ) : (
                      <span className="text-muted-foreground">-</span>
                    )}
                  </td>
                  <td className="p-4 text-center">
                    <Badge className={`${getPricingColor(currentTool.pricing)} border`}>
                      {getPricingLabel(currentTool.pricing)}
                    </Badge>
                  </td>
                  <td className="p-4 text-center">
                    <span className="text-foreground font-medium">
                      {currentTool.features?.length || 0}
                    </span>
                  </td>
                  <td className="p-4 text-center">
                    <Button size="sm" variant="outline" className="border-primary/30" asChild>
                      <a href={currentTool.website} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="h-3 w-3 mr-1" />
                        {isRTL ? 'زيارة' : 'Visit'}
                      </a>
                    </Button>
                  </td>
                </tr>

                {/* Competitors */}
                {topCompetitors.map((competitor, index) => (
                  <motion.tr 
                    key={competitor.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 * index }}
                    className="border-b border-border/30 hover:bg-muted/30 transition-colors"
                  >
                    <td className="p-4">
                      <Link to={`/tools/${competitor.id}`} className="flex items-center gap-3 group">
                        <div className="w-12 h-12 rounded-xl bg-muted/50 flex items-center justify-center overflow-hidden">
                          <img 
                            src={getToolImage(competitor)} 
                            alt={competitor.name}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).src = '/placeholder.svg';
                            }}
                          />
                        </div>
                        <div>
                          <p className="font-medium text-foreground group-hover:text-primary transition-colors" dir="ltr">
                            {competitor.name}
                          </p>
                        </div>
                      </Link>
                    </td>
                    <td className="p-4 text-center">
                      {competitor.rating ? (
                        <div className="flex items-center justify-center gap-1">
                          <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                          <span className="font-medium text-foreground">{competitor.rating}</span>
                        </div>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </td>
                    <td className="p-4 text-center">
                      <Badge className={`${getPricingColor(competitor.pricing)} border`}>
                        {getPricingLabel(competitor.pricing)}
                      </Badge>
                    </td>
                    <td className="p-4 text-center">
                      <span className="text-muted-foreground">
                        {competitor.features?.length || 0}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <Button size="sm" variant="ghost" asChild>
                        <Link to={`/tools/${competitor.id}`}>
                          {isRTL ? 'التفاصيل' : 'Details'}
                        </Link>
                      </Button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Summary Note */}
          <div className="mt-6 p-4 rounded-xl bg-muted/30 border border-border/50">
            <p className="text-sm text-muted-foreground text-center">
              {isRTL 
                ? `المقارنة تشمل ${topCompetitors.length} أدوات منافسة في نفس الفئة. اختر الأداة الأنسب لاحتياجاتك.`
                : `Comparison includes ${topCompetitors.length} competing tools in the same category. Choose the best fit for your needs.`
              }
            </p>
          </div>
        </CardContent>
      </Card>
    </motion.section>
  );
};
