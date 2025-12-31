import React, { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Send, MessageSquare, Mail, Phone, Users,
  Calendar, Clock, Image, Link, Smile,
  Target, Filter, BarChart3, CheckCircle
} from 'lucide-react';

const BroadcastPanel = () => {
  const { isRTL } = useLanguage();
  const [messageContent, setMessageContent] = useState('');
  const [campaignName, setCampaignName] = useState('');

  const recentCampaigns = [
    { 
      id: 1, 
      name: 'عرض العيد', 
      type: 'messenger', 
      sent: 1250, 
      opened: 980, 
      clicked: 320, 
      date: '2024-03-15',
      status: 'completed' 
    },
    { 
      id: 2, 
      name: 'تحديث المنتجات', 
      type: 'email', 
      sent: 850, 
      opened: 650, 
      clicked: 180, 
      date: '2024-03-10',
      status: 'completed' 
    },
    { 
      id: 3, 
      name: 'رسالة ترحيب', 
      type: 'messenger', 
      sent: 500, 
      opened: 450, 
      clicked: 120, 
      date: '2024-03-05',
      status: 'completed' 
    },
  ];

  const audienceSegments = [
    { id: 1, name: isRTL ? 'جميع المشتركين' : 'All Subscribers', count: 1234 },
    { id: 2, name: 'VIP', count: 156 },
    { id: 3, name: isRTL ? 'عملاء جدد' : 'New Customers', count: 89 },
    { id: 4, name: isRTL ? 'غير نشطين' : 'Inactive', count: 234 },
  ];

  return (
    <div className="space-y-6">
      {/* Broadcast Types */}
      <Tabs defaultValue="messenger" className="space-y-6">
        <TabsList className="grid grid-cols-3 w-full max-w-md">
          <TabsTrigger value="messenger" className="gap-2">
            <MessageSquare className="h-4 w-4" />
            Messenger
          </TabsTrigger>
          <TabsTrigger value="email" className="gap-2">
            <Mail className="h-4 w-4" />
            Email
          </TabsTrigger>
          <TabsTrigger value="sms" className="gap-2">
            <Phone className="h-4 w-4" />
            SMS
          </TabsTrigger>
        </TabsList>

        {/* Messenger Broadcast */}
        <TabsContent value="messenger" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Create Campaign */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>{isRTL ? 'إنشاء حملة جديدة' : 'Create New Campaign'}</CardTitle>
                <CardDescription>
                  {isRTL ? 'أرسل رسالة جماعية لمشتركيك عبر Messenger' : 'Send a broadcast message to your subscribers via Messenger'}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label>{isRTL ? 'اسم الحملة' : 'Campaign Name'}</Label>
                  <Input
                    placeholder={isRTL ? 'أدخل اسم الحملة...' : 'Enter campaign name...'}
                    value={campaignName}
                    onChange={(e) => setCampaignName(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label>{isRTL ? 'محتوى الرسالة' : 'Message Content'}</Label>
                  <Textarea
                    placeholder={isRTL ? 'اكتب رسالتك هنا...' : 'Write your message here...'}
                    value={messageContent}
                    onChange={(e) => setMessageContent(e.target.value)}
                    rows={6}
                  />
                  <div className="flex items-center gap-2 pt-2">
                    <Button variant="outline" size="sm">
                      <Image className="h-4 w-4 mr-2" />
                      {isRTL ? 'صورة' : 'Image'}
                    </Button>
                    <Button variant="outline" size="sm">
                      <Link className="h-4 w-4 mr-2" />
                      {isRTL ? 'رابط' : 'Link'}
                    </Button>
                    <Button variant="outline" size="sm">
                      <Smile className="h-4 w-4 mr-2" />
                      {isRTL ? 'إيموجي' : 'Emoji'}
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>{isRTL ? 'تاريخ الإرسال' : 'Send Date'}</Label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input type="date" className="pl-10" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>{isRTL ? 'وقت الإرسال' : 'Send Time'}</Label>
                    <div className="relative">
                      <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input type="time" className="pl-10" />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Users className="h-4 w-4" />
                    <span>{isRTL ? 'سيتم الإرسال إلى 1,234 مشترك' : 'Will be sent to 1,234 subscribers'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="outline">
                      {isRTL ? 'حفظ كمسودة' : 'Save as Draft'}
                    </Button>
                    <Button className="gap-2">
                      <Send className="h-4 w-4" />
                      {isRTL ? 'إرسال الآن' : 'Send Now'}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Audience Selection */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  {isRTL ? 'الجمهور المستهدف' : 'Target Audience'}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {audienceSegments.map((segment) => (
                  <div
                    key={segment.id}
                    className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 cursor-pointer transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <input type="radio" name="audience" className="w-4 h-4" />
                      <span className="font-medium">{segment.name}</span>
                    </div>
                    <Badge variant="secondary">{segment.count}</Badge>
                  </div>
                ))}
                <Button variant="outline" className="w-full gap-2">
                  <Filter className="h-4 w-4" />
                  {isRTL ? 'تصفية متقدمة' : 'Advanced Filter'}
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Email Broadcast */}
        <TabsContent value="email">
          <Card>
            <CardContent className="p-12 text-center">
              <Mail className="h-16 w-16 mx-auto text-muted-foreground/30 mb-4" />
              <h3 className="text-lg font-semibold mb-2">
                {isRTL ? 'بث البريد الإلكتروني' : 'Email Broadcasting'}
              </h3>
              <p className="text-muted-foreground mb-4">
                {isRTL ? 'أرسل حملات بريد إلكتروني احترافية لعملائك' : 'Send professional email campaigns to your customers'}
              </p>
              <Button>{isRTL ? 'إنشاء حملة بريدية' : 'Create Email Campaign'}</Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* SMS Broadcast */}
        <TabsContent value="sms">
          <Card>
            <CardContent className="p-12 text-center">
              <Phone className="h-16 w-16 mx-auto text-muted-foreground/30 mb-4" />
              <h3 className="text-lg font-semibold mb-2">
                {isRTL ? 'بث الرسائل النصية' : 'SMS Broadcasting'}
              </h3>
              <p className="text-muted-foreground mb-4">
                {isRTL ? 'أرسل رسائل نصية قصيرة لعملائك' : 'Send SMS messages to your customers'}
              </p>
              <Button>{isRTL ? 'إنشاء حملة SMS' : 'Create SMS Campaign'}</Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Recent Campaigns */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>{isRTL ? 'الحملات الأخيرة' : 'Recent Campaigns'}</CardTitle>
              <CardDescription>
                {isRTL ? 'تتبع أداء حملاتك السابقة' : 'Track performance of your previous campaigns'}
              </CardDescription>
            </div>
            <Button variant="outline">
              <BarChart3 className="h-4 w-4 mr-2" />
              {isRTL ? 'عرض التقارير' : 'View Reports'}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentCampaigns.map((campaign) => (
              <div
                key={campaign.id}
                className="flex items-center justify-between p-4 rounded-lg border hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    campaign.type === 'messenger' ? 'bg-blue-500' : 'bg-purple-500'
                  }`}>
                    {campaign.type === 'messenger' ? (
                      <MessageSquare className="h-5 w-5 text-white" />
                    ) : (
                      <Mail className="h-5 w-5 text-white" />
                    )}
                  </div>
                  <div>
                    <p className="font-medium">{campaign.name}</p>
                    <p className="text-sm text-muted-foreground">{campaign.date}</p>
                  </div>
                </div>
                <div className="flex items-center gap-8">
                  <div className="text-center">
                    <p className="text-lg font-semibold">{campaign.sent.toLocaleString()}</p>
                    <p className="text-xs text-muted-foreground">{isRTL ? 'مُرسل' : 'Sent'}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-semibold text-green-600">{campaign.opened.toLocaleString()}</p>
                    <p className="text-xs text-muted-foreground">{isRTL ? 'مفتوح' : 'Opened'}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-semibold text-blue-600">{campaign.clicked.toLocaleString()}</p>
                    <p className="text-xs text-muted-foreground">{isRTL ? 'نقرات' : 'Clicked'}</p>
                  </div>
                  <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/30">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    {isRTL ? 'مكتمل' : 'Completed'}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default BroadcastPanel;
