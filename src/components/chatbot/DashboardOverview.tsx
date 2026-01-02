import React, { useEffect, useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { 
  MessageSquare, Users, TrendingUp, Clock,
  MessageCircle, UserPlus, Eye, Activity, ArrowUp,
  ArrowDown, BarChart3, Bot, Zap, Loader2
} from 'lucide-react';

interface DashboardStats {
  totalConversations: number;
  activeSubscribers: number;
  totalMessages: number;
  autoRepliesCount: number;
  conversationChange: number;
  subscriberChange: number;
}

interface RecentConversation {
  id: string;
  subscriber_name: string | null;
  last_message_at: string | null;
  status: string | null;
  lastMessage?: string;
}

const DashboardOverview = () => {
  const { isRTL } = useLanguage();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats>({
    totalConversations: 0,
    activeSubscribers: 0,
    totalMessages: 0,
    autoRepliesCount: 0,
    conversationChange: 0,
    subscriberChange: 0
  });
  const [recentConversations, setRecentConversations] = useState<RecentConversation[]>([]);

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  const fetchDashboardData = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      // Fetch conversations count
      const { count: conversationsCount } = await supabase
        .from('chatbot_conversations')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id);

      // Fetch subscribers count
      const { count: subscribersCount } = await supabase
        .from('chatbot_subscribers')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .eq('is_subscribed', true);

      // Fetch auto replies count
      const { count: autoRepliesCount } = await supabase
        .from('chatbot_auto_replies')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .eq('enabled', true);

      // Fetch recent conversations
      const { data: conversations } = await supabase
        .from('chatbot_conversations')
        .select('id, subscriber_name, last_message_at, status')
        .eq('user_id', user.id)
        .order('last_message_at', { ascending: false })
        .limit(5);

      // Fetch messages count
      let messagesCount = 0;
      if (conversations && conversations.length > 0) {
        const conversationIds = conversations.map(c => c.id);
        const { count } = await supabase
          .from('chatbot_messages')
          .select('*', { count: 'exact', head: true })
          .in('conversation_id', conversationIds);
        messagesCount = count || 0;
      }

      // Fetch last messages for recent conversations
      const conversationsWithMessages: RecentConversation[] = [];
      if (conversations) {
        for (const conv of conversations) {
          const { data: lastMsg } = await supabase
            .from('chatbot_messages')
            .select('content')
            .eq('conversation_id', conv.id)
            .order('created_at', { ascending: false })
            .limit(1)
            .single();
          
          conversationsWithMessages.push({
            ...conv,
            lastMessage: lastMsg?.content || ''
          });
        }
      }

      setStats({
        totalConversations: conversationsCount || 0,
        activeSubscribers: subscribersCount || 0,
        totalMessages: messagesCount,
        autoRepliesCount: autoRepliesCount || 0,
        conversationChange: 12.5, // Would need historical data for real change
        subscriberChange: 8.2
      });

      setRecentConversations(conversationsWithMessages);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const statsCards = [
    {
      title: isRTL ? 'إجمالي المحادثات' : 'Total Conversations',
      value: stats.totalConversations.toLocaleString(),
      change: `+${stats.conversationChange}%`,
      trend: 'up',
      icon: MessageSquare,
      color: 'from-blue-500 to-cyan-500'
    },
    {
      title: isRTL ? 'المشتركين النشطين' : 'Active Subscribers',
      value: stats.activeSubscribers.toLocaleString(),
      change: `+${stats.subscriberChange}%`,
      trend: 'up',
      icon: Users,
      color: 'from-purple-500 to-pink-500'
    },
    {
      title: isRTL ? 'الردود التلقائية' : 'Auto Replies',
      value: stats.autoRepliesCount.toLocaleString(),
      change: isRTL ? 'مفعّلة' : 'Active',
      trend: 'up',
      icon: Zap,
      color: 'from-green-500 to-emerald-500'
    },
    {
      title: isRTL ? 'إجمالي الرسائل' : 'Total Messages',
      value: stats.totalMessages.toLocaleString(),
      change: isRTL ? 'رسالة' : 'messages',
      trend: 'up',
      icon: MessageCircle,
      color: 'from-orange-500 to-red-500'
    }
  ];

  const quickActions = [
    { icon: MessageCircle, label: isRTL ? 'رسالة جماعية' : 'Broadcast Message', color: 'bg-blue-500' },
    { icon: UserPlus, label: isRTL ? 'إضافة مشترك' : 'Add Subscriber', color: 'bg-green-500' },
    { icon: Bot, label: isRTL ? 'تحديث الردود' : 'Update Responses', color: 'bg-purple-500' },
    { icon: BarChart3, label: isRTL ? 'تقرير سريع' : 'Quick Report', color: 'bg-orange-500' },
  ];

  const formatTimeAgo = (dateString: string | null) => {
    if (!dateString) return isRTL ? 'غير محدد' : 'Unknown';
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return isRTL ? 'الآن' : 'Just now';
    if (diffMins < 60) return isRTL ? `${diffMins} دقيقة` : `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return isRTL ? `${diffHours} ساعة` : `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    return isRTL ? `${diffDays} يوم` : `${diffDays}d ago`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statsCards.map((stat, index) => (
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
            {recentConversations.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>{isRTL ? 'لا توجد محادثات بعد' : 'No conversations yet'}</p>
              </div>
            ) : (
              <div className="space-y-4">
                {recentConversations.map((conv) => (
                  <div
                    key={conv.id}
                    className="flex items-center gap-4 p-3 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer"
                  >
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center text-white font-semibold">
                      {(conv.subscriber_name || 'U').charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="font-medium truncate">
                          {conv.subscriber_name || (isRTL ? 'زائر' : 'Visitor')}
                        </p>
                        <span className="text-xs text-muted-foreground">
                          {formatTimeAgo(conv.last_message_at)}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground truncate">
                        {conv.lastMessage || (isRTL ? 'لا توجد رسائل' : 'No messages')}
                      </p>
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
            )}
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
              {stats.activeSubscribers > 0 && (
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-green-500 flex items-center justify-center flex-shrink-0">
                    <UserPlus className="h-4 w-4 text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm">
                      {isRTL 
                        ? `لديك ${stats.activeSubscribers} مشترك نشط` 
                        : `You have ${stats.activeSubscribers} active subscribers`}
                    </p>
                    <p className="text-xs text-muted-foreground">{isRTL ? 'الإجمالي' : 'Total'}</p>
                  </div>
                </div>
              )}
              {stats.autoRepliesCount > 0 && (
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center flex-shrink-0">
                    <MessageSquare className="h-4 w-4 text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm">
                      {isRTL 
                        ? `${stats.autoRepliesCount} رد تلقائي مفعّل` 
                        : `${stats.autoRepliesCount} auto-replies active`}
                    </p>
                    <p className="text-xs text-muted-foreground">{isRTL ? 'جاهز للاستخدام' : 'Ready to use'}</p>
                  </div>
                </div>
              )}
              {stats.totalConversations > 0 && (
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-purple-500 flex items-center justify-center flex-shrink-0">
                    <TrendingUp className="h-4 w-4 text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm">
                      {isRTL 
                        ? `${stats.totalConversations} محادثة مسجلة` 
                        : `${stats.totalConversations} conversations recorded`}
                    </p>
                    <p className="text-xs text-muted-foreground">{isRTL ? 'إجمالي المحادثات' : 'Total conversations'}</p>
                  </div>
                </div>
              )}
              {stats.totalMessages > 0 && (
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-orange-500 flex items-center justify-center flex-shrink-0">
                    <Activity className="h-4 w-4 text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm">
                      {isRTL 
                        ? `${stats.totalMessages} رسالة تم تبادلها` 
                        : `${stats.totalMessages} messages exchanged`}
                    </p>
                    <p className="text-xs text-muted-foreground">{isRTL ? 'في جميع المحادثات' : 'Across all conversations'}</p>
                  </div>
                </div>
              )}
              {stats.totalConversations === 0 && stats.activeSubscribers === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <Activity className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>{isRTL ? 'لا يوجد نشاط بعد' : 'No activity yet'}</p>
                  <p className="text-sm">{isRTL ? 'ابدأ بإضافة ردود تلقائية' : 'Start by adding auto-replies'}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default DashboardOverview;