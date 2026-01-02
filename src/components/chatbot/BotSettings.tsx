import React, { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { toast } from '@/hooks/use-toast';
import { useChatbotSettings } from '@/hooks/useChatbot';
import { 
  Bot, MessageSquare, Zap, Settings, Plus,
  Trash2, Edit, Save, RotateCcw, Globe,
  Clock, Bell, Shield, Palette, Search,
  Tag, Filter, Copy, Eye, EyeOff, Sparkles,
  Target, MessageCircle, ArrowRight, Check, X, Loader2
} from 'lucide-react';

interface FormAutoReply {
  keywords: string[];
  response: string;
  match_type: 'exact' | 'contains' | 'starts_with' | 'regex';
  category: 'sales' | 'support' | 'info' | 'general';
  priority: number;
  send_private_reply: boolean;
  send_comment: boolean;
  delay_seconds: number;
  enabled: boolean;
}

interface QuickReply {
  id: number;
  text: string;
}

const BotSettings = () => {
  const { isRTL } = useLanguage();
  const { 
    settings, 
    autoReplies, 
    loading, 
    saving,
    updateSettings,
    addAutoReply,
    updateAutoReply,
    deleteAutoReply,
    toggleAutoReply
  } = useChatbotSettings();

  const [welcomeMessage, setWelcomeMessage] = useState('');
  const [botEnabled, setBotEnabled] = useState(true);
  const [afterHoursReply, setAfterHoursReply] = useState(true);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [workingHoursStart, setWorkingHoursStart] = useState('09:00');
  const [workingHoursEnd, setWorkingHoursEnd] = useState('17:00');

  const [quickReplies, setQuickReplies] = useState<QuickReply[]>([
    { id: 1, text: isRTL ? 'مرحباً' : 'Hello' },
    { id: 2, text: isRTL ? 'شكراً لتواصلكم' : 'Thanks for reaching out' },
    { id: 3, text: isRTL ? 'كيف يمكنني المساعدة؟' : 'How can I help?' },
    { id: 4, text: isRTL ? 'سأتحقق من ذلك' : 'Let me check that' },
  ]);

  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editingReplyId, setEditingReplyId] = useState<string | null>(null);
  const [newKeyword, setNewKeyword] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSavingReply, setIsSavingReply] = useState(false);

  const [formData, setFormData] = useState<FormAutoReply>({
    keywords: [],
    response: '',
    match_type: 'contains',
    category: 'general',
    priority: 2,
    send_private_reply: true,
    send_comment: false,
    delay_seconds: 0,
    enabled: true
  });

  // Update local state when settings load
  useEffect(() => {
    if (settings) {
      setWelcomeMessage(settings.welcome_message || '');
      setBotEnabled(settings.bot_enabled);
      setAfterHoursReply(settings.after_hours_reply);
      setNotificationsEnabled(settings.notifications_enabled);
      setWorkingHoursStart(settings.working_hours_start || '09:00');
      setWorkingHoursEnd(settings.working_hours_end || '17:00');
    }
  }, [settings]);

  const categories = [
    { value: 'all', label: isRTL ? 'الكل' : 'All' },
    { value: 'sales', label: isRTL ? 'المبيعات' : 'Sales' },
    { value: 'support', label: isRTL ? 'الدعم' : 'Support' },
    { value: 'info', label: isRTL ? 'معلومات' : 'Info' },
    { value: 'general', label: isRTL ? 'عام' : 'General' },
  ];

  const matchTypes = [
    { value: 'exact', label: isRTL ? 'تطابق تام' : 'Exact Match' },
    { value: 'contains', label: isRTL ? 'يحتوي على' : 'Contains' },
    { value: 'starts_with', label: isRTL ? 'يبدأ بـ' : 'Starts with' },
    { value: 'regex', label: isRTL ? 'تعبير منتظم' : 'Regex' },
  ];

  const handleAddKeyword = () => {
    if (newKeyword.trim()) {
      setFormData(prev => ({
        ...prev,
        keywords: [...prev.keywords, newKeyword.trim()]
      }));
      setNewKeyword('');
    }
  };

  const handleRemoveKeyword = (keyword: string) => {
    setFormData(prev => ({
      ...prev,
      keywords: prev.keywords.filter(k => k !== keyword)
    }));
  };

  const handleSaveReply = async () => {
    if (!formData.keywords.length || !formData.response) {
      toast({
        title: isRTL ? 'خطأ' : 'Error',
        description: isRTL ? 'يرجى إضافة كلمات مفتاحية والرد' : 'Please add keywords and response',
        variant: 'destructive'
      });
      return;
    }

    setIsSavingReply(true);
    try {
      if (editingReplyId) {
        await updateAutoReply(editingReplyId, formData);
      } else {
        await addAutoReply(formData);
      }
      resetForm();
    } catch (error) {
      // Error toast is handled in the hook
    } finally {
      setIsSavingReply(false);
    }
  };

  const resetForm = () => {
    setFormData({
      keywords: [],
      response: '',
      match_type: 'contains',
      category: 'general',
      priority: 2,
      send_private_reply: true,
      send_comment: false,
      delay_seconds: 0,
      enabled: true
    });
    setNewKeyword('');
    setShowAddDialog(false);
    setEditingReplyId(null);
  };

  const handleEdit = (reply: typeof autoReplies[0]) => {
    setEditingReplyId(reply.id);
    setFormData({
      keywords: reply.keywords,
      response: reply.response,
      match_type: reply.match_type,
      category: reply.category,
      priority: reply.priority,
      send_private_reply: reply.send_private_reply,
      send_comment: reply.send_comment,
      delay_seconds: reply.delay_seconds,
      enabled: reply.enabled
    });
    setShowAddDialog(true);
  };

  const handleDelete = async (id: string) => {
    await deleteAutoReply(id);
  };

  const handleToggle = async (id: string, enabled: boolean) => {
    await toggleAutoReply(id, !enabled);
  };

  const handleDuplicate = async (reply: typeof autoReplies[0]) => {
    const { id, ...replyData } = reply;
    await addAutoReply({
      ...replyData,
      keywords: [...replyData.keywords]
    });
  };

  const handleSaveSettings = async () => {
    await updateSettings({
      welcome_message: welcomeMessage,
      bot_enabled: botEnabled,
      after_hours_reply: afterHoursReply,
      notifications_enabled: notificationsEnabled,
      working_hours_start: workingHoursStart,
      working_hours_end: workingHoursEnd
    });
  };

  const filteredReplies = autoReplies.filter(reply => {
    const matchesCategory = filterCategory === 'all' || reply.category === filterCategory;
    const matchesSearch = searchQuery === '' || 
      reply.keywords.some(k => k.includes(searchQuery)) ||
      reply.response.includes(searchQuery);
    return matchesCategory && matchesSearch;
  });

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'sales': return 'bg-green-500/10 text-green-600 border-green-500/30';
      case 'support': return 'bg-blue-500/10 text-blue-600 border-blue-500/30';
      case 'info': return 'bg-yellow-500/10 text-yellow-600 border-yellow-500/30';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getPriorityLabel = (priority: number) => {
    switch (priority) {
      case 1: return isRTL ? 'عالية' : 'High';
      case 2: return isRTL ? 'متوسطة' : 'Medium';
      case 3: return isRTL ? 'منخفضة' : 'Low';
      default: return isRTL ? 'متوسطة' : 'Medium';
    }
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
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setWelcomeMessage(settings?.welcome_message || '')}
                  >
                    <RotateCcw className="h-4 w-4 mr-2" />
                    {isRTL ? 'استعادة' : 'Reset'}
                  </Button>
                  <Button size="sm" onClick={handleSaveSettings} disabled={saving}>
                    {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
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
                  <Switch 
                    checked={botEnabled} 
                    onCheckedChange={(checked) => {
                      setBotEnabled(checked);
                      updateSettings({ bot_enabled: checked });
                    }}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>{isRTL ? 'الرد خارج الدوام' : 'After Hours Reply'}</Label>
                    <p className="text-sm text-muted-foreground">
                      {isRTL ? 'رد تلقائي خارج أوقات العمل' : 'Auto-reply outside working hours'}
                    </p>
                  </div>
                  <Switch 
                    checked={afterHoursReply} 
                    onCheckedChange={(checked) => {
                      setAfterHoursReply(checked);
                      updateSettings({ after_hours_reply: checked });
                    }}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>{isRTL ? 'إشعارات الرسائل' : 'Message Notifications'}</Label>
                    <p className="text-sm text-muted-foreground">
                      {isRTL ? 'تلقي إشعارات بالرسائل الجديدة' : 'Receive notifications for new messages'}
                    </p>
                  </div>
                  <Switch 
                    checked={notificationsEnabled} 
                    onCheckedChange={(checked) => {
                      setNotificationsEnabled(checked);
                      updateSettings({ notifications_enabled: checked });
                    }}
                  />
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
                    <Input 
                      type="time" 
                      value={workingHoursStart}
                      onChange={(e) => setWorkingHoursStart(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>{isRTL ? 'إلى' : 'To'}</Label>
                    <Input 
                      type="time" 
                      value={workingHoursEnd}
                      onChange={(e) => setWorkingHoursEnd(e.target.value)}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>{isRTL ? 'المنطقة الزمنية' : 'Timezone'}</Label>
                  <Input defaultValue="Asia/Riyadh (GMT+3)" readOnly />
                </div>
                <Button size="sm" onClick={handleSaveSettings} disabled={saving} className="w-full">
                  {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
                  {isRTL ? 'حفظ أوقات العمل' : 'Save Working Hours'}
                </Button>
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
          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <MessageCircle className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{autoReplies.length}</p>
                  <p className="text-xs text-muted-foreground">{isRTL ? 'إجمالي الردود' : 'Total Replies'}</p>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-green-500/10">
                  <Check className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{autoReplies.filter(r => r.enabled).length}</p>
                  <p className="text-xs text-muted-foreground">{isRTL ? 'مفعّلة' : 'Active'}</p>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-blue-500/10">
                  <Tag className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{autoReplies.reduce((acc, r) => acc + r.keywords.length, 0)}</p>
                  <p className="text-xs text-muted-foreground">{isRTL ? 'كلمات مفتاحية' : 'Keywords'}</p>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-yellow-500/10">
                  <Sparkles className="h-5 w-5 text-yellow-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{autoReplies.filter(r => r.priority === 1).length}</p>
                  <p className="text-xs text-muted-foreground">{isRTL ? 'أولوية عالية' : 'High Priority'}</p>
                </div>
              </div>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Zap className="h-5 w-5 text-primary" />
                    {isRTL ? 'الردود التلقائية والكلمات المفتاحية' : 'Auto Replies & Keywords'}
                  </CardTitle>
                  <CardDescription>
                    {isRTL ? 'إعداد ردود تلقائية بناءً على الكلمات المفتاحية' : 'Set up automatic replies based on keywords'}
                  </CardDescription>
                </div>
                <Button onClick={() => setShowAddDialog(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  {isRTL ? 'إضافة رد جديد' : 'Add New Reply'}
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Filters */}
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder={isRTL ? 'بحث في الكلمات المفتاحية...' : 'Search keywords...'}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select value={filterCategory} onValueChange={setFilterCategory}>
                  <SelectTrigger className="w-full sm:w-[180px]">
                    <Filter className="h-4 w-4 mr-2" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map(cat => (
                      <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Replies List */}
              <div className="space-y-4">
                {filteredReplies.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>{isRTL ? 'لا توجد ردود تلقائية' : 'No auto replies found'}</p>
                    <p className="text-sm mt-2">
                      {isRTL ? 'ابدأ بإضافة رد تلقائي جديد' : 'Start by adding a new auto reply'}
                    </p>
                  </div>
                ) : (
                  filteredReplies.map((reply) => (
                    <div
                      key={reply.id}
                      className={`p-4 rounded-xl border transition-all ${
                        reply.enabled 
                          ? 'bg-card hover:shadow-md hover:border-primary/30' 
                          : 'bg-muted/50 opacity-60'
                      }`}
                    >
                      <div className="flex flex-col lg:flex-row lg:items-start gap-4">
                        {/* Keywords Section */}
                        <div className="flex-1 space-y-3">
                          <div className="flex items-center gap-2 flex-wrap">
                            <Badge variant="outline" className={getCategoryColor(reply.category)}>
                              {categories.find(c => c.value === reply.category)?.label}
                            </Badge>
                            <Badge variant="outline" className="gap-1">
                              <Target className="h-3 w-3" />
                              {matchTypes.find(m => m.value === reply.match_type)?.label}
                            </Badge>
                            <Badge variant={reply.priority === 1 ? 'default' : 'secondary'}>
                              {getPriorityLabel(reply.priority)}
                            </Badge>
                            {reply.delay_seconds > 0 && (
                              <Badge variant="outline" className="gap-1">
                                <Clock className="h-3 w-3" />
                                {reply.delay_seconds}s
                              </Badge>
                            )}
                          </div>
                          
                          {/* Keywords */}
                          <div className="flex flex-wrap gap-2">
                            {reply.keywords.map((keyword, idx) => (
                              <Badge key={idx} className="bg-primary/10 text-primary border-primary/20 py-1.5 px-3">
                                <Tag className="h-3 w-3 mr-1" />
                                {keyword}
                              </Badge>
                            ))}
                          </div>
                          
                          {/* Response */}
                          <div className="p-3 rounded-lg bg-muted/50 border-l-4 border-primary/50">
                            <p className="text-sm">{reply.response}</p>
                          </div>
                          
                          {/* Reply Options */}
                          <div className="flex gap-4 text-xs text-muted-foreground">
                            {reply.send_private_reply && (
                              <span className="flex items-center gap-1">
                                <MessageCircle className="h-3 w-3" />
                                {isRTL ? 'رسالة خاصة' : 'Private Reply'}
                              </span>
                            )}
                            {reply.send_comment && (
                              <span className="flex items-center gap-1">
                                <MessageSquare className="h-3 w-3" />
                                {isRTL ? 'رد على التعليق' : 'Comment Reply'}
                              </span>
                            )}
                          </div>
                        </div>
                        
                        {/* Actions */}
                        <div className="flex items-center gap-2 lg:flex-col">
                          <Switch 
                            checked={reply.enabled} 
                            onCheckedChange={() => handleToggle(reply.id, reply.enabled)}
                          />
                          <div className="flex gap-1">
                            <Button 
                              variant="ghost" 
                              size="icon"
                              onClick={() => handleEdit(reply)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="icon"
                              onClick={() => handleDuplicate(reply)}
                            >
                              <Copy className="h-4 w-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="text-destructive hover:text-destructive"
                              onClick={() => handleDelete(reply.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          {/* Add/Edit Dialog */}
          <Dialog open={showAddDialog} onOpenChange={(open) => !open && resetForm()}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5 text-primary" />
                  {editingReplyId 
                    ? (isRTL ? 'تعديل الرد التلقائي' : 'Edit Auto Reply')
                    : (isRTL ? 'إضافة رد تلقائي جديد' : 'Add New Auto Reply')
                  }
                </DialogTitle>
                <DialogDescription>
                  {isRTL 
                    ? 'قم بإعداد الكلمات المفتاحية والرد التلقائي'
                    : 'Set up keywords and automatic response'
                  }
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-6 py-4">
                {/* Keywords Input */}
                <div className="space-y-3">
                  <Label className="flex items-center gap-2">
                    <Tag className="h-4 w-4" />
                    {isRTL ? 'الكلمات المفتاحية' : 'Keywords'}
                  </Label>
                  <div className="flex gap-2">
                    <Input
                      placeholder={isRTL ? 'أدخل كلمة مفتاحية...' : 'Enter a keyword...'}
                      value={newKeyword}
                      onChange={(e) => setNewKeyword(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddKeyword())}
                    />
                    <Button type="button" onClick={handleAddKeyword}>
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2 min-h-[40px] p-3 rounded-lg border bg-muted/30">
                    {formData.keywords.length === 0 ? (
                      <span className="text-sm text-muted-foreground">
                        {isRTL ? 'لم تتم إضافة كلمات مفتاحية بعد' : 'No keywords added yet'}
                      </span>
                    ) : (
                      formData.keywords.map((keyword, idx) => (
                        <Badge 
                          key={idx} 
                          className="bg-primary/10 text-primary border-primary/20 py-1.5 px-3 gap-2"
                        >
                          {keyword}
                          <button 
                            onClick={() => handleRemoveKeyword(keyword)}
                            className="hover:text-destructive"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </Badge>
                      ))
                    )}
                  </div>
                </div>

                {/* Match Type & Category */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>{isRTL ? 'نوع المطابقة' : 'Match Type'}</Label>
                    <Select 
                      value={formData.match_type} 
                      onValueChange={(v) => setFormData(prev => ({ ...prev, match_type: v as any }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {matchTypes.map(type => (
                          <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>{isRTL ? 'التصنيف' : 'Category'}</Label>
                    <Select 
                      value={formData.category} 
                      onValueChange={(v) => setFormData(prev => ({ ...prev, category: v as any }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.filter(c => c.value !== 'all').map(cat => (
                          <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Response */}
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <MessageCircle className="h-4 w-4" />
                    {isRTL ? 'الرد التلقائي' : 'Auto Response'}
                  </Label>
                  <Textarea
                    placeholder={isRTL ? 'اكتب الرد التلقائي هنا...' : 'Write the automatic response here...'}
                    value={formData.response}
                    onChange={(e) => setFormData(prev => ({ ...prev, response: e.target.value }))}
                    rows={4}
                  />
                </div>

                {/* Priority & Delay */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>{isRTL ? 'الأولوية' : 'Priority'}</Label>
                    <Select 
                      value={String(formData.priority)} 
                      onValueChange={(v) => setFormData(prev => ({ ...prev, priority: Number(v) }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">{isRTL ? 'عالية' : 'High'}</SelectItem>
                        <SelectItem value="2">{isRTL ? 'متوسطة' : 'Medium'}</SelectItem>
                        <SelectItem value="3">{isRTL ? 'منخفضة' : 'Low'}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>{isRTL ? 'تأخير الرد (ثواني)' : 'Response Delay (seconds)'}</Label>
                    <Input
                      type="number"
                      min="0"
                      max="60"
                      value={formData.delay_seconds}
                      onChange={(e) => setFormData(prev => ({ ...prev, delay_seconds: Number(e.target.value) }))}
                    />
                  </div>
                </div>

                {/* Reply Options */}
                <div className="space-y-4">
                  <Label>{isRTL ? 'خيارات الإرسال' : 'Send Options'}</Label>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 rounded-lg border">
                      <div className="flex items-center gap-3">
                        <MessageCircle className="h-5 w-5 text-primary" />
                        <div>
                          <p className="font-medium">{isRTL ? 'رسالة خاصة' : 'Private Message'}</p>
                          <p className="text-sm text-muted-foreground">
                            {isRTL ? 'إرسال الرد كرسالة خاصة' : 'Send reply as private message'}
                          </p>
                        </div>
                      </div>
                      <Switch
                        checked={formData.send_private_reply}
                        onCheckedChange={(v) => setFormData(prev => ({ ...prev, send_private_reply: v }))}
                      />
                    </div>
                    <div className="flex items-center justify-between p-3 rounded-lg border">
                      <div className="flex items-center gap-3">
                        <MessageSquare className="h-5 w-5 text-blue-500" />
                        <div>
                          <p className="font-medium">{isRTL ? 'رد على التعليق' : 'Comment Reply'}</p>
                          <p className="text-sm text-muted-foreground">
                            {isRTL ? 'الرد علنياً على التعليق' : 'Reply publicly to the comment'}
                          </p>
                        </div>
                      </div>
                      <Switch
                        checked={formData.send_comment}
                        onCheckedChange={(v) => setFormData(prev => ({ ...prev, send_comment: v }))}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={resetForm}>
                  {isRTL ? 'إلغاء' : 'Cancel'}
                </Button>
                <Button onClick={handleSaveReply} disabled={isSavingReply}>
                  {isSavingReply ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4 mr-2" />
                  )}
                  {editingReplyId ? (isRTL ? 'تحديث' : 'Update') : (isRTL ? 'حفظ' : 'Save')}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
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
                  <Label>{isRTL ? 'اسم البوت' : 'Bot Name'}</Label>
                  <Input defaultValue={settings?.bot_name || 'المساعد الذكي'} />
                </div>
                <div className="space-y-2">
                  <Label>{isRTL ? 'اللون الرئيسي' : 'Primary Color'}</Label>
                  <div className="flex gap-2">
                    <Input type="color" defaultValue={settings?.primary_color || '#7c3aed'} className="w-12 h-10 p-1" />
                    <Input defaultValue={settings?.primary_color || '#7c3aed'} className="flex-1" />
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
              <CardTitle>{isRTL ? 'إعدادات متقدمة' : 'Advanced Settings'}</CardTitle>
              <CardDescription>
                {isRTL ? 'خيارات متقدمة للتحكم في الشات بوت' : 'Advanced options for chatbot control'}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>{isRTL ? 'التحويل للبشر' : 'Human Handoff'}</Label>
                  <p className="text-sm text-muted-foreground">
                    {isRTL ? 'السماح بالتحويل لموظف بشري' : 'Allow handoff to human agent'}
                  </p>
                </div>
                <Switch defaultChecked={settings?.human_handoff} />
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>{isRTL ? 'تسجيل المحادثات' : 'Conversation Logging'}</Label>
                  <p className="text-sm text-muted-foreground">
                    {isRTL ? 'حفظ سجل المحادثات للتحليل' : 'Save conversation logs for analysis'}
                  </p>
                </div>
                <Switch defaultChecked={settings?.conversation_logging} />
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>{isRTL ? 'تحليل المشاعر' : 'Sentiment Analysis'}</Label>
                  <p className="text-sm text-muted-foreground">
                    {isRTL ? 'تحليل مشاعر العملاء تلقائياً' : 'Automatically analyze customer sentiment'}
                  </p>
                </div>
                <Switch defaultChecked={settings?.sentiment_analysis} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default BotSettings;