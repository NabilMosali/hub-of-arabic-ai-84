import React, { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { motion } from 'framer-motion';
import {
  Target, BarChart3, DollarSign, Users, TrendingUp, Zap,
  Loader2, Rocket, Shield, Sparkles, ArrowRight, CheckCircle,
  Globe, Play, Image, LayoutGrid, Search, Megaphone,
  PieChart, LineChart, Activity, Building2, Phone, Mail,
  Instagram, Facebook, Youtube, Linkedin, Twitter, Monitor,
  MousePointerClick, Eye, ShoppingCart, Download as DownloadIcon,
  Lightbulb, Award, Clock, Calendar, Hash, Share2
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';

const ScoreCircle = ({ score, label, icon: Icon, size = 'md' }: { score: number; label: string; icon: any; size?: 'sm' | 'md' | 'lg' }) => {
  const circumference = 2 * Math.PI * 40;
  const strokeDashoffset = circumference - (score / 100) * circumference;
  const getColor = (s: number) => s >= 80 ? 'text-green-500' : s >= 60 ? 'text-yellow-500' : s >= 40 ? 'text-orange-500' : 'text-red-500';
  const dims = size === 'lg' ? 'w-28 h-28' : size === 'md' ? 'w-20 h-20' : 'w-16 h-16';
  const textSize = size === 'lg' ? 'text-xl' : size === 'md' ? 'text-base' : 'text-sm';

  return (
    <div className="flex flex-col items-center gap-2">
      <div className={`relative ${dims}`}>
        <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeWidth="6" className="text-muted/30" />
          <circle cx="50" cy="50" r="40" fill="none" strokeWidth="6" strokeLinecap="round"
            strokeDasharray={circumference} strokeDashoffset={strokeDashoffset}
            className={getColor(score)} style={{ transition: 'stroke-dashoffset 1s ease-out' }} />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={`font-bold ${textSize} ${getColor(score)}`}>{score}</span>
        </div>
      </div>
      <div className="flex items-center gap-1 text-xs text-muted-foreground">
        <Icon className="h-3 w-3" />
        <span>{label}</span>
      </div>
    </div>
  );
};

const MediaBuyer = () => {
  const { isRTL } = useLanguage();
  
  // Lead gate
  const [isLeadSubmitted, setIsLeadSubmitted] = useState(() => localStorage.getItem('media_buyer_lead_submitted') === 'true');
  const [leadForm, setLeadForm] = useState({ fullName: '', phone: '', email: '', companyName: '' });
  const [isSubmittingLead, setIsSubmittingLead] = useState(false);

  // Campaign form
  const [campaignForm, setCampaignForm] = useState({
    businessName: '',
    industry: '',
    targetCountry: '',
    targetAudience: '',
    ageGroup: '',
    gender: '',
    interests: '',
    objective: '',
    platform: '',
    dailyBudget: '',
    monthlyBudget: '',
    duration: '',
    adFormat: '',
    landingPage: '',
  });
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [progress, setProgress] = useState(0);

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { fullName, phone, email, companyName } = leadForm;
    if (!fullName.trim() || !phone.trim() || !email.trim() || !companyName.trim()) {
      toast({ title: 'خطأ', description: 'يرجى ملء جميع الحقول', variant: 'destructive' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast({ title: 'خطأ', description: 'يرجى إدخال بريد إلكتروني صحيح', variant: 'destructive' });
      return;
    }
    setIsSubmittingLead(true);
    try {
      const { error } = await supabase.from('media_buyer_leads' as any).insert({
        full_name: fullName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        company_name: companyName.trim(),
      });
      if (error) throw error;
      localStorage.setItem('media_buyer_lead_submitted', 'true');
      setIsLeadSubmitted(true);
      toast({ title: 'تم بنجاح', description: 'يمكنك الآن استخدام أداة تخطيط الحملات' });
    } catch (err: any) {
      toast({ title: 'خطأ', description: err.message || 'حدث خطأ', variant: 'destructive' });
    } finally {
      setIsSubmittingLead(false);
    }
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!campaignForm.businessName || !campaignForm.platform || !campaignForm.objective) {
      toast({ title: 'خطأ', description: 'يرجى ملء الحقول المطلوبة (اسم النشاط، المنصة، الهدف)', variant: 'destructive' });
      return;
    }

    setIsAnalyzing(true);
    setResults(null);
    setProgress(0);

    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 90) { clearInterval(progressInterval); return 90; }
        return prev + Math.random() * 10;
      });
    }, 800);

    try {
      const { data, error } = await supabase.functions.invoke('analyze-campaign', {
        body: campaignForm,
      });

      clearInterval(progressInterval);
      setProgress(100);

      if (error || !data?.success) {
        throw new Error(data?.error || error?.message || 'فشل التحليل');
      }

      setResults(data);
      toast({ title: 'تم التحليل بنجاح', description: 'خطة حملتك الإعلانية جاهزة' });
    } catch (err: any) {
      console.error('Campaign analysis error:', err);
      toast({ title: 'خطأ في التحليل', description: err.message, variant: 'destructive' });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const analysis = results?.analysis;

  const objectives = [
    { value: 'lead_generation', label: 'جمع العملاء المحتملين' },
    { value: 'traffic', label: 'زيادة زيارات الموقع' },
    { value: 'brand_awareness', label: 'زيادة الوعي بالعلامة التجارية' },
    { value: 'conversions', label: 'المبيعات والتحويلات' },
    { value: 'app_installs', label: 'تثبيت التطبيقات' },
    { value: 'engagement', label: 'زيادة التفاعل' },
  ];

  const platforms = [
    { value: 'facebook', label: 'Facebook Ads', icon: Facebook },
    { value: 'instagram', label: 'Instagram Ads', icon: Instagram },
    { value: 'google', label: 'Google Ads', icon: Search },
    { value: 'tiktok', label: 'TikTok Ads', icon: Activity },
    { value: 'linkedin', label: 'LinkedIn Ads', icon: Linkedin },
    { value: 'youtube', label: 'YouTube Ads', icon: Youtube },
    { value: 'twitter', label: 'X (Twitter) Ads', icon: Twitter },
    { value: 'multi', label: 'حملة متعددة المنصات', icon: Globe },
  ];

  const adFormats = [
    { value: 'image', label: 'صورة ثابتة' },
    { value: 'video', label: 'فيديو' },
    { value: 'carousel', label: 'كاروسيل' },
    { value: 'story', label: 'ستوري' },
    { value: 'reel', label: 'ريل' },
    { value: 'display', label: 'Display Ads' },
    { value: 'search', label: 'Search Ads' },
  ];

  const industries = [
    'تجارة إلكترونية', 'عقارات', 'مطاعم وأغذية', 'تعليم وتدريب', 'صحة وطب',
    'أزياء وموضة', 'سياحة وسفر', 'تقنية وبرمجيات', 'خدمات مالية', 'ترفيه',
    'رياضة ولياقة', 'سيارات', 'خدمات مهنية', 'جمال وعناية', 'أخرى',
  ];

  const countries = [
    'السعودية', 'الإمارات', 'مصر', 'الكويت', 'قطر', 'البحرين', 'عُمان',
    'الأردن', 'العراق', 'اليمن', 'المغرب', 'تونس', 'الجزائر', 'عالمي',
  ];

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      {/* Hero */}
      <section className="relative py-16 md:py-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-orange-500/15 via-primary/10 to-yellow-500/10" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxwYXRoIGQ9Ik0zNiAxOGMtOS45NCAwLTE4IDguMDYtMTggMThhMTggMTggMCAwMDE4IDE4YzkuOTQgMCAxOC04LjA2IDE4LTE4YTE4IDE4IDAgMDAtMTgtMTh6bTAgMzJjLTcuNzMyIDAtMTQtNi4yNjgtMTQtMTRzNi4yNjgtMTQgMTQtMTQgMTQgNi4yNjggMTQgMTQtNi4yNjggMTQtMTQgMTR6IiBmaWxsPSIjZmZmIiBmaWxsLW9wYWNpdHk9Ii4wMyIvPjwvZz48L3N2Zz4=')] opacity-20" />
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <Badge className="mb-4 px-4 py-2 bg-orange-500/10 text-orange-600 border-orange-500/20" variant="outline">
              <Megaphone className="h-4 w-4 ml-2" />
              أداة تخطيط إعلانية بالذكاء الاصطناعي
            </Badge>

            <h1 className="text-3xl md:text-5xl font-bold mb-4 text-foreground">
              <span className="bg-gradient-to-r from-orange-500 via-primary to-yellow-500 bg-clip-text text-transparent">AI Media Buyer</span>
              <br />
              مخطط الحملات الإعلانية الذكي
            </h1>

            <p className="text-lg text-muted-foreground mb-6 max-w-3xl mx-auto">
              خطط لحملاتك الإعلانية باحترافية عالية - تحليل الجمهور، توزيع الميزانية، محاكاة الأداء، واستراتيجيات إبداعية مدعومة بالذكاء الاصطناعي
            </p>

            <div className="flex flex-wrap justify-center gap-3 mb-6">
              {[
                { icon: Target, text: 'تحليل الجمهور' },
                { icon: DollarSign, text: 'توزيع الميزانية' },
                { icon: BarChart3, text: 'محاكاة الأداء' },
                { icon: Lightbulb, text: 'استراتيجيات إبداعية' },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-1.5 text-sm text-muted-foreground bg-muted/50 rounded-full px-3 py-1.5">
                  <item.icon className="h-3.5 w-3.5 text-orange-500" />
                  <span>{item.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 pb-16 -mt-8 relative z-20">
        {/* Lead Capture Gate */}
        {!isLeadSubmitted ? (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <Card className="max-w-2xl mx-auto border-orange-500/20 shadow-xl">
              <CardHeader className="text-center">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-500 to-yellow-500 flex items-center justify-center mx-auto mb-4">
                  <Megaphone className="h-8 w-8 text-white" />
                </div>
                <CardTitle className="text-2xl">سجّل للحصول على خطة إعلانية مجانية</CardTitle>
                <CardDescription className="text-base">
                  أدخل بياناتك للوصول إلى أداة تخطيط الحملات الإعلانية بالذكاء الاصطناعي
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleLeadSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label>الاسم الكامل *</Label>
                      <Input placeholder="أدخل اسمك الكامل" value={leadForm.fullName}
                        onChange={(e) => setLeadForm(prev => ({ ...prev, fullName: e.target.value }))} />
                    </div>
                    <div>
                      <Label>رقم الهاتف *</Label>
                      <Input placeholder="+966 5XX XXX XXX" value={leadForm.phone}
                        onChange={(e) => setLeadForm(prev => ({ ...prev, phone: e.target.value }))} />
                    </div>
                    <div>
                      <Label>البريد الإلكتروني *</Label>
                      <Input type="email" placeholder="email@company.com" value={leadForm.email}
                        onChange={(e) => setLeadForm(prev => ({ ...prev, email: e.target.value }))} />
                    </div>
                    <div>
                      <Label>اسم الشركة *</Label>
                      <Input placeholder="اسم شركتك أو مؤسستك" value={leadForm.companyName}
                        onChange={(e) => setLeadForm(prev => ({ ...prev, companyName: e.target.value }))} />
                    </div>
                  </div>
                  <Button type="submit" className="w-full bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 text-white" size="lg" disabled={isSubmittingLead}>
                    {isSubmittingLead ? <Loader2 className="h-5 w-5 animate-spin ml-2" /> : <Rocket className="h-5 w-5 ml-2" />}
                    {isSubmittingLead ? 'جاري التسجيل...' : 'Plan My Ad Campaign'}
                  </Button>
                </form>
                <div className="grid grid-cols-3 gap-3 mt-6">
                  {[
                    { icon: Target, text: 'تحليل دقيق' },
                    { icon: DollarSign, text: 'تحسين الميزانية' },
                    { icon: Shield, text: 'بيانات آمنة' },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-2 p-2 rounded-lg bg-muted/50 text-xs text-muted-foreground">
                      <item.icon className="h-3 w-3 text-orange-500" />
                      <span>{item.text}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ) : (
          <>
            {/* Campaign Planner Form */}
            <Card className="max-w-5xl mx-auto mb-8 border-orange-500/10 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Megaphone className="h-6 w-6 text-orange-500" />
                  مخطط الحملة الإعلانية
                </CardTitle>
                <CardDescription>أدخل تفاصيل حملتك وسيقوم الذكاء الاصطناعي بتحليلها وإنشاء خطة احترافية</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleAnalyze} className="space-y-6">
                  {/* Business Info */}
                  <div className="space-y-2">
                    <h3 className="font-semibold text-sm text-orange-500 flex items-center gap-2">
                      <Building2 className="h-4 w-4" /> معلومات النشاط التجاري
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <Label>اسم النشاط التجاري *</Label>
                        <Input placeholder="مثال: متجر نون" value={campaignForm.businessName}
                          onChange={(e) => setCampaignForm(p => ({ ...p, businessName: e.target.value }))} />
                      </div>
                      <div>
                        <Label>المجال / الصناعة</Label>
                        <Select value={campaignForm.industry} onValueChange={(v) => setCampaignForm(p => ({ ...p, industry: v }))}>
                          <SelectTrigger><SelectValue placeholder="اختر المجال" /></SelectTrigger>
                          <SelectContent>{industries.map(i => <SelectItem key={i} value={i}>{i}</SelectItem>)}</SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>الدولة المستهدفة</Label>
                        <Select value={campaignForm.targetCountry} onValueChange={(v) => setCampaignForm(p => ({ ...p, targetCountry: v }))}>
                          <SelectTrigger><SelectValue placeholder="اختر الدولة" /></SelectTrigger>
                          <SelectContent>{countries.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>

                  {/* Audience */}
                  <div className="space-y-2">
                    <h3 className="font-semibold text-sm text-orange-500 flex items-center gap-2">
                      <Users className="h-4 w-4" /> الجمهور المستهدف
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <Label>وصف الجمهور</Label>
                        <Input placeholder="مثال: رواد أعمال، شباب مهتمون بالتقنية" value={campaignForm.targetAudience}
                          onChange={(e) => setCampaignForm(p => ({ ...p, targetAudience: e.target.value }))} />
                      </div>
                      <div>
                        <Label>الفئة العمرية</Label>
                        <Select value={campaignForm.ageGroup} onValueChange={(v) => setCampaignForm(p => ({ ...p, ageGroup: v }))}>
                          <SelectTrigger><SelectValue placeholder="اختر الفئة" /></SelectTrigger>
                          <SelectContent>
                            {['18-24', '25-34', '35-44', '45-54', '55-64', '65+', 'الكل'].map(a => <SelectItem key={a} value={a}>{a}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>الجنس</Label>
                        <Select value={campaignForm.gender} onValueChange={(v) => setCampaignForm(p => ({ ...p, gender: v }))}>
                          <SelectTrigger><SelectValue placeholder="اختر" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">الكل</SelectItem>
                            <SelectItem value="male">ذكور</SelectItem>
                            <SelectItem value="female">إناث</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div>
                      <Label>الاهتمامات</Label>
                      <Input placeholder="مثال: تسوق إلكتروني، تقنية، سفر (مفصولة بفاصلة)" value={campaignForm.interests}
                        onChange={(e) => setCampaignForm(p => ({ ...p, interests: e.target.value }))} />
                    </div>
                  </div>

                  {/* Campaign Details */}
                  <div className="space-y-2">
                    <h3 className="font-semibold text-sm text-orange-500 flex items-center gap-2">
                      <Target className="h-4 w-4" /> تفاصيل الحملة
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <Label>هدف الحملة *</Label>
                        <Select value={campaignForm.objective} onValueChange={(v) => setCampaignForm(p => ({ ...p, objective: v }))}>
                          <SelectTrigger><SelectValue placeholder="اختر الهدف" /></SelectTrigger>
                          <SelectContent>{objectives.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>المنصة الإعلانية *</Label>
                        <Select value={campaignForm.platform} onValueChange={(v) => setCampaignForm(p => ({ ...p, platform: v }))}>
                          <SelectTrigger><SelectValue placeholder="اختر المنصة" /></SelectTrigger>
                          <SelectContent>{platforms.map(p => (
                            <SelectItem key={p.value} value={p.value}>
                              <div className="flex items-center gap-2"><p.icon className="h-4 w-4" />{p.label}</div>
                            </SelectItem>
                          ))}</SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>صيغة الإعلان</Label>
                        <Select value={campaignForm.adFormat} onValueChange={(v) => setCampaignForm(p => ({ ...p, adFormat: v }))}>
                          <SelectTrigger><SelectValue placeholder="اختر الصيغة" /></SelectTrigger>
                          <SelectContent>{adFormats.map(f => <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>)}</SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>

                  {/* Budget */}
                  <div className="space-y-2">
                    <h3 className="font-semibold text-sm text-orange-500 flex items-center gap-2">
                      <DollarSign className="h-4 w-4" /> الميزانية والمدة
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <Label>الميزانية اليومية (USD)</Label>
                        <Input type="number" placeholder="مثال: 50" value={campaignForm.dailyBudget}
                          onChange={(e) => setCampaignForm(p => ({ ...p, dailyBudget: e.target.value }))} />
                      </div>
                      <div>
                        <Label>الميزانية الشهرية (USD)</Label>
                        <Input type="number" placeholder="مثال: 1500" value={campaignForm.monthlyBudget}
                          onChange={(e) => setCampaignForm(p => ({ ...p, monthlyBudget: e.target.value }))} />
                      </div>
                      <div>
                        <Label>مدة الحملة (أيام)</Label>
                        <Input type="number" placeholder="مثال: 30" value={campaignForm.duration}
                          onChange={(e) => setCampaignForm(p => ({ ...p, duration: e.target.value }))} />
                      </div>
                    </div>
                    <div>
                      <Label>رابط صفحة الهبوط (اختياري)</Label>
                      <Input placeholder="https://yourwebsite.com/landing" value={campaignForm.landingPage}
                        onChange={(e) => setCampaignForm(p => ({ ...p, landingPage: e.target.value }))} />
                    </div>
                  </div>

                  {isAnalyzing && (
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">جاري تحليل وتخطيط الحملة...</span>
                        <span className="font-medium">{Math.round(progress)}%</span>
                      </div>
                      <Progress value={progress} className="h-2" />
                      <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                        {['تحليل الجمهور', 'تحسين الميزانية', 'محاكاة الأداء', 'إنشاء الاستراتيجية'].map((step, i) => (
                          <span key={i} className={`px-2 py-1 rounded-full ${progress > (i + 1) * 22 ? 'bg-green-500/10 text-green-600' : 'bg-muted'}`}>
                            {progress > (i + 1) * 22 ? '✓' : '⏳'} {step}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <Button type="submit" className="w-full bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 text-white h-14 text-lg" disabled={isAnalyzing}>
                    {isAnalyzing ? (
                      <><Loader2 className="h-5 w-5 animate-spin ml-2" /> جاري تخطيط الحملة... ({Math.round(progress)}%)</>
                    ) : (
                      <><Megaphone className="h-5 w-5 ml-2" /> Plan My Ad Campaign</>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Results */}
            {analysis && (
              <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
                className="max-w-6xl mx-auto space-y-8">
                
                {/* Overview Scores */}
                <Card className="border-orange-500/20">
                  <CardHeader className="text-center">
                    <CardTitle className="text-2xl flex items-center justify-center gap-2">
                      <Award className="h-6 w-6 text-orange-500" />
                      نتائج تخطيط الحملة
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                      <ScoreCircle score={analysis.overallScore || 75} label="التقييم العام" icon={Award} size="lg" />
                      <ScoreCircle score={analysis.audienceScore || 70} label="ملاءمة الجمهور" icon={Users} size="lg" />
                      <ScoreCircle score={analysis.budgetScore || 65} label="كفاءة الميزانية" icon={DollarSign} size="lg" />
                      <ScoreCircle score={analysis.strategyScore || 72} label="قوة الاستراتيجية" icon={Target} size="lg" />
                    </div>
                  </CardContent>
                </Card>

                <Tabs defaultValue="performance" className="w-full">
                  <TabsList className="grid w-full grid-cols-2 md:grid-cols-5 h-auto">
                    <TabsTrigger value="performance" className="text-xs py-2">📊 الأداء المتوقع</TabsTrigger>
                    <TabsTrigger value="budget" className="text-xs py-2">💰 توزيع الميزانية</TabsTrigger>
                    <TabsTrigger value="strategy" className="text-xs py-2">🎯 الاستراتيجية</TabsTrigger>
                    <TabsTrigger value="creative" className="text-xs py-2">💡 الإبداع</TabsTrigger>
                    <TabsTrigger value="optimization" className="text-xs py-2">⚡ التحسينات</TabsTrigger>
                  </TabsList>

                  {/* Performance Tab */}
                  <TabsContent value="performance">
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <BarChart3 className="h-5 w-5 text-orange-500" /> محاكاة الأداء المتوقع
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          {(analysis.performanceMetrics || []).map((metric: any, i: number) => (
                            <Card key={i} className="p-4 text-center bg-muted/30">
                              <div className="text-2xl font-bold text-orange-500 mb-1">{metric.value}</div>
                              <div className="text-xs text-muted-foreground">{metric.label}</div>
                            </Card>
                          ))}
                        </div>
                        {analysis.performanceNotes && (
                          <div className="mt-4 p-4 bg-muted/30 rounded-lg">
                            <p className="text-sm text-muted-foreground whitespace-pre-line">{analysis.performanceNotes}</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </TabsContent>

                  {/* Budget Tab */}
                  <TabsContent value="budget">
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <PieChart className="h-5 w-5 text-orange-500" /> توزيع الميزانية الأمثل
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {(analysis.budgetAllocation || []).map((item: any, i: number) => (
                            <div key={i}>
                              <div className="flex justify-between text-sm mb-1">
                                <span className="font-medium">{item.channel}</span>
                                <span className="text-orange-500 font-bold">{item.percentage}%</span>
                              </div>
                              <Progress value={item.percentage} className="h-3" />
                              {item.reason && <p className="text-xs text-muted-foreground mt-1">{item.reason}</p>}
                            </div>
                          ))}
                        </div>
                        {analysis.budgetNotes && (
                          <div className="mt-4 p-4 bg-muted/30 rounded-lg">
                            <p className="text-sm text-muted-foreground whitespace-pre-line">{analysis.budgetNotes}</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </TabsContent>

                  {/* Strategy Tab */}
                  <TabsContent value="strategy">
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Target className="h-5 w-5 text-orange-500" /> الاستراتيجية الإعلانية
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-6">
                        {analysis.strategy && (
                          <div className="space-y-4">
                            {analysis.strategy.campaignStructure && (
                              <div>
                                <h4 className="font-semibold mb-2 flex items-center gap-2"><LayoutGrid className="h-4 w-4 text-orange-500" /> هيكل الحملة</h4>
                                <div className="p-4 bg-muted/30 rounded-lg text-sm whitespace-pre-line">{analysis.strategy.campaignStructure}</div>
                              </div>
                            )}
                            {analysis.strategy.testingPlan && (
                              <div>
                                <h4 className="font-semibold mb-2 flex items-center gap-2"><Activity className="h-4 w-4 text-orange-500" /> خطة A/B Testing</h4>
                                <div className="p-4 bg-muted/30 rounded-lg text-sm whitespace-pre-line">{analysis.strategy.testingPlan}</div>
                              </div>
                            )}
                            {analysis.strategy.targetingStrategy && (
                              <div>
                                <h4 className="font-semibold mb-2 flex items-center gap-2"><Users className="h-4 w-4 text-orange-500" /> استراتيجية الاستهداف</h4>
                                <div className="p-4 bg-muted/30 rounded-lg text-sm whitespace-pre-line">{analysis.strategy.targetingStrategy}</div>
                              </div>
                            )}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </TabsContent>

                  {/* Creative Tab */}
                  <TabsContent value="creative">
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Lightbulb className="h-5 w-5 text-orange-500" /> التوصيات الإبداعية
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-6">
                        {analysis.creative && (
                          <>
                            {analysis.creative.adCopyIdeas && (
                              <div>
                                <h4 className="font-semibold mb-3">📝 أفكار نص إعلاني</h4>
                                <div className="grid gap-3">
                                  {analysis.creative.adCopyIdeas.map((idea: string, i: number) => (
                                    <div key={i} className="p-3 bg-muted/30 rounded-lg border border-border/50">
                                      <p className="text-sm">{idea}</p>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                            {analysis.creative.headlines && (
                              <div>
                                <h4 className="font-semibold mb-3">🎯 عناوين مقترحة</h4>
                                <div className="flex flex-wrap gap-2">
                                  {analysis.creative.headlines.map((h: string, i: number) => (
                                    <Badge key={i} variant="outline" className="py-1.5 px-3">{h}</Badge>
                                  ))}
                                </div>
                              </div>
                            )}
                            {analysis.creative.ctaRecommendations && (
                              <div>
                                <h4 className="font-semibold mb-3">🔘 أزرار CTA مقترحة</h4>
                                <div className="flex flex-wrap gap-2">
                                  {analysis.creative.ctaRecommendations.map((cta: string, i: number) => (
                                    <Button key={i} variant="outline" size="sm" className="text-orange-500 border-orange-500/30">{cta}</Button>
                                  ))}
                                </div>
                              </div>
                            )}
                            {analysis.creative.visualConcepts && (
                              <div>
                                <h4 className="font-semibold mb-3">🎨 مفاهيم بصرية</h4>
                                <div className="p-4 bg-muted/30 rounded-lg text-sm whitespace-pre-line">{analysis.creative.visualConcepts}</div>
                              </div>
                            )}
                          </>
                        )}
                      </CardContent>
                    </Card>
                  </TabsContent>

                  {/* Optimization Tab */}
                  <TabsContent value="optimization">
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Zap className="h-5 w-5 text-orange-500" /> توصيات التحسين
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {(analysis.optimizationTips || []).map((tip: any, i: number) => (
                            <div key={i} className="flex gap-3 p-4 bg-muted/30 rounded-lg border border-border/50">
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                                tip.priority === 'high' ? 'bg-red-500/10 text-red-500' :
                                tip.priority === 'medium' ? 'bg-yellow-500/10 text-yellow-500' :
                                'bg-green-500/10 text-green-500'
                              }`}>
                                {i + 1}
                              </div>
                              <div>
                                <h4 className="font-semibold text-sm">{tip.title}</h4>
                                <p className="text-xs text-muted-foreground mt-1">{tip.description}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>
                </Tabs>

                {/* CTA */}
                <Card className="bg-gradient-to-r from-orange-500/10 via-primary/10 to-yellow-500/10 border-2 border-orange-500/20">
                  <CardContent className="p-8 text-center">
                    <h3 className="text-2xl font-bold mb-3">هل تحتاج تنفيذ حملتك الإعلانية؟</h3>
                    <p className="text-muted-foreground mb-6">فريقنا المتخصص جاهز لإدارة حملاتك وتحقيق أفضل النتائج</p>
                    <div className="flex flex-wrap justify-center gap-4">
                      <a href="https://wa.me/967770336665?text=أريد%20خدمة%20إدارة%20الحملات%20الإعلانية" target="_blank" rel="noopener noreferrer">
                        <Button size="lg" className="bg-green-500 hover:bg-green-600 text-white gap-2">
                          <Phone className="h-5 w-5" /> تواصل عبر WhatsApp
                        </Button>
                      </a>
                      <a href="mailto:info@aihubnm.com?subject=طلب خدمة Media Buying">
                        <Button size="lg" variant="outline" className="gap-2">
                          <Mail className="h-5 w-5" /> أرسل بريد إلكتروني
                        </Button>
                      </a>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default MediaBuyer;
