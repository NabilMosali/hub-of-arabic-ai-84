import React, { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  LayoutDashboard, MessageSquare, Users, Send, 
  BarChart3, Settings, Bot, TrendingUp, Clock,
  MessageCircle, UserPlus, Eye, Activity, ArrowUp,
  ArrowDown, Calendar, Filter, Download, RefreshCw
} from 'lucide-react';
import DashboardOverview from '@/components/chatbot/DashboardOverview';
import LiveChatPanel from '@/components/chatbot/LiveChatPanel';
import SubscriberManager from '@/components/chatbot/SubscriberManager';
import BroadcastPanel from '@/components/chatbot/BroadcastPanel';
import BotSettings from '@/components/chatbot/BotSettings';
import AnalyticsPanel from '@/components/chatbot/AnalyticsPanel';

const ChatbotDashboard = () => {
  const { isRTL } = useLanguage();
  const [activeTab, setActiveTab] = useState('dashboard');

  const tabs = [
    { id: 'dashboard', label: isRTL ? 'لوحة التحكم' : 'Dashboard', icon: LayoutDashboard },
    { id: 'live-chat', label: isRTL ? 'الدردشة المباشرة' : 'Live Chat', icon: MessageSquare },
    { id: 'subscribers', label: isRTL ? 'المشتركين' : 'Subscribers', icon: Users },
    { id: 'broadcast', label: isRTL ? 'البث' : 'Broadcast', icon: Send },
    { id: 'bot-settings', label: isRTL ? 'إعدادات البوت' : 'Bot Settings', icon: Bot },
    { id: 'analytics', label: isRTL ? 'التحليلات' : 'Analytics', icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      {/* Header */}
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-16 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center">
                <Bot className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">
                  {isRTL ? 'لوحة تحكم الشات بوت' : 'Chatbot Dashboard'}
                </h1>
                <p className="text-sm text-muted-foreground">
                  {isRTL ? 'إدارة شاملة للشات بوت والتواصل مع العملاء' : 'Complete chatbot and customer communication management'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/30">
                <Activity className="h-3 w-3 mr-1" />
                {isRTL ? 'متصل' : 'Online'}
              </Badge>
              <Button variant="outline" size="sm">
                <RefreshCw className="h-4 w-4 mr-2" />
                {isRTL ? 'تحديث' : 'Refresh'}
              </Button>
              <Button variant="outline" size="sm">
                <Settings className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          {/* Navigation Tabs */}
          <TabsList className="grid grid-cols-6 w-full h-auto p-1 bg-muted/50">
            {tabs.map((tab) => (
              <TabsTrigger
                key={tab.id}
                value={tab.id}
                className="flex items-center gap-2 py-3 data-[state=active]:bg-background data-[state=active]:shadow-sm"
              >
                <tab.icon className="h-4 w-4" />
                <span className="hidden md:inline">{tab.label}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          {/* Dashboard Tab */}
          <TabsContent value="dashboard" className="space-y-6">
            <DashboardOverview />
          </TabsContent>

          {/* Live Chat Tab */}
          <TabsContent value="live-chat" className="space-y-6">
            <LiveChatPanel />
          </TabsContent>

          {/* Subscribers Tab */}
          <TabsContent value="subscribers" className="space-y-6">
            <SubscriberManager />
          </TabsContent>

          {/* Broadcast Tab */}
          <TabsContent value="broadcast" className="space-y-6">
            <BroadcastPanel />
          </TabsContent>

          {/* Bot Settings Tab */}
          <TabsContent value="bot-settings" className="space-y-6">
            <BotSettings />
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            <AnalyticsPanel />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default ChatbotDashboard;
