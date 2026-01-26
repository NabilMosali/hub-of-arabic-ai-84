import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { 
  useSocialAccounts, 
  useCommentCampaigns, 
  useScheduledPosts, 
  useUserQuota 
} from '@/hooks/useAutomation';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  LayoutDashboard, 
  MessageSquare, 
  Calendar, 
  Settings, 
  Zap,
  TrendingUp,
  Users,
  Clock,
  AlertCircle,
  Facebook,
  Instagram
} from 'lucide-react';
import { Navigate } from 'react-router-dom';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';
import CampaignsManager from '@/components/automation/CampaignsManager';
import PostScheduler from '@/components/automation/PostScheduler';
import AccountsManager from '@/components/automation/AccountsManager';
import QuotaDisplay from '@/components/automation/QuotaDisplay';

const AutomationDashboard = () => {
  const { isRTL, language } = useLanguage();
  const { user, loading: authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  
  const { data: accounts = [], isLoading: accountsLoading } = useSocialAccounts();
  const { data: campaigns = [], isLoading: campaignsLoading } = useCommentCampaigns();
  const { data: posts = [], isLoading: postsLoading } = useScheduledPosts();
  const { data: quota, isLoading: quotaLoading } = useUserQuota();

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  const isLoading = accountsLoading || campaignsLoading || postsLoading || quotaLoading;

  const activeCampaigns = campaigns.filter(c => c.status === 'active').length;
  const scheduledPosts = posts.filter(p => p.status === 'scheduled').length;
  const totalReplies = campaigns.reduce((acc, c) => acc + (c.stats?.total_replies_sent || 0), 0);

  const stats = [
    {
      title: isRTL ? 'الحسابات المتصلة' : 'Connected Accounts',
      value: accounts.length,
      icon: Users,
      color: 'text-blue-500',
      bgColor: 'bg-blue-500/10'
    },
    {
      title: isRTL ? 'الحملات النشطة' : 'Active Campaigns',
      value: activeCampaigns,
      icon: Zap,
      color: 'text-green-500',
      bgColor: 'bg-green-500/10'
    },
    {
      title: isRTL ? 'المنشورات المجدولة' : 'Scheduled Posts',
      value: scheduledPosts,
      icon: Calendar,
      color: 'text-purple-500',
      bgColor: 'bg-purple-500/10'
    },
    {
      title: isRTL ? 'إجمالي الردود' : 'Total Replies',
      value: totalReplies,
      icon: MessageSquare,
      color: 'text-orange-500',
      bgColor: 'bg-orange-500/10'
    }
  ];

  return (
    <div className={`min-h-screen bg-background ${isRTL ? 'rtl' : 'ltr'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Header */}
      <div className="border-b bg-card/50 backdrop-blur-sm sticky top-16 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">
                {isRTL ? 'لوحة تحكم الأتمتة' : 'Automation Dashboard'}
              </h1>
              <p className="text-muted-foreground text-sm mt-1">
                {isRTL 
                  ? 'إدارة حملات التعليقات وجدولة المنشورات' 
                  : 'Manage comment campaigns and post scheduling'}
              </p>
            </div>
            {quota && (
              <Badge variant={quota.plan_type === 'free' ? 'secondary' : 'default'} className="capitalize">
                {quota.plan_type} Plan
              </Badge>
            )}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-5 lg:w-auto lg:inline-grid">
            <TabsTrigger value="overview" className="gap-2">
              <LayoutDashboard className="h-4 w-4" />
              <span className="hidden sm:inline">
                {isRTL ? 'نظرة عامة' : 'Overview'}
              </span>
            </TabsTrigger>
            <TabsTrigger value="accounts" className="gap-2">
              <Users className="h-4 w-4" />
              <span className="hidden sm:inline">
                {isRTL ? 'الحسابات' : 'Accounts'}
              </span>
            </TabsTrigger>
            <TabsTrigger value="campaigns" className="gap-2">
              <MessageSquare className="h-4 w-4" />
              <span className="hidden sm:inline">
                {isRTL ? 'الحملات' : 'Campaigns'}
              </span>
            </TabsTrigger>
            <TabsTrigger value="scheduler" className="gap-2">
              <Calendar className="h-4 w-4" />
              <span className="hidden sm:inline">
                {isRTL ? 'الجدولة' : 'Scheduler'}
              </span>
            </TabsTrigger>
            <TabsTrigger value="settings" className="gap-2">
              <Settings className="h-4 w-4" />
              <span className="hidden sm:inline">
                {isRTL ? 'الإعدادات' : 'Settings'}
              </span>
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {stats.map((stat, index) => (
                <Card key={index}>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                        <stat.icon className={`h-5 w-5 ${stat.color}`} />
                      </div>
                      <div>
                        <p className="text-2xl font-bold">{stat.value}</p>
                        <p className="text-xs text-muted-foreground">{stat.title}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Quota Display */}
            {quota && <QuotaDisplay quota={quota} />}

            {/* Recent Activity */}
            <div className="grid md:grid-cols-2 gap-6">
              {/* Recent Campaigns */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MessageSquare className="h-5 w-5" />
                    {isRTL ? 'أحدث الحملات' : 'Recent Campaigns'}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <div className="space-y-3">
                      {[1, 2, 3].map(i => (
                        <div key={i} className="h-12 bg-muted animate-pulse rounded" />
                      ))}
                    </div>
                  ) : campaigns.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <MessageSquare className="h-12 w-12 mx-auto mb-2 opacity-50" />
                      <p>{isRTL ? 'لا توجد حملات بعد' : 'No campaigns yet'}</p>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="mt-2"
                        onClick={() => setActiveTab('campaigns')}
                      >
                        {isRTL ? 'إنشاء حملة' : 'Create Campaign'}
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {campaigns.slice(0, 3).map(campaign => (
                        <div 
                          key={campaign.id} 
                          className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                        >
                          <div>
                            <p className="font-medium">{isRTL ? campaign.name_ar || campaign.name : campaign.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {campaign.stats?.total_replies_sent || 0} {isRTL ? 'رد' : 'replies'}
                            </p>
                          </div>
                          <Badge variant={campaign.status === 'active' ? 'default' : 'secondary'}>
                            {campaign.status}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Upcoming Posts */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5" />
                    {isRTL ? 'المنشورات القادمة' : 'Upcoming Posts'}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <div className="space-y-3">
                      {[1, 2, 3].map(i => (
                        <div key={i} className="h-12 bg-muted animate-pulse rounded" />
                      ))}
                    </div>
                  ) : posts.filter(p => p.status === 'scheduled').length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <Calendar className="h-12 w-12 mx-auto mb-2 opacity-50" />
                      <p>{isRTL ? 'لا توجد منشورات مجدولة' : 'No scheduled posts'}</p>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="mt-2"
                        onClick={() => setActiveTab('scheduler')}
                      >
                        {isRTL ? 'جدولة منشور' : 'Schedule Post'}
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {posts.filter(p => p.status === 'scheduled').slice(0, 3).map(post => (
                        <div 
                          key={post.id} 
                          className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                        >
                          <div className="flex-1 min-w-0">
                            <p className="font-medium truncate">
                              {isRTL ? post.content_ar || post.content : post.content}
                            </p>
                            <p className="text-xs text-muted-foreground flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {format(new Date(post.scheduled_for), 'PPp', { locale: isRTL ? ar : undefined })}
                            </p>
                          </div>
                          {post.social_account && (
                            post.social_account.platform === 'facebook' 
                              ? <Facebook className="h-4 w-4 text-blue-500" />
                              : <Instagram className="h-4 w-4 text-pink-500" />
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Alert for no accounts */}
            {accounts.length === 0 && (
              <Card className="border-yellow-500/50 bg-yellow-500/5">
                <CardContent className="p-4 flex items-center gap-4">
                  <AlertCircle className="h-8 w-8 text-yellow-500" />
                  <div className="flex-1">
                    <h3 className="font-semibold">
                      {isRTL ? 'لم يتم ربط أي حساب بعد' : 'No accounts connected yet'}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {isRTL 
                        ? 'اربط حساب Facebook أو Instagram للبدء في استخدام الأتمتة'
                        : 'Connect a Facebook or Instagram account to start using automation'}
                    </p>
                  </div>
                  <Button onClick={() => setActiveTab('accounts')}>
                    {isRTL ? 'ربط حساب' : 'Connect Account'}
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Accounts Tab */}
          <TabsContent value="accounts">
            <AccountsManager />
          </TabsContent>

          {/* Campaigns Tab */}
          <TabsContent value="campaigns">
            <CampaignsManager />
          </TabsContent>

          {/* Scheduler Tab */}
          <TabsContent value="scheduler">
            <PostScheduler />
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings">
            <Card>
              <CardHeader>
                <CardTitle>{isRTL ? 'إعدادات الأتمتة' : 'Automation Settings'}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  {isRTL 
                    ? 'سيتم إضافة إعدادات متقدمة قريباً...'
                    : 'Advanced settings coming soon...'}
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default AutomationDashboard;
