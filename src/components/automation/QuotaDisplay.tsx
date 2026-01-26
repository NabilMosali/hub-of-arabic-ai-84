import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { UserQuota } from '@/hooks/useAutomation';
import { Zap, Users, MessageSquare, Calendar, Rss, Check, X } from 'lucide-react';

interface QuotaDisplayProps {
  quota: UserQuota;
}

const QuotaDisplay = ({ quota }: QuotaDisplayProps) => {
  const { isRTL } = useLanguage();

  const usageItems = [
    {
      label: isRTL ? 'الحسابات الاجتماعية' : 'Social Accounts',
      current: quota.current_social_accounts,
      max: quota.max_social_accounts,
      icon: Users
    },
    {
      label: isRTL ? 'الحملات' : 'Campaigns',
      current: quota.current_campaigns,
      max: quota.max_campaigns,
      icon: Zap
    },
    {
      label: isRTL ? 'الردود الشهرية' : 'Monthly Replies',
      current: quota.current_month_replies,
      max: quota.max_auto_replies_per_month,
      icon: MessageSquare
    },
    {
      label: isRTL ? 'المنشورات الشهرية' : 'Monthly Posts',
      current: quota.current_month_posts,
      max: quota.max_scheduled_posts_per_month,
      icon: Calendar
    }
  ];

  const features = [
    { key: 'csv_import', label: isRTL ? 'استيراد CSV' : 'CSV Import' },
    { key: 'rss_feeds', label: isRTL ? 'خلاصات RSS' : 'RSS Feeds' },
    { key: 'ai_responses', label: isRTL ? 'ردود ذكية' : 'AI Responses' },
    { key: 'analytics', label: isRTL ? 'التحليلات' : 'Analytics' },
    { key: 'api_access', label: isRTL ? 'وصول API' : 'API Access' }
  ];

  const planColors = {
    free: 'bg-gray-500',
    starter: 'bg-blue-500',
    pro: 'bg-purple-500',
    enterprise: 'bg-gradient-to-r from-amber-500 to-orange-500'
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            {isRTL ? 'استخدام الحصة' : 'Quota Usage'}
          </CardTitle>
          <Badge className={`${planColors[quota.plan_type]} text-white capitalize`}>
            {quota.plan_type === 'free' ? (isRTL ? 'مجاني' : 'Free') : quota.plan_type}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Usage Progress Bars */}
        <div className="grid md:grid-cols-2 gap-4">
          {usageItems.map((item, index) => {
            const percentage = item.max > 0 ? (item.current / item.max) * 100 : 0;
            const isNearLimit = percentage >= 80;
            const isAtLimit = percentage >= 100;
            
            return (
              <div key={index} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2">
                    <item.icon className="h-4 w-4 text-muted-foreground" />
                    {item.label}
                  </span>
                  <span className={isAtLimit ? 'text-destructive font-medium' : ''}>
                    {item.current} / {item.max}
                  </span>
                </div>
                <Progress 
                  value={Math.min(percentage, 100)} 
                  className={`h-2 ${isAtLimit ? '[&>div]:bg-destructive' : isNearLimit ? '[&>div]:bg-yellow-500' : ''}`}
                />
              </div>
            );
          })}
        </div>

        {/* Features */}
        <div className="border-t pt-4">
          <h4 className="text-sm font-medium mb-3">
            {isRTL ? 'الميزات المتاحة' : 'Available Features'}
          </h4>
          <div className="flex flex-wrap gap-2">
            {features.map((feature) => {
              const isEnabled = quota.features[feature.key as keyof typeof quota.features];
              return (
                <Badge 
                  key={feature.key}
                  variant={isEnabled ? 'default' : 'secondary'}
                  className={`gap-1 ${!isEnabled ? 'opacity-50' : ''}`}
                >
                  {isEnabled ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                  {feature.label}
                </Badge>
              );
            })}
          </div>
        </div>

        {/* Upgrade CTA for free plan */}
        {quota.plan_type === 'free' && (
          <div className="border-t pt-4">
            <p className="text-sm text-muted-foreground text-center">
              {isRTL 
                ? 'قم بالترقية للحصول على حدود أعلى وميزات إضافية'
                : 'Upgrade for higher limits and additional features'}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default QuotaDisplay;
