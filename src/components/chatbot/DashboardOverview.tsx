import React from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  MessageSquare, Users, TrendingUp, Clock,
  MessageCircle, UserPlus, Eye, Activity, ArrowUp,
  ArrowDown, BarChart3, Bot, Zap
} from 'lucide-react';

const DashboardOverview = () => {
  const { isRTL } = useLanguage();

  // Demo data
  const stats = [
    {
      title: isRTL ? 'إجمالي المحادثات' : 'Total Conversations',
      value: '2,847',
      change: '+12.5%',
      trend: 'up',
      icon: MessageSquare,
      color: 'from-blue-500 to-cyan-500'
    },
    {
      title: isRTL ? 'المشتركين النشطين' : 'Active Subscribers',
      value: '1,234',
      change: '+8.2%',
      trend: 'up',
      icon: Users,
      color: 'from-purple-500 to-pink-500'
    },
    {
      title: isRTL ? 'معدل الاستجابة' : 'Response Rate',
      value: '98.5%',
      change: '+2.1%',
      trend: 'up',
      icon: Zap,
      color: 'from-green-500 to-emerald-500'
    },
    {
      title: isRTL ? 'متوسط وقت الرد' : 'Avg Response Time',
      value: '1.2s',
      change: '-0.3s',
      trend: 'down',
      icon: Clock,
      color: 'from-orange-500 to-red-500'
    }
  ];

  const recentConversations = [
    { id: 1, name: 'أحمد محمد', message: 'أريد معرفة المزيد عن خدماتكم', time: '2 دقيقة', status: 'active' },
    { id: 2, name: 'سارة علي', message: 'هل يمكنني الحصول على عرض سعر؟', time: '5 دقائق', status: 'pending' },
    { id: 3, name: 'محمد خالد', message: 'شكراً على المساعدة', time: '10 دقائق', status: 'resolved' },
    { id: 4, name: 'فاطمة أحمد', message: 'متى يمكنني التواصل معكم؟', time: '15 دقيقة', status: 'active' },
  ];

  const quickActions = [
    { icon: MessageCircle, label: isRTL ? 'رسالة جماعية' : 'Broadcast Message', color: 'bg-blue-500' },
    { icon: UserPlus, label: isRTL ? 'إضافة مشترك' : 'Add Subscriber', color: 'bg-green-500' },
    { icon: Bot, label: isRTL ? 'تحديث الردود' : 'Update Responses', color: 'bg-purple-500' },
    { icon: BarChart3, label: isRTL ? 'تقرير سريع' : 'Quick Report', color: 'bg-orange-500' },
  ];

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <Card key={index} className="relative overflow-hidden hover:shadow-lg transition-shadow">
            <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${stat.color} opacity-10 rounded-full -translate-y-8 translate-x-8`} />
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">{stat.title}</p>
                  <p className="text-3xl font-bold">{stat.value}</p>
                  <div className="flex items-center gap-1 mt-2">
                    {stat.trend === 'up' ? (
                      <ArrowUp className="h-4 w-4 text-green-500" />
                    ) : (
                      <ArrowDown className="h-4 w-4 text-green-500" />
                    )}
                    <span className="text-sm text-green-500">{stat.change}</span>
                  </div>
                </div>
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
                  <stat.icon className="h-6 w-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>{isRTL ? 'إجراءات سريعة' : 'Quick Actions'}</CardTitle>
          <CardDescription>
            {isRTL ? 'الوصول السريع للمهام الأكثر استخداماً' : 'Quick access to commonly used tasks'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {quickActions.map((action, index) => (
              <Button
                key={index}
                variant="outline"
                className="h-auto py-4 flex flex-col items-center gap-2 hover:bg-muted/50"
              >
                <div className={`w-10 h-10 rounded-lg ${action.color} flex items-center justify-center`}>
                  <action.icon className="h-5 w-5 text-white" />
                </div>
                <span className="text-sm">{action.label}</span>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Conversations & Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Conversations */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>{isRTL ? 'المحادثات الأخيرة' : 'Recent Conversations'}</CardTitle>
              <CardDescription>
                {isRTL ? 'آخر المحادثات مع العملاء' : 'Latest customer conversations'}
              </CardDescription>
            </div>
            <Button variant="outline" size="sm">
              {isRTL ? 'عرض الكل' : 'View All'}
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentConversations.map((conv) => (
                <div
                  key={conv.id}
                  className="flex items-center gap-4 p-3 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center text-white font-semibold">
                    {conv.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="font-medium truncate">{conv.name}</p>
                      <span className="text-xs text-muted-foreground">{conv.time}</span>
                    </div>
                    <p className="text-sm text-muted-foreground truncate">{conv.message}</p>
                  </div>
                  <Badge
                    variant="outline"
                    className={
                      conv.status === 'active'
                        ? 'bg-green-500/10 text-green-600 border-green-500/30'
                        : conv.status === 'pending'
                        ? 'bg-yellow-500/10 text-yellow-600 border-yellow-500/30'
                        : 'bg-gray-500/10 text-gray-600 border-gray-500/30'
                    }
                  >
                    {conv.status === 'active'
                      ? isRTL ? 'نشط' : 'Active'
                      : conv.status === 'pending'
                      ? isRTL ? 'قيد الانتظار' : 'Pending'
                      : isRTL ? 'مكتمل' : 'Resolved'}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Activity Timeline */}
        <Card>
          <CardHeader>
            <CardTitle>{isRTL ? 'النشاط الأخير' : 'Recent Activity'}</CardTitle>
            <CardDescription>
              {isRTL ? 'سجل الأنشطة والأحداث' : 'Activity and events log'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { icon: UserPlus, text: isRTL ? 'مشترك جديد: سارة أحمد' : 'New subscriber: Sarah Ahmed', time: '5 دقائق', color: 'bg-green-500' },
                { icon: MessageSquare, text: isRTL ? 'رد تلقائي على 15 رسالة' : 'Auto-replied to 15 messages', time: '10 دقائق', color: 'bg-blue-500' },
                { icon: TrendingUp, text: isRTL ? 'زيادة 20% في المحادثات' : '20% increase in conversations', time: '1 ساعة', color: 'bg-purple-500' },
                { icon: Bot, text: isRTL ? 'تحديث قالب الردود' : 'Response template updated', time: '2 ساعة', color: 'bg-orange-500' },
                { icon: Activity, text: isRTL ? 'حملة بث ناجحة (500 رسالة)' : 'Successful broadcast (500 msgs)', time: '3 ساعات', color: 'bg-pink-500' },
              ].map((item, index) => (
                <div key={index} className="flex items-start gap-3">
                  <div className={`w-8 h-8 rounded-lg ${item.color} flex items-center justify-center flex-shrink-0`}>
                    <item.icon className="h-4 w-4 text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm">{item.text}</p>
                    <p className="text-xs text-muted-foreground">{item.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default DashboardOverview;
