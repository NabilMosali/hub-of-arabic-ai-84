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
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { motion } from 'framer-motion';
import {
  Search, Globe, Shield, Brain, Zap, Target, BarChart3, Eye,
  CheckCircle, AlertTriangle, XCircle, Info, ArrowRight,
  Sparkles, TrendingUp, FileText, Bot, Star, Award,
  Loader2, ChevronRight, Lightbulb, Rocket, Users,
  Instagram, Facebook, Youtube, Linkedin, Twitter, Hash,
  MessageCircle, Heart, Share2, Calendar, Clock, Activity,
  ThumbsUp, ThumbsDown, Minus, Building2, Phone, Mail
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';

const getScoreColor = (score: number) => {
  if (score >= 80) return 'text-green-500';
  if (score >= 60) return 'text-yellow-500';
  if (score >= 40) return 'text-orange-500';
  return 'text-red-500';
};

const getScoreBg = (score: number) => {
  if (score >= 80) return 'bg-green-500/10 border-green-500/20';
  if (score >= 60) return 'bg-yellow-500/10 border-yellow-500/20';
  if (score >= 40) return 'bg-orange-500/10 border-orange-500/20';
  return 'bg-red-500/10 border-red-500/20';
};

const getScoreLabel = (score: number) => {
  if (score >= 80) return 'ممتاز';
  if (score >= 60) return 'جيد';
  if (score >= 40) return 'متوسط';
  return 'ضعيف';
};

const getSeverityIcon = (severity: string) => {
  switch (severity) {
    case 'critical': return <XCircle className="h-4 w-4 text-red-500" />;
    case 'warning': return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
    default: return <Info className="h-4 w-4 text-blue-500" />;
  }
};

const getPlatformIcon = (platform: string) => {
  switch (platform) {
    case 'instagram': return <Instagram className="h-5 w-5" />;
    case 'facebook': return <Facebook className="h-5 w-5" />;
    case 'youtube': return <Youtube className="h-5 w-5" />;
    case 'linkedin': return <Linkedin className="h-5 w-5" />;
    case 'twitter': return <Twitter className="h-5 w-5" />;
    case 'tiktok': return <Activity className="h-5 w-5" />;
    default: return <Globe className="h-5 w-5" />;
  }
};

const ScoreCircle = ({ score, label, icon: Icon, size = 'md' }: { score: number; label: string; icon: any; size?: 'sm' | 'md' | 'lg' }) => {
  const circumference = 2 * Math.PI * 40;
  const strokeDashoffset = circumference - (score / 100) * circumference;
  const dims = size === 'lg' ? 'w-32 h-32' : size === 'md' ? 'w-24 h-24' : 'w-16 h-16';
  const textSize = size === 'lg' ? 'text-2xl' : size === 'md' ? 'text-lg' : 'text-sm';

  return (
    <div className="flex flex-col items-center gap-2">
      <div className={`relative ${dims}`}>
        <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeWidth="6" className="text-muted/30" />
          <circle cx="50" cy="50" r="40" fill="none" strokeWidth="6" strokeLinecap="round"
            strokeDasharray={circumference} strokeDashoffset={strokeDashoffset}
            className={getScoreColor(score)} style={{ transition: 'stroke-dashoffset 1s ease-out' }} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`font-bold ${textSize} ${getScoreColor(score)}`}>{score}</span>
        </div>
      </div>
      <div className="flex items-center gap-1 text-xs text-muted-foreground">
        <Icon className="h-3 w-3" />
        <span>{label}</span>
      </div>
    </div>
  );
};

const SocialMediaAnalyzer = () => {
  const { isRTL } = useLanguage();
  const [profileUrl, setProfileUrl] = useState('');
  const [platform, setPlatform] = useState('');
  const [industry, setIndustry] = useState('');
  const [country, setCountry] = useState('');
  const [competitors, setCompetitors] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [progress, setProgress] = useState(0);
  const [usageCount, setUsageCount] = useState(0);

  // Lead capture gate
  const [isLeadSubmitted, setIsLeadSubmitted] = useState(() => {
    return localStorage.getItem('social_analyzer_lead_submitted') === 'true';
  });
  const [leadForm, setLeadForm] = useState({ fullName: '', phone: '', email: '', companyName: '' });
  const [isSubmittingLead, setIsSubmittingLead] = useState(false);

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { fullName, phone, email, companyName } = leadForm;
    if (!fullName.trim() || !phone.trim() || !email.trim() || !companyName.trim()) {
      toast({ title: 'خطأ', description: 'يرجى ملء جميع الحقول', variant: 'destructive' });
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast({ title: 'خطأ', description: 'يرجى إدخال بريد إلكتروني صحيح', variant: 'destructive' });
      return;
    }
    setIsSubmittingLead(true);
    try {
      const { error } = await supabase.from('social_analyzer_leads' as any).insert({
        full_name: fullName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        company_name: companyName.trim(),
      });
      if (error) throw error;
      localStorage.setItem('social_analyzer_lead_submitted', 'true');
      setIsLeadSubmitted(true);
      toast({ title: 'تم بنجاح', description: 'يمكنك الآن استخدام أداة التحليل' });
    } catch (err: any) {
      toast({ title: 'خطأ', description: err.message || 'حدث خطأ', variant: 'destructive' });
    } finally {
      setIsSubmittingLead(false);
    }
  };

  useEffect(() => {
    const fetchUsageCount = async () => {
      const { count } = await supabase
        .from('social_analyzer_usage' as any)
        .select('*', { count: 'exact', head: true });
      if (count !== null) setUsageCount(count);
    };
    fetchUsageCount();
  }, [results]);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileUrl.trim() || !platform) {
      toast({ title: 'خطأ', description: 'يرجى إدخال رابط الحساب واختيار المنصة', variant: 'destructive' });
      return;
    }

    setIsAnalyzing(true);
    setResults(null);
    setProgress(0);

    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 90) { clearInterval(progressInterval); return 90; }
        return prev + Math.random() * 12;
      });
    }, 1000);

    try {
      const { data, error } = await supabase.functions.invoke('analyze-social-media', {
        body: { profileUrl: profileUrl.trim(), platform, industry, country, competitors },
      });

      clearInterval(progressInterval);
      setProgress(100);

      if (error || !data?.success) {
        throw new Error(data?.error || error?.message || 'فشل التحليل');
      }

      setResults(data);
      toast({ title: 'تم التحليل بنجاح', description: 'تقرير التحليل جاهز' });
    } catch (err: any) {
      console.error('Analysis error:', err);
      toast({ title: 'خطأ في التحليل', description: err.message, variant: 'destructive' });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const analysis = results?.analysis;

  const platforms = [
    { value: 'instagram', label: 'Instagram', icon: Instagram },
    { value: 'facebook', label: 'Facebook', icon: Facebook },
    { value: 'youtube', label: 'YouTube', icon: Youtube },
    { value: 'linkedin', label: 'LinkedIn', icon: Linkedin },
    { value: 'twitter', label: 'X (Twitter)', icon: Twitter },
    { value: 'tiktok', label: 'TikTok', icon: Activity },
  ];

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      {/* Hero Section */}
      <section className="relative py-16 md:py-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-purple-500/15 to-pink-500/10" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxwYXRoIGQ9Ik0zNiAxOGMtOS45NCAwLTE4IDguMDYtMTggMThhMTggMTggMCAwMDE4IDE4YzkuOTQgMCAxOC04LjA2IDE4LTE4YTE4IDE4IDAgMDAtMTgtMTh6bTAgMzJjLTcuNzMyIDAtMTQtNi4yNjgtMTQtMTRzNi4yNjgtMTQgMTQtMTQgMTQgNi4yNjggMTQgMTQtNi4yNjggMTQtMTQgMTR6IiBmaWxsPSIjZmZmIiBmaWxsLW9wYWNpdHk9Ii4wMyIvPjwvZz48L3N2Zz4=')] opacity-20" />

        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <Badge className="mb-4 px-4 py-2 bg-primary/10 text-primary border-primary/20" variant="outline">
              <Sparkles className="h-4 w-4 ml-2" />
              أداة مجانية بالذكاء الاصطناعي
            </Badge>

            <h1 className="text-3xl md:text-5xl font-bold mb-4 text-foreground">
              <span className="gradient-text">Social Media Intelligence</span>
              <br />
              محلل أداء السوشيال ميديا الذكي
            </h1>

            <p className="text-lg text-muted-foreground mb-6 max-w-3xl mx-auto">
              تحليل شامل لحسابات السوشيال ميديا باستخدام الذكاء الاصطناعي - تحليل الأداء، الجمهور، المحتوى، التفاعل، والمنافسة
            </p>

            {usageCount > 0 && (
              <div className="flex items-center justify-center gap-2 mb-6">
                <Badge variant="outline" className="px-3 py-1">
                  <Users className="h-3 w-3 ml-1" />
                  {usageCount.toLocaleString('ar-SA')} تحليل تم إنجازه
                </Badge>
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 pb-16 -mt-8 relative z-20">
        {/* Lead Capture Gate */}
        {!isLeadSubmitted ? (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <Card className="max-w-2xl mx-auto border-primary/20 shadow-xl">
              <CardHeader className="text-center">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center mx-auto mb-4">
                  <BarChart3 className="h-8 w-8 text-white" />
                </div>
                <CardTitle className="text-2xl">سجّل للحصول على تحليل مجاني</CardTitle>
                <CardDescription className="text-base">
                  أدخل بياناتك للوصول إلى أداة تحليل السوشيال ميديا المتقدمة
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
                  <Button type="submit" className="w-full ai-button-primary" size="lg" disabled={isSubmittingLead}>
                    {isSubmittingLead ? <Loader2 className="h-5 w-5 animate-spin ml-2" /> : <Rocket className="h-5 w-5 ml-2" />}
                    {isSubmittingLead ? 'جاري التسجيل...' : 'ابدأ التحليل المجاني'}
                  </Button>
                </form>

                <div className="grid grid-cols-3 gap-3 mt-6">
                  {[
                    { icon: BarChart3, text: 'تحليل شامل' },
                    { icon: Target, text: 'توصيات ذكية' },
                    { icon: Shield, text: 'بيانات آمنة' },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-2 p-2 rounded-lg bg-muted/50 text-xs text-muted-foreground">
                      <item.icon className="h-3 w-3 text-primary" />
                      <span>{item.text}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ) : (
          <>
            {/* Analysis Form */}
            <Card className="max-w-4xl mx-auto mb-8 border-primary/10 shadow-lg">
              <CardContent className="pt-6">
                <form onSubmit={handleAnalyze} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <Label className="text-base font-semibold mb-2 block">رابط الحساب *</Label>
                      <Input placeholder="https://instagram.com/your_account" value={profileUrl}
                        onChange={(e) => setProfileUrl(e.target.value)} className="text-lg h-12" />
                    </div>
                    <div>
                      <Label className="font-semibold mb-2 block">المنصة *</Label>
                      <Select value={platform} onValueChange={setPlatform}>
                        <SelectTrigger className="h-12"><SelectValue placeholder="اختر المنصة" /></SelectTrigger>
                        <SelectContent>
                          {platforms.map(p => (
                            <SelectItem key={p.value} value={p.value}>
                              <div className="flex items-center gap-2">
                                <p.icon className="h-4 w-4" />
                                {p.label}
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="font-semibold mb-2 block">المجال / الصناعة</Label>
                      <Select value={industry} onValueChange={setIndustry}>
                        <SelectTrigger className="h-12"><SelectValue placeholder="اختر المجال" /></SelectTrigger>
                        <SelectContent>
                          {['تقنية', 'تجارة إلكترونية', 'عقارات', 'مطاعم وأغذية', 'تعليم', 'صحة وطب', 'أزياء وموضة', 'سياحة وسفر', 'خدمات مالية', 'ترفيه', 'رياضة', 'أخرى'].map(ind => (
                            <SelectItem key={ind} value={ind}>{ind}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="font-semibold mb-2 block">الدولة المستهدفة</Label>
                      <Select value={country} onValueChange={setCountry}>
                        <SelectTrigger className="h-12"><SelectValue placeholder="اختر الدولة" /></SelectTrigger>
                        <SelectContent>
                          {['السعودية', 'الإمارات', 'مصر', 'الكويت', 'قطر', 'البحرين', 'عُمان', 'الأردن', 'العراق', 'اليمن', 'المغرب', 'تونس', 'الجزائر', 'عالمي'].map(c => (
                            <SelectItem key={c} value={c}>{c}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="font-semibold mb-2 block">المنافسين (اختياري)</Label>
                      <Input placeholder="روابط حسابات المنافسين (مفصولة بفاصلة)" value={competitors}
                        onChange={(e) => setCompetitors(e.target.value)} />
                    </div>
                  </div>

                  <Button type="submit" className="w-full ai-button-primary h-14 text-lg" disabled={isAnalyzing}>
                    {isAnalyzing ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin ml-2" />
                        جاري تحليل الحساب... ({Math.round(progress)}%)
                      </>
                    ) : (
                      <>
                        <Search className="h-5 w-5 ml-2" />
                        Analyze My Social Media
                      </>
                    )}
                  </Button>

                  {isAnalyzing && <Progress value={progress} className="h-2" />}
                </form>
              </CardContent>
            </Card>

            {/* Results Dashboard */}
            {analysis && (
              <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
                {/* Overall Score */}
                <div className="max-w-6xl mx-auto mb-8">
                  <Card className={`border-2 ${getScoreBg(analysis.scores?.overall || 0)}`}>
                    <CardContent className="pt-8 pb-8">
                      <div className="flex flex-col md:flex-row items-center justify-between gap-8">
                        <div className="text-center md:text-right">
                          <h2 className="text-2xl font-bold mb-2">Social Media Performance Score</h2>
                          <p className="text-muted-foreground mb-4">{analysis.summary}</p>
                          <div className="flex items-center gap-2">
                            {getPlatformIcon(platform)}
                            <Badge variant="outline">{platform}</Badge>
                            <Badge className={`${getScoreBg(analysis.scores?.overall || 0)}`}>
                              {getScoreLabel(analysis.scores?.overall || 0)}
                            </Badge>
                          </div>
                        </div>
                        <ScoreCircle score={analysis.scores?.overall || 0} label="النتيجة الإجمالية" icon={Award} size="lg" />
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Score Cards */}
                <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
                  {[
                    { key: 'profileOptimization', label: 'تحسين الملف', icon: Eye },
                    { key: 'contentQuality', label: 'جودة المحتوى', icon: FileText },
                    { key: 'audienceEngagement', label: 'تفاعل الجمهور', icon: Heart },
                    { key: 'growthPotential', label: 'إمكانية النمو', icon: TrendingUp },
                    { key: 'brandStrength', label: 'قوة العلامة', icon: Shield },
                    { key: 'strategyEffectiveness', label: 'فعالية الاستراتيجية', icon: Target },
                  ].map(item => (
                    <Card key={item.key} className="text-center p-4">
                      <ScoreCircle score={analysis.scores?.[item.key] || 0} label={item.label} icon={item.icon} size="sm" />
                    </Card>
                  ))}
                </div>

                {/* Detailed Analysis Tabs */}
                <div className="max-w-6xl mx-auto">
                  <Tabs defaultValue="profile" className="space-y-6">
                    <TabsList className="grid grid-cols-4 md:grid-cols-8 w-full h-auto p-1 bg-muted/50">
                      {[
                        { value: 'profile', label: 'الملف', icon: Eye },
                        { value: 'audience', label: 'الجمهور', icon: Users },
                        { value: 'engagement', label: 'التفاعل', icon: Heart },
                        { value: 'content', label: 'المحتوى', icon: FileText },
                        { value: 'hashtags', label: 'الوسوم', icon: Hash },
                        { value: 'sentiment', label: 'المشاعر', icon: MessageCircle },
                        { value: 'calendar', label: 'التقويم', icon: Calendar },
                        { value: 'recommendations', label: 'التوصيات', icon: Lightbulb },
                      ].map(tab => (
                        <TabsTrigger key={tab.value} value={tab.value} className="flex items-center gap-1 py-2 text-xs">
                          <tab.icon className="h-3 w-3" />
                          <span className="hidden md:inline">{tab.label}</span>
                        </TabsTrigger>
                      ))}
                    </TabsList>

                    {/* Profile Audit Tab */}
                    <TabsContent value="profile">
                      <Card>
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2"><Eye className="h-5 w-5" /> تدقيق الملف الشخصي</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="p-4 rounded-lg bg-muted/50">
                              <div className="flex justify-between items-center mb-2">
                                <span className="font-semibold">اكتمال الملف</span>
                                <span className={getScoreColor(analysis.profileAudit?.profileCompleteness || 0)}>
                                  {analysis.profileAudit?.profileCompleteness || 0}%
                                </span>
                              </div>
                              <Progress value={analysis.profileAudit?.profileCompleteness || 0} className="h-2" />
                            </div>
                            <div className="p-4 rounded-lg bg-muted/50">
                              <div className="flex justify-between items-center mb-2">
                                <span className="font-semibold">وضوح العلامة التجارية</span>
                                <span className={getScoreColor(analysis.profileAudit?.brandClarity || 0)}>
                                  {analysis.profileAudit?.brandClarity || 0}%
                                </span>
                              </div>
                              <Progress value={analysis.profileAudit?.brandClarity || 0} className="h-2" />
                            </div>
                          </div>

                          {analysis.profileAudit?.bio && (
                            <div className="p-4 rounded-lg border">
                              <h4 className="font-semibold mb-2">تحليل الوصف (Bio)</h4>
                              <p className="text-muted-foreground text-sm mb-2">{analysis.profileAudit.bio.details}</p>
                              {analysis.profileAudit.bio.suggestion && (
                                <div className="p-3 rounded bg-primary/5 border border-primary/10">
                                  <span className="text-xs font-semibold text-primary">اقتراح تحسين:</span>
                                  <p className="text-sm mt-1">{analysis.profileAudit.bio.suggestion}</p>
                                </div>
                              )}
                            </div>
                          )}

                          {analysis.profileAudit?.issues?.length > 0 && (
                            <div className="space-y-2">
                              <h4 className="font-semibold">المشاكل المكتشفة</h4>
                              {analysis.profileAudit.issues.map((issue: any, i: number) => (
                                <div key={i} className="flex items-start gap-3 p-3 rounded-lg border">
                                  {getSeverityIcon(issue.severity)}
                                  <div>
                                    <p className="font-medium text-sm">{issue.title}</p>
                                    <p className="text-xs text-muted-foreground">{issue.fix}</p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    </TabsContent>

                    {/* Audience Tab */}
                    <TabsContent value="audience">
                      <Card>
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2"><Users className="h-5 w-5" /> تحليل الجمهور</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="p-4 rounded-lg bg-muted/50 text-center">
                              <Users className="h-8 w-8 mx-auto mb-2 text-primary" />
                              <p className="text-xl font-bold">{analysis.audienceAnalysis?.estimatedSize || 'N/A'}</p>
                              <p className="text-xs text-muted-foreground">حجم الجمهور المقدّر</p>
                            </div>
                            <div className="p-4 rounded-lg bg-muted/50 text-center">
                              <TrendingUp className="h-8 w-8 mx-auto mb-2 text-primary" />
                              <p className="text-xl font-bold">{analysis.audienceAnalysis?.growthTrend === 'growing' ? 'متنامي ↑' : analysis.audienceAnalysis?.growthTrend === 'stable' ? 'مستقر →' : 'متراجع ↓'}</p>
                              <p className="text-xs text-muted-foreground">اتجاه النمو</p>
                            </div>
                            <div className="p-4 rounded-lg bg-muted/50 text-center">
                              <Star className="h-8 w-8 mx-auto mb-2 text-primary" />
                              <p className="text-xl font-bold">{analysis.audienceAnalysis?.qualityScore || 0}/100</p>
                              <p className="text-xs text-muted-foreground">جودة الجمهور</p>
                            </div>
                          </div>

                          {analysis.audienceAnalysis?.estimatedDemographics && (
                            <>
                              <div className="p-4 rounded-lg border">
                                <h4 className="font-semibold mb-3">الفئات العمرية</h4>
                                {analysis.audienceAnalysis.estimatedDemographics.ageGroups?.map((ag: any, i: number) => (
                                  <div key={i} className="flex items-center gap-3 mb-2">
                                    <span className="text-sm w-16">{ag.range}</span>
                                    <Progress value={ag.percentage} className="h-3 flex-1" />
                                    <span className="text-sm font-medium w-12 text-left">{ag.percentage}%</span>
                                  </div>
                                ))}
                              </div>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="p-4 rounded-lg border">
                                  <h4 className="font-semibold mb-2">أوقات النشاط</h4>
                                  <div className="flex flex-wrap gap-2">
                                    {analysis.audienceAnalysis.estimatedDemographics.peakActivityTimes?.map((t: string, i: number) => (
                                      <Badge key={i} variant="outline"><Clock className="h-3 w-3 ml-1" />{t}</Badge>
                                    ))}
                                  </div>
                                </div>
                                <div className="p-4 rounded-lg border">
                                  <h4 className="font-semibold mb-2">الاهتمامات</h4>
                                  <div className="flex flex-wrap gap-2">
                                    {analysis.audienceAnalysis.estimatedDemographics.interests?.map((int: string, i: number) => (
                                      <Badge key={i} variant="secondary">{int}</Badge>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            </>
                          )}
                          <p className="text-sm text-muted-foreground">{analysis.audienceAnalysis?.details}</p>
                        </CardContent>
                      </Card>
                    </TabsContent>

                    {/* Engagement Tab */}
                    <TabsContent value="engagement">
                      <Card>
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2"><Heart className="h-5 w-5" /> تحليل التفاعل</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {[
                              { label: 'معدل التفاعل', value: analysis.engagementAnalysis?.engagementRate, icon: Activity },
                              { label: 'متوسط الإعجابات', value: analysis.engagementAnalysis?.avgLikes, icon: Heart },
                              { label: 'متوسط التعليقات', value: analysis.engagementAnalysis?.avgComments, icon: MessageCircle },
                              { label: 'متوسط المشاركات', value: analysis.engagementAnalysis?.avgShares, icon: Share2 },
                            ].map((item, i) => (
                              <div key={i} className="p-4 rounded-lg bg-muted/50 text-center">
                                <item.icon className="h-6 w-6 mx-auto mb-2 text-primary" />
                                <p className="text-lg font-bold">{item.value || 'N/A'}</p>
                                <p className="text-xs text-muted-foreground">{item.label}</p>
                              </div>
                            ))}
                          </div>
                          <div className="p-4 rounded-lg border">
                            <h4 className="font-semibold mb-2">أفضل نوع محتوى أداءً</h4>
                            <p className="text-primary font-medium">{analysis.engagementAnalysis?.bestPerformingType || 'N/A'}</p>
                          </div>
                          <p className="text-sm text-muted-foreground">{analysis.engagementAnalysis?.details}</p>
                        </CardContent>
                      </Card>
                    </TabsContent>

                    {/* Content Tab */}
                    <TabsContent value="content">
                      <Card>
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2"><FileText className="h-5 w-5" /> تحليل المحتوى</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          {analysis.contentPerformance?.contentMix && (
                            <div className="space-y-3">
                              <h4 className="font-semibold">توزيع أنواع المحتوى</h4>
                              {analysis.contentPerformance.contentMix.map((cm: any, i: number) => (
                                <div key={i} className="flex items-center gap-3">
                                  <span className="text-sm w-24">{cm.type}</span>
                                  <Progress value={cm.percentage} className="h-3 flex-1" />
                                  <span className="text-sm w-10 text-left">{cm.percentage}%</span>
                                  <Badge variant={cm.performance === 'high' ? 'default' : 'outline'} className="text-xs">
                                    {cm.performance === 'high' ? 'عالي' : cm.performance === 'medium' ? 'متوسط' : 'منخفض'}
                                  </Badge>
                                </div>
                              ))}
                            </div>
                          )}

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="p-4 rounded-lg border">
                              <h4 className="font-semibold mb-2 text-green-600">المواضيع الأفضل أداءً</h4>
                              <div className="flex flex-wrap gap-2">
                                {analysis.contentPerformance?.topPerformingTopics?.map((t: string, i: number) => (
                                  <Badge key={i} className="bg-green-500/10 text-green-600">{t}</Badge>
                                ))}
                              </div>
                            </div>
                            <div className="p-4 rounded-lg border">
                              <h4 className="font-semibold mb-2 text-primary">فرص محتوى جديدة</h4>
                              <div className="flex flex-wrap gap-2">
                                {analysis.contentPerformance?.contentOpportunities?.map((o: string, i: number) => (
                                  <Badge key={i} variant="outline" className="text-primary">{o}</Badge>
                                ))}
                              </div>
                            </div>
                          </div>
                          <p className="text-sm text-muted-foreground">{analysis.contentPerformance?.details}</p>
                        </CardContent>
                      </Card>
                    </TabsContent>

                    {/* Hashtags Tab */}
                    <TabsContent value="hashtags">
                      <Card>
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2"><Hash className="h-5 w-5" /> تحليل الوسوم</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="p-4 rounded-lg border border-green-500/20 bg-green-500/5">
                              <h4 className="font-semibold mb-2 text-green-600">وسوم فعّالة</h4>
                              <div className="flex flex-wrap gap-2">
                                {analysis.hashtagAnalysis?.effectiveHashtags?.map((h: string, i: number) => (
                                  <Badge key={i} className="bg-green-500/10 text-green-600">#{h}</Badge>
                                ))}
                              </div>
                            </div>
                            <div className="p-4 rounded-lg border border-red-500/20 bg-red-500/5">
                              <h4 className="font-semibold mb-2 text-red-500">وسوم مهدرة</h4>
                              <div className="flex flex-wrap gap-2">
                                {analysis.hashtagAnalysis?.wastedHashtags?.map((h: string, i: number) => (
                                  <Badge key={i} variant="outline" className="text-red-500">#{h}</Badge>
                                ))}
                              </div>
                            </div>
                          </div>
                          <div className="p-4 rounded-lg border border-primary/20 bg-primary/5">
                            <h4 className="font-semibold mb-2 text-primary">وسوم مقترحة</h4>
                            <div className="flex flex-wrap gap-2">
                              {analysis.hashtagAnalysis?.suggestedHashtags?.map((h: string, i: number) => (
                                <Badge key={i} variant="outline" className="text-primary border-primary/30">#{h}</Badge>
                              ))}
                            </div>
                          </div>
                          <p className="text-sm text-muted-foreground">{analysis.hashtagAnalysis?.details}</p>
                        </CardContent>
                      </Card>
                    </TabsContent>

                    {/* Sentiment Tab */}
                    <TabsContent value="sentiment">
                      <Card>
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2"><MessageCircle className="h-5 w-5" /> تحليل المشاعر</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div className="grid grid-cols-3 gap-4">
                            <div className="p-4 rounded-lg bg-green-500/10 text-center">
                              <ThumbsUp className="h-8 w-8 mx-auto mb-2 text-green-500" />
                              <p className="text-2xl font-bold text-green-500">{analysis.brandSentiment?.positive || 0}%</p>
                              <p className="text-xs text-muted-foreground">إيجابي</p>
                            </div>
                            <div className="p-4 rounded-lg bg-muted/50 text-center">
                              <Minus className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                              <p className="text-2xl font-bold">{analysis.brandSentiment?.neutral || 0}%</p>
                              <p className="text-xs text-muted-foreground">محايد</p>
                            </div>
                            <div className="p-4 rounded-lg bg-red-500/10 text-center">
                              <ThumbsDown className="h-8 w-8 mx-auto mb-2 text-red-500" />
                              <p className="text-2xl font-bold text-red-500">{analysis.brandSentiment?.negative || 0}%</p>
                              <p className="text-xs text-muted-foreground">سلبي</p>
                            </div>
                          </div>
                          <p className="text-sm text-muted-foreground">{analysis.brandSentiment?.details}</p>
                        </CardContent>
                      </Card>
                    </TabsContent>

                    {/* Content Calendar Tab */}
                    <TabsContent value="calendar">
                      <Card>
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2"><Calendar className="h-5 w-5" /> تقويم المحتوى المقترح</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-3">
                            {analysis.contentCalendar?.weeklyPlan?.map((day: any, i: number) => (
                              <div key={i} className="flex items-center gap-4 p-4 rounded-lg border hover:border-primary/30 transition-colors">
                                <div className="w-20 text-center">
                                  <span className="font-bold text-primary">{day.day}</span>
                                </div>
                                <div className="flex-1">
                                  <p className="font-medium">{day.topic}</p>
                                  <p className="text-xs text-muted-foreground">نوع: {day.contentType}</p>
                                </div>
                                <Badge variant="outline"><Clock className="h-3 w-3 ml-1" />{day.bestTime}</Badge>
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    </TabsContent>

                    {/* Recommendations Tab */}
                    <TabsContent value="recommendations">
                      <div className="space-y-6">
                        {[
                          { key: 'quickWins', title: 'تحسينات سريعة (Quick Wins)', color: 'text-green-600', bg: 'bg-green-500/5' },
                          { key: 'mediumPriority', title: 'تحسينات متوسطة', color: 'text-yellow-600', bg: 'bg-yellow-500/5' },
                          { key: 'strategic', title: 'إجراءات استراتيجية', color: 'text-primary', bg: 'bg-primary/5' },
                        ].map(section => (
                          <Card key={section.key} className={section.bg}>
                            <CardHeader>
                              <CardTitle className={`flex items-center gap-2 ${section.color}`}>
                                <Lightbulb className="h-5 w-5" />
                                {section.title}
                              </CardTitle>
                            </CardHeader>
                            <CardContent>
                              <div className="space-y-3">
                                {analysis.recommendations?.[section.key]?.map((rec: any, i: number) => (
                                  <div key={i} className="p-4 rounded-lg border bg-background">
                                    <div className="flex items-start justify-between mb-2">
                                      <h4 className="font-semibold">{rec.title}</h4>
                                      <div className="flex gap-2">
                                        <Badge variant="outline" className="text-xs">
                                          تأثير: {rec.impact === 'high' ? 'عالي' : rec.impact === 'medium' ? 'متوسط' : 'منخفض'}
                                        </Badge>
                                        <Badge variant="outline" className="text-xs">
                                          جهد: {rec.effort === 'easy' ? 'سهل' : rec.effort === 'medium' ? 'متوسط' : 'صعب'}
                                        </Badge>
                                      </div>
                                    </div>
                                    <p className="text-sm text-muted-foreground">{rec.description}</p>
                                  </div>
                                ))}
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </TabsContent>
                  </Tabs>

                  {/* Social Authority Score */}
                  {analysis.socialAuthorityScore !== undefined && (
                    <Card className="mt-8 border-primary/20">
                      <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="text-xl font-bold">Social Media Authority Score</h3>
                            <p className="text-muted-foreground text-sm">مؤشر شامل لقوة تواجدك على السوشيال ميديا</p>
                          </div>
                          <div className={`text-5xl font-bold ${getScoreColor(analysis.socialAuthorityScore)}`}>
                            {analysis.socialAuthorityScore}/100
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </motion.div>
            )}
          </>
        )}

        {/* Features Section */}
        {!analysis && isLeadSubmitted && (
          <div className="max-w-6xl mx-auto mt-16">
            <h2 className="text-2xl font-bold text-center mb-8">ماذا يتضمن التحليل؟</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { icon: Eye, title: 'تدقيق الملف الشخصي', desc: 'تحليل شامل للبايو والصورة واكتمال الملف' },
                { icon: Users, title: 'تحليل الجمهور', desc: 'الفئات العمرية والاهتمامات وأوقات النشاط' },
                { icon: Heart, title: 'تحليل التفاعل', desc: 'معدلات التفاعل والإعجابات والتعليقات' },
                { icon: FileText, title: 'أداء المحتوى', desc: 'أفضل أنواع المحتوى والمواضيع' },
                { icon: Hash, title: 'تحليل الوسوم', desc: 'الوسوم الفعّالة والمهدرة والمقترحة' },
                { icon: MessageCircle, title: 'تحليل المشاعر', desc: 'ردود الجمهور الإيجابية والسلبية' },
                { icon: Calendar, title: 'تقويم المحتوى', desc: 'خطة نشر أسبوعية مخصصة' },
                { icon: Target, title: 'تحليل المنافسين', desc: 'مقارنة الأداء مع المنافسين' },
              ].map((f, i) => (
                <Card key={i} className="p-6 hover:border-primary/30 transition-colors group">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <f.icon className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="font-semibold mb-2">{f.title}</h3>
                  <p className="text-sm text-muted-foreground">{f.desc}</p>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SocialMediaAnalyzer;
