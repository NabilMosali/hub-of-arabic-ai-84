import React from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  BarChart3, TrendingUp, TrendingDown, Users,
  MessageSquare, Clock, Target, Download,
  Calendar, ArrowUp, ArrowDown, Activity
} from 'lucide-react';

const AnalyticsPanel = () => {
  const { isRTL } = useLanguage();

  const mainStats = [
    {
      title: isRTL ? 'إجمالي المحادثات' : 'Total Conversations',
      value: '12,847',
      change: '+18.2%',
      trend: 'up',
      period: isRTL ? 'مقارنة بالشهر الماضي' : 'vs last month'
    },
    {
      title: isRTL ? 'معدل الاستجابة' : 'Response Rate',
      value: '98.5%',
      change: '+2.1%',
      trend: 'up',
      period: isRTL ? 'مقارنة بالشهر الماضي' : 'vs last month'
    },
    {
      title: isRTL ? 'رضا العملاء' : 'Customer Satisfaction',
      value: '4.8/5',
      change: '+0.3',
      trend: 'up',
      period: isRTL ? 'مقارنة بالشهر الماضي' : 'vs last month'
    },
    {
      title: isRTL ? 'متوسط وقت الرد' : 'Avg Response Time',
      value: '1.2s',
      change: '-0.5s',
      trend: 'down',
      period: isRTL ? 'مقارنة بالشهر الماضي' : 'vs last month'
    },
  ];

  const conversationsByDay = [
    { day: isRTL ? 'السبت' : 'Sat', value: 120 },
    { day: isRTL ? 'الأحد' : 'Sun', value: 180 },
    { day: isRTL ? 'الإثنين' : 'Mon', value: 250 },
    { day: isRTL ? 'الثلاثاء' : 'Tue', value: 220 },
    { day: isRTL ? 'الأربعاء' : 'Wed', value: 280 },
    { day: isRTL ? 'الخميس' : 'Thu', value: 200 },
    { day: isRTL ? 'الجمعة' : 'Fri', value: 150 },
  ];

  const topQueries = [
    { query: isRTL ? 'استفسار عن الأسعار' : 'Price inquiry', count: 456, percentage: 28 },
    { query: isRTL ? 'الدعم الفني' : 'Technical support', count: 312, percentage: 19 },
    { query: isRTL ? 'معلومات المنتج' : 'Product info', count: 278, percentage: 17 },
    { query: isRTL ? 'حجز موعد' : 'Appointment booking', count: 234, percentage: 14 },
    { query: isRTL ? 'الشكاوى' : 'Complaints', count: 156, percentage: 10 },
  ];

  const channelStats = [
    { channel: 'Facebook Messenger', conversations: 5420, percentage: 42 },
    { channel: 'Instagram DM', conversations: 3890, percentage: 30 },
    { channel: 'WhatsApp', conversations: 2340, percentage: 18 },
    { channel: 'Website Widget', conversations: 1197, percentage: 10 },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">{isRTL ? 'تحليلات الأداء' : 'Performance Analytics'}</h2>
          <p className="text-muted-foreground">
            {isRTL ? 'تتبع وتحليل أداء الشات بوت' : 'Track and analyze chatbot performance'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Calendar className="h-4 w-4 mr-2" />
            {isRTL ? 'آخر 30 يوم' : 'Last 30 days'}
          </Button>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            {isRTL ? 'تصدير' : 'Export'}
          </Button>
        </div>
      </div>

      {/* Main Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {mainStats.map((stat, index) => (
          <Card key={index}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm text-muted-foreground">{stat.title}</p>
                <Badge variant="outline" className={
                  stat.trend === 'up' && !stat.title.includes('Time')
                    ? 'bg-green-500/10 text-green-600 border-green-500/30'
                    : stat.trend === 'down' && stat.title.includes('Time')
                    ? 'bg-green-500/10 text-green-600 border-green-500/30'
                    : 'bg-red-500/10 text-red-600 border-red-500/30'
                }>
                  {stat.trend === 'up' ? (
                    <ArrowUp className="h-3 w-3 mr-1" />
                  ) : (
                    <ArrowDown className="h-3 w-3 mr-1" />
                  )}
                  {stat.change}
                </Badge>
              </div>
              <p className="text-3xl font-bold mb-1">{stat.value}</p>
              <p className="text-xs text-muted-foreground">{stat.period}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Conversations by Day */}
        <Card>
          <CardHeader>
            <CardTitle>{isRTL ? 'المحادثات حسب اليوم' : 'Conversations by Day'}</CardTitle>
            <CardDescription>
              {isRTL ? 'توزيع المحادثات خلال الأسبوع' : 'Conversation distribution throughout the week'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-end justify-between h-48 gap-2">
              {conversationsByDay.map((day, index) => (
                <div key={index} className="flex flex-col items-center flex-1">
                  <div 
                    className="w-full bg-gradient-to-t from-primary to-purple-500 rounded-t-md transition-all hover:opacity-80"
                    style={{ height: `${(day.value / 300) * 100}%` }}
                  />
                  <span className="text-xs text-muted-foreground mt-2">{day.day}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Top Queries */}
        <Card>
          <CardHeader>
            <CardTitle>{isRTL ? 'أكثر الاستفسارات' : 'Top Queries'}</CardTitle>
            <CardDescription>
              {isRTL ? 'الموضوعات الأكثر شيوعاً في المحادثات' : 'Most common topics in conversations'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topQueries.map((query, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span>{query.query}</span>
                    <span className="text-muted-foreground">{query.count}</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-primary to-purple-500 rounded-full"
                      style={{ width: `${query.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Channel Stats */}
      <Card>
        <CardHeader>
          <CardTitle>{isRTL ? 'إحصائيات القنوات' : 'Channel Statistics'}</CardTitle>
          <CardDescription>
            {isRTL ? 'توزيع المحادثات حسب المنصة' : 'Conversation distribution by platform'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {channelStats.map((channel, index) => (
              <div key={index} className="p-4 rounded-lg border hover:bg-muted/50 transition-colors">
                <div className="flex items-center justify-between mb-3">
                  <span className="font-medium">{channel.channel}</span>
                  <Badge variant="secondary">{channel.percentage}%</Badge>
                </div>
                <p className="text-2xl font-bold">{channel.conversations.toLocaleString()}</p>
                <p className="text-sm text-muted-foreground">{isRTL ? 'محادثة' : 'conversations'}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Performance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6 text-center">
            <div className="w-20 h-20 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-4">
              <Target className="h-10 w-10 text-green-500" />
            </div>
            <p className="text-3xl font-bold mb-1">87%</p>
            <p className="text-muted-foreground">{isRTL ? 'معدل الحل التلقائي' : 'Auto-Resolution Rate'}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 text-center">
            <div className="w-20 h-20 rounded-full bg-blue-500/10 flex items-center justify-center mx-auto mb-4">
              <MessageSquare className="h-10 w-10 text-blue-500" />
            </div>
            <p className="text-3xl font-bold mb-1">4.2</p>
            <p className="text-muted-foreground">{isRTL ? 'متوسط الرسائل/محادثة' : 'Avg Messages/Conversation'}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 text-center">
            <div className="w-20 h-20 rounded-full bg-purple-500/10 flex items-center justify-center mx-auto mb-4">
              <Activity className="h-10 w-10 text-purple-500" />
            </div>
            <p className="text-3xl font-bold mb-1">24/7</p>
            <p className="text-muted-foreground">{isRTL ? 'وقت التشغيل' : 'Uptime'}</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AnalyticsPanel;
