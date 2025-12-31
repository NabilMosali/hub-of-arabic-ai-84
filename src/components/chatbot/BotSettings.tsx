import React, { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Bot, MessageSquare, Zap, Settings, Plus,
  Trash2, Edit, Save, RotateCcw, Globe,
  Clock, Bell, Shield, Palette
} from 'lucide-react';

const BotSettings = () => {
  const { isRTL } = useLanguage();
  const [welcomeMessage, setWelcomeMessage] = useState(
    isRTL 
      ? 'مرحباً! 👋 أنا المساعد الذكي. كيف يمكنني مساعدتك اليوم؟'
      : 'Hello! 👋 I\'m the smart assistant. How can I help you today?'
  );

  const [autoReplies, setAutoReplies] = useState([
    { id: 1, keyword: 'السعر', response: 'تبدأ أسعارنا من $15 شهرياً. هل تريد معرفة المزيد عن الباقات؟', enabled: true },
    { id: 2, keyword: 'الموقع', response: 'نحن نعمل عن بُعد ونخدم العملاء في جميع أنحاء العالم العربي.', enabled: true },
    { id: 3, keyword: 'الدعم', response: 'فريق الدعم متاح 24/7. سأقوم بتحويلك لأحد ممثلينا.', enabled: true },
  ]);

  const quickReplies = [
    { id: 1, text: isRTL ? 'مرحباً' : 'Hello' },
    { id: 2, text: isRTL ? 'شكراً لتواصلكم' : 'Thanks for reaching out' },
    { id: 3, text: isRTL ? 'كيف يمكنني المساعدة؟' : 'How can I help?' },
    { id: 4, text: isRTL ? 'سأتحقق من ذلك' : 'Let me check that' },
  ];

  return (
    <div className="space-y-6">
      <Tabs defaultValue="general" className="space-y-6">
        <TabsList className="grid grid-cols-4 w-full max-w-lg">
          <TabsTrigger value="general" className="gap-2">
            <Settings className="h-4 w-4" />
            <span className="hidden md:inline">{isRTL ? 'عام' : 'General'}</span>
          </TabsTrigger>
          <TabsTrigger value="auto-replies" className="gap-2">
            <Zap className="h-4 w-4" />
            <span className="hidden md:inline">{isRTL ? 'الردود' : 'Replies'}</span>
          </TabsTrigger>
          <TabsTrigger value="appearance" className="gap-2">
            <Palette className="h-4 w-4" />
            <span className="hidden md:inline">{isRTL ? 'المظهر' : 'Appearance'}</span>
          </TabsTrigger>
          <TabsTrigger value="advanced" className="gap-2">
            <Shield className="h-4 w-4" />
            <span className="hidden md:inline">{isRTL ? 'متقدم' : 'Advanced'}</span>
          </TabsTrigger>
        </TabsList>

        {/* General Settings */}
        <TabsContent value="general" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>{isRTL ? 'رسالة الترحيب' : 'Welcome Message'}</CardTitle>
                <CardDescription>
                  {isRTL ? 'الرسالة التي يراها العملاء عند بدء المحادثة' : 'The message customers see when starting a conversation'}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  value={welcomeMessage}
                  onChange={(e) => setWelcomeMessage(e.target.value)}
                  rows={4}
                />
                <div className="flex justify-end gap-2">
                  <Button variant="outline" size="sm">
                    <RotateCcw className="h-4 w-4 mr-2" />
                    {isRTL ? 'استعادة' : 'Reset'}
                  </Button>
                  <Button size="sm">
                    <Save className="h-4 w-4 mr-2" />
                    {isRTL ? 'حفظ' : 'Save'}
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>{isRTL ? 'إعدادات البوت' : 'Bot Settings'}</CardTitle>
                <CardDescription>
                  {isRTL ? 'تحكم في سلوك البوت' : 'Control bot behavior'}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>{isRTL ? 'تفعيل البوت' : 'Enable Bot'}</Label>
                    <p className="text-sm text-muted-foreground">
                      {isRTL ? 'تشغيل الردود التلقائية' : 'Enable automatic responses'}
                    </p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>{isRTL ? 'الرد خارج الدوام' : 'After Hours Reply'}</Label>
                    <p className="text-sm text-muted-foreground">
                      {isRTL ? 'رد تلقائي خارج أوقات العمل' : 'Auto-reply outside working hours'}
                    </p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>{isRTL ? 'إشعارات الرسائل' : 'Message Notifications'}</Label>
                    <p className="text-sm text-muted-foreground">
                      {isRTL ? 'تلقي إشعارات بالرسائل الجديدة' : 'Receive notifications for new messages'}
                    </p>
                  </div>
                  <Switch defaultChecked />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  {isRTL ? 'أوقات العمل' : 'Working Hours'}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>{isRTL ? 'من' : 'From'}</Label>
                    <Input type="time" defaultValue="09:00" />
                  </div>
                  <div className="space-y-2">
                    <Label>{isRTL ? 'إلى' : 'To'}</Label>
                    <Input type="time" defaultValue="17:00" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>{isRTL ? 'المنطقة الزمنية' : 'Timezone'}</Label>
                  <Input defaultValue="Asia/Riyadh (GMT+3)" readOnly />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>{isRTL ? 'الردود السريعة' : 'Quick Replies'}</CardTitle>
                <CardDescription>
                  {isRTL ? 'ردود جاهزة للاستخدام السريع' : 'Pre-made responses for quick use'}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {quickReplies.map((reply) => (
                    <Badge key={reply.id} variant="secondary" className="py-2 px-3 cursor-pointer hover:bg-muted">
                      {reply.text}
                    </Badge>
                  ))}
                </div>
                <Button variant="outline" size="sm" className="w-full">
                  <Plus className="h-4 w-4 mr-2" />
                  {isRTL ? 'إضافة رد سريع' : 'Add Quick Reply'}
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Auto Replies */}
        <TabsContent value="auto-replies" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>{isRTL ? 'الردود التلقائية' : 'Auto Replies'}</CardTitle>
                  <CardDescription>
                    {isRTL ? 'إعداد ردود تلقائية بناءً على الكلمات المفتاحية' : 'Set up automatic replies based on keywords'}
                  </CardDescription>
                </div>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  {isRTL ? 'إضافة رد' : 'Add Reply'}
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {autoReplies.map((reply) => (
                  <div
                    key={reply.id}
                    className="flex items-start gap-4 p-4 rounded-lg border"
                  >
                    <div className="flex-1 space-y-3">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">{isRTL ? 'كلمة مفتاحية' : 'Keyword'}</Badge>
                        <span className="font-medium">{reply.keyword}</span>
                      </div>
                      <p className="text-sm text-muted-foreground">{reply.response}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch checked={reply.enabled} />
                      <Button variant="ghost" size="icon">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="text-destructive">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Appearance */}
        <TabsContent value="appearance" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{isRTL ? 'مظهر الشات بوت' : 'Chatbot Appearance'}</CardTitle>
              <CardDescription>
                {isRTL ? 'تخصيص شكل ومظهر الشات بوت' : 'Customize the look and feel of your chatbot'}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label>{isRTL ? 'اللون الرئيسي' : 'Primary Color'}</Label>
                  <div className="flex gap-2">
                    <Input type="color" defaultValue="#7c3aed" className="w-16 h-10" />
                    <Input defaultValue="#7c3aed" className="flex-1" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>{isRTL ? 'اسم البوت' : 'Bot Name'}</Label>
                  <Input defaultValue={isRTL ? 'المساعد الذكي' : 'Smart Assistant'} />
                </div>
                <div className="space-y-2">
                  <Label>{isRTL ? 'صورة البوت' : 'Bot Avatar'}</Label>
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center">
                      <Bot className="h-8 w-8 text-white" />
                    </div>
                    <Button variant="outline">{isRTL ? 'تغيير الصورة' : 'Change Image'}</Button>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>{isRTL ? 'موضع الشات' : 'Chat Position'}</Label>
                  <div className="flex gap-2">
                    <Button variant="outline" className="flex-1">
                      {isRTL ? 'يمين' : 'Right'}
                    </Button>
                    <Button variant="outline" className="flex-1">
                      {isRTL ? 'يسار' : 'Left'}
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Advanced */}
        <TabsContent value="advanced" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{isRTL ? 'الإعدادات المتقدمة' : 'Advanced Settings'}</CardTitle>
              <CardDescription>
                {isRTL ? 'إعدادات متقدمة للتحكم في البوت' : 'Advanced settings for bot control'}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>{isRTL ? 'تحويل للبشر' : 'Human Handoff'}</Label>
                  <p className="text-sm text-muted-foreground">
                    {isRTL ? 'تحويل المحادثة لممثل بشري عند الحاجة' : 'Transfer conversation to human when needed'}
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>{isRTL ? 'تسجيل المحادثات' : 'Conversation Logging'}</Label>
                  <p className="text-sm text-muted-foreground">
                    {isRTL ? 'حفظ سجل المحادثات للتحليل' : 'Save conversation logs for analysis'}
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>{isRTL ? 'تحليل المشاعر' : 'Sentiment Analysis'}</Label>
                  <p className="text-sm text-muted-foreground">
                    {isRTL ? 'تحليل مشاعر العملاء تلقائياً' : 'Automatically analyze customer sentiment'}
                  </p>
                </div>
                <Switch />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default BotSettings;
