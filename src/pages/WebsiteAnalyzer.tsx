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
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Globe, Shield, Brain, Zap, Target, BarChart3, Eye,
  CheckCircle, AlertTriangle, XCircle, Info, ArrowRight,
  Sparkles, TrendingUp, FileText, Bot, Lock, Star, Award,
  Loader2, ExternalLink, ChevronRight, Lightbulb, Rocket, Users
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';

// Score color helper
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

// Circular score component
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
          <circle
            cx="50" cy="50" r="40" fill="none"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className={getScoreColor(score)}
            style={{ transition: 'stroke-dashoffset 1s ease-out' }}
          />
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

const WebsiteAnalyzer = () => {
  const { isRTL } = useLanguage();
  const [url, setUrl] = useState('');
  const [targetCountry, setTargetCountry] = useState('');
  const [targetLanguage, setTargetLanguage] = useState('');
  const [keywords, setKeywords] = useState('');
  const [businessType, setBusinessType] = useState('');
  const [targetAudience, setTargetAudience] = useState('');
  const [goal, setGoal] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [progress, setProgress] = useState(0);
  const [usageCount, setUsageCount] = useState(0);

  // Lead capture gate
  const [isLeadSubmitted, setIsLeadSubmitted] = useState(() => {
    return localStorage.getItem('analyzer_lead_submitted') === 'true';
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
      const { error } = await supabase.from('analyzer_leads' as any).insert({
        full_name: fullName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        company_name: companyName.trim(),
      });
      if (error) throw error;
      localStorage.setItem('analyzer_lead_submitted', 'true');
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
        .from('website_analyzer_usage' as any)
        .select('*', { count: 'exact', head: true });
      if (count !== null) setUsageCount(count);
    };
    fetchUsageCount();
  }, [results]);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) {
      toast({ title: 'خطأ', description: 'يرجى إدخال رابط الموقع', variant: 'destructive' });
      return;
    }

    setIsAnalyzing(true);
    setResults(null);
    setProgress(0);

    // Simulate progress
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 90) { clearInterval(progressInterval); return 90; }
        return prev + Math.random() * 15;
      });
    }, 800);

    try {
      const { data, error } = await supabase.functions.invoke('analyze-website', {
        body: { url: url.trim(), targetCountry, targetLanguage, keywords, businessType, targetAudience, goal },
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

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      {/* Hero Section */}
      <section className="relative py-16 md:py-24 overflow-hidden">
        <div className="absolute inset-0 bg-[var(--gradient-hero)] opacity-95" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxwYXRoIGQ9Ik0zNiAxOGMtOS45NCAwLTE4IDguMDYtMTggMThhMTggMTggMCAwMDE4IDE4YzkuOTQgMCAxOC04LjA2IDE4LTE4YTE4IDE4IDAgMDAtMTgtMTh6bTAgMzJjLTcuNzMyIDAtMTQtNi4yNjgtMTQtMTRzNi4yNjgtMTQgMTQtMTQgMTQgNi4yNjggMTQgMTQtNi4yNjggMTQtMTQgMTR6IiBmaWxsPSIjZmZmIiBmaWxsLW9wYWNpdHk9Ii4wMyIvPjwvZz48L3N2Zz4=')] opacity-20" />

        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-4xl mx-auto"
          >
            <Badge className="mb-4 bg-white/10 text-white border-white/20 text-sm px-4 py-1">
              <Sparkles className="h-3 w-3 ml-1" />
              SEO • AEO • GEO • E-E-A-T
            </Badge>

            <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold text-white mb-4 leading-tight">
              أداة تحليل ظهور موقعك
              <br />
              <span className="bg-gradient-to-l from-yellow-300 to-orange-400 bg-clip-text text-transparent">
                في أنظمة الذكاء الاصطناعي
              </span>
            </h1>

            <p className="text-lg md:text-xl text-white/80 mb-8 max-w-2xl mx-auto leading-relaxed">
              حلل موقعك بشكل شامل واكتشف فرص تحسين ظهورك في محركات البحث التقليدية ومحركات الإجابات والمحركات التوليدية
            </p>

            {/* Trust Badges */}
            <div className="flex flex-wrap justify-center gap-4 mb-4">
              {[
                { icon: Zap, text: 'تحليل فوري' },
                { icon: Shield, text: 'تقرير احترافي' },
                { icon: Target, text: 'توصيات عملية' },
                { icon: Bot, text: 'ذكاء اصطناعي متقدم' },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-1.5 text-white/70 text-sm">
                  <item.icon className="h-4 w-4" />
                  <span>{item.text}</span>
                </div>
              ))}
            </div>

            {/* Usage Counter */}
            <div className="flex items-center justify-center gap-2 mb-8">
              <div className="flex items-center gap-1.5 bg-white/10 backdrop-blur-sm rounded-full px-4 py-1.5 border border-white/20">
                <Users className="h-4 w-4 text-yellow-300" />
                <span className="text-white/90 text-sm font-medium">{usageCount.toLocaleString('ar-EG')}</span>
                <span className="text-white/60 text-sm">تحليل تم إجراؤه</span>
              </div>
            </div>

            {/* Lead Capture Gate */}
            {!isLeadSubmitted ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-lg mx-auto"
              >
                <Card className="bg-white/10 backdrop-blur-md border-white/20 text-white">
                  <CardHeader className="text-center pb-2">
                    <CardTitle className="text-xl text-white">سجّل بياناتك لتجربة الأداة مجاناً</CardTitle>
                    <CardDescription className="text-white/60">أدخل معلوماتك للحصول على تقرير تحليل شامل لموقعك</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleLeadSubmit} className="space-y-3">
                      <div>
                        <Label className="text-white/80 text-sm">الاسم الكامل *</Label>
                        <Input
                          placeholder="مثال: أحمد محمد"
                          value={leadForm.fullName}
                          onChange={(e) => setLeadForm(p => ({ ...p, fullName: e.target.value }))}
                          className="bg-white/10 border-white/20 text-white placeholder:text-white/40 mt-1"
                          required
                        />
                      </div>
                      <div>
                        <Label className="text-white/80 text-sm">رقم الموبايل *</Label>
                        <Input
                          type="tel"
                          placeholder="مثال: +966500000000"
                          value={leadForm.phone}
                          onChange={(e) => setLeadForm(p => ({ ...p, phone: e.target.value }))}
                          className="bg-white/10 border-white/20 text-white placeholder:text-white/40 mt-1"
                          required
                        />
                      </div>
                      <div>
                        <Label className="text-white/80 text-sm">البريد الإلكتروني *</Label>
                        <Input
                          type="email"
                          placeholder="مثال: ahmed@company.com"
                          value={leadForm.email}
                          onChange={(e) => setLeadForm(p => ({ ...p, email: e.target.value }))}
                          className="bg-white/10 border-white/20 text-white placeholder:text-white/40 mt-1"
                          required
                        />
                      </div>
                      <div>
                        <Label className="text-white/80 text-sm">اسم الشركة *</Label>
                        <Input
                          placeholder="مثال: شركة التقنية المتقدمة"
                          value={leadForm.companyName}
                          onChange={(e) => setLeadForm(p => ({ ...p, companyName: e.target.value }))}
                          className="bg-white/10 border-white/20 text-white placeholder:text-white/40 mt-1"
                          required
                        />
                      </div>
                      <Button
                        type="submit"
                        disabled={isSubmittingLead}
                        className="w-full h-12 bg-gradient-to-l from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-black font-bold text-base mt-2"
                      >
                        {isSubmittingLead ? (
                          <><Loader2 className="h-4 w-4 animate-spin ml-2" /> جاري الحفظ...</>
                        ) : (
                          <><Lock className="h-4 w-4 ml-2" /> ابدأ التجربة المجانية</>
                        )}
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              </motion.div>
            ) : (
            /* Main Input Form */
            <form onSubmit={handleAnalyze} className="max-w-2xl mx-auto">
              <div className="flex gap-2 bg-white/10 backdrop-blur-md rounded-xl p-2 border border-white/20">
                <div className="flex-1 relative">
                  <Globe className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-white/50" />
                  <Input
                    type="text"
                    placeholder="أدخل رابط موقعك... مثال: example.com"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    className="bg-white/10 border-0 text-white placeholder:text-white/40 pr-10 h-12 text-base focus-visible:ring-white/30"
                    disabled={isAnalyzing}
                  />
                </div>
                <Button
                  type="submit"
                  disabled={isAnalyzing || !url.trim()}
                  className="h-12 px-6 bg-gradient-to-l from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-black font-bold text-base"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin ml-2" />
                      جاري التحليل...
                    </>
                  ) : (
                    <>
                      <Search className="h-4 w-4 ml-2" />
                      ابدأ التحليل
                    </>
                  )}
                </Button>
              </div>

              {/* Advanced Options Toggle */}
              <button
                type="button"
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="mt-3 text-white/60 hover:text-white/80 text-sm flex items-center gap-1 mx-auto transition-colors"
              >
                <ChevronRight className={`h-3 w-3 transition-transform ${showAdvanced ? 'rotate-90' : ''}`} />
                خيارات متقدمة
              </button>

              <AnimatePresence>
                {showAdvanced && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3 text-right"
                  >
                    <div>
                      <Label className="text-white/70 text-xs mb-1 block">الدولة المستهدفة</Label>
                      <Select value={targetCountry} onValueChange={setTargetCountry}>
                        <SelectTrigger className="bg-white/10 border-white/20 text-white">
                          <SelectValue placeholder="اختر الدولة" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="SA">السعودية</SelectItem>
                          <SelectItem value="AE">الإمارات</SelectItem>
                          <SelectItem value="EG">مصر</SelectItem>
                          <SelectItem value="JO">الأردن</SelectItem>
                          <SelectItem value="KW">الكويت</SelectItem>
                          <SelectItem value="QA">قطر</SelectItem>
                          <SelectItem value="YE">اليمن</SelectItem>
                          <SelectItem value="US">الولايات المتحدة</SelectItem>
                          <SelectItem value="global">عالمي</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-white/70 text-xs mb-1 block">اللغة المستهدفة</Label>
                      <Select value={targetLanguage} onValueChange={setTargetLanguage}>
                        <SelectTrigger className="bg-white/10 border-white/20 text-white">
                          <SelectValue placeholder="اختر اللغة" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="ar">العربية</SelectItem>
                          <SelectItem value="en">الإنجليزية</SelectItem>
                          <SelectItem value="both">كلاهما</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-white/70 text-xs mb-1 block">الكلمات المفتاحية</Label>
                      <Input
                        value={keywords}
                        onChange={(e) => setKeywords(e.target.value)}
                        placeholder="كلمة1، كلمة2، كلمة3"
                        className="bg-white/10 border-white/20 text-white placeholder:text-white/40"
                      />
                    </div>
                    <div>
                      <Label className="text-white/70 text-xs mb-1 block">نوع النشاط</Label>
                      <Select value={businessType} onValueChange={setBusinessType}>
                        <SelectTrigger className="bg-white/10 border-white/20 text-white">
                          <SelectValue placeholder="اختر نوع النشاط" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="ecommerce">متجر إلكتروني</SelectItem>
                          <SelectItem value="services">خدمات</SelectItem>
                          <SelectItem value="blog">مدونة / محتوى</SelectItem>
                          <SelectItem value="saas">SaaS</SelectItem>
                          <SelectItem value="agency">وكالة</SelectItem>
                          <SelectItem value="education">تعليم</SelectItem>
                          <SelectItem value="corporate">شركة</SelectItem>
                          <SelectItem value="personal">علامة شخصية</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-white/70 text-xs mb-1 block">الجمهور المستهدف</Label>
                      <Input
                        value={targetAudience}
                        onChange={(e) => setTargetAudience(e.target.value)}
                        placeholder="مثال: رواد أعمال، شركات ناشئة"
                        className="bg-white/10 border-white/20 text-white placeholder:text-white/40"
                      />
                    </div>
                    <div>
                      <Label className="text-white/70 text-xs mb-1 block">الهدف الرئيسي</Label>
                      <Select value={goal} onValueChange={setGoal}>
                        <SelectTrigger className="bg-white/10 border-white/20 text-white">
                          <SelectValue placeholder="اختر الهدف" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="traffic">جذب زيارات</SelectItem>
                          <SelectItem value="visibility">تحسين الظهور</SelectItem>
                          <SelectItem value="conversion">رفع التحويل</SelectItem>
                          <SelectItem value="brand">تعزيز العلامة التجارية</SelectItem>
                          <SelectItem value="all">تحسين شامل</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </form>
            )}

            {/* Progress Bar */}
            {isAnalyzing && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="max-w-xl mx-auto mt-6"
              >
                <Progress value={progress} className="h-2 bg-white/10" />
                <p className="text-white/60 text-sm mt-2">
                  {progress < 30 ? 'جاري فحص الموقع...' : progress < 60 ? 'جاري تحليل المحتوى...' : progress < 90 ? 'جاري إعداد التقرير...' : 'اكتمل التحليل!'}
                </p>
              </motion.div>
            )}
          </motion.div>
        </div>
      </section>

      {/* What We Analyze Section - shown before results */}
      {!results && !isAnalyzing && (
        <section className="py-16 bg-background">
          <div className="container mx-auto px-4">
            <h2 className="text-2xl md:text-3xl font-bold text-center mb-3 text-foreground">ماذا نحلل في موقعك؟</h2>
            <p className="text-muted-foreground text-center mb-10 max-w-2xl mx-auto">تحليل شامل ومتكامل يغطي جميع جوانب الظهور الرقمي</p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { icon: Search, title: 'SEO تحسين محركات البحث', desc: 'تحليل تقني، داخلي، محتوى، وروابط', color: 'from-blue-500 to-blue-700' },
                { icon: FileText, title: 'AEO محركات الإجابات', desc: 'المقتطفات المميزة والبحث الصوتي', color: 'from-purple-500 to-purple-700' },
                { icon: Bot, title: 'GEO المحركات التوليدية', desc: 'الظهور في ChatGPT و Gemini و Perplexity', color: 'from-green-500 to-green-700' },
                { icon: Shield, title: 'E-E-A-T الموثوقية', desc: 'الخبرة، التخصص، السلطة، الثقة', color: 'from-orange-500 to-orange-700' },
                { icon: Eye, title: 'AI Visibility', desc: 'قابلية الاستشهاد بالمحتوى من أنظمة الذكاء الاصطناعي', color: 'from-cyan-500 to-cyan-700' },
                { icon: Lock, title: 'Trust Signals', desc: 'إشارات الثقة والمصداقية والشفافية', color: 'from-red-500 to-red-700' },
                { icon: BarChart3, title: 'Topical Authority', desc: 'خريطة السلطة الموضوعية وفرص التوسع', color: 'from-indigo-500 to-indigo-700' },
                { icon: Target, title: 'توصيات عملية', desc: 'أولويات تنفيذية مع مستوى التأثير والجهد', color: 'from-pink-500 to-pink-700' },
              ].map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  viewport={{ once: true }}
                >
                  <Card className="h-full border-border/50 hover:border-primary/30 transition-all hover:shadow-lg">
                    <CardContent className="p-5">
                      <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${item.color} flex items-center justify-center mb-3`}>
                        <item.icon className="h-5 w-5 text-white" />
                      </div>
                      <h3 className="font-bold text-sm mb-1 text-foreground">{item.title}</h3>
                      <p className="text-xs text-muted-foreground">{item.desc}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Results Dashboard */}
      {analysis && (
        <motion.section
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="py-12 bg-background"
        >
          <div className="container mx-auto px-4">
            {/* Website Info */}
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-foreground mb-2">نتائج تحليل الموقع</h2>
              <a href={results.url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline flex items-center justify-center gap-1">
                {results.url} <ExternalLink className="h-3 w-3" />
              </a>
              {results.metadata?.title && (
                <p className="text-muted-foreground mt-1 text-sm">{results.metadata.title}</p>
              )}
            </div>

            {/* Overall Score */}
            <Card className="mb-8 border-primary/20 bg-gradient-to-br from-primary/5 to-secondary/5">
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row items-center gap-6">
                  <ScoreCircle score={analysis.scores.overall} label="النتيجة الإجمالية" icon={Star} size="lg" />
                  <div className="flex-1">
                    <p className="text-muted-foreground text-sm leading-relaxed">{analysis.summary}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Score Cards Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3 mb-8">
              {[
                { key: 'seo', label: 'SEO', icon: Search },
                { key: 'aeo', label: 'AEO', icon: FileText },
                { key: 'geo', label: 'GEO', icon: Bot },
                { key: 'eeat', label: 'E-E-A-T', icon: Shield },
                { key: 'technical', label: 'التقني', icon: Zap },
                { key: 'contentQuality', label: 'جودة المحتوى', icon: FileText },
                { key: 'aiVisibility', label: 'AI Visibility', icon: Eye },
                { key: 'trustAuthority', label: 'الثقة والسلطة', icon: Lock },
                { key: 'aiCitation', label: 'AI Citation', icon: Award },
                { key: 'overall', label: 'الإجمالي', icon: Star },
              ].map((item) => (
                <Card key={item.key} className={`border ${getScoreBg(analysis.scores[item.key])}`}>
                  <CardContent className="p-4 flex flex-col items-center">
                    <ScoreCircle score={analysis.scores[item.key]} label={item.label} icon={item.icon} size="sm" />
                    <Badge variant="outline" className={`mt-2 text-[10px] ${getScoreColor(analysis.scores[item.key])}`}>
                      {getScoreLabel(analysis.scores[item.key])}
                    </Badge>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Detailed Analysis Tabs */}
            <Tabs defaultValue="technical" className="space-y-4">
              <TabsList className="flex flex-wrap h-auto gap-1 bg-muted/50 p-1">
                <TabsTrigger value="technical" className="text-xs">التقني</TabsTrigger>
                <TabsTrigger value="onpage" className="text-xs">On-Page</TabsTrigger>
                <TabsTrigger value="content" className="text-xs">المحتوى</TabsTrigger>
                <TabsTrigger value="aeo" className="text-xs">AEO</TabsTrigger>
                <TabsTrigger value="geo" className="text-xs">GEO</TabsTrigger>
                <TabsTrigger value="eeat" className="text-xs">E-E-A-T</TabsTrigger>
                <TabsTrigger value="trust" className="text-xs">الثقة</TabsTrigger>
                <TabsTrigger value="topical" className="text-xs">السلطة الموضوعية</TabsTrigger>
                <TabsTrigger value="recommendations" className="text-xs">التوصيات</TabsTrigger>
              </TabsList>

              {/* Technical SEO */}
              <TabsContent value="technical">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Zap className="h-5 w-5 text-primary" />
                      التحليل التقني - Technical SEO
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {analysis.technicalSEO?.issues?.length > 0 && (
                      <div>
                        <h4 className="font-semibold mb-3 text-sm text-foreground">المشكلات المكتشفة</h4>
                        <div className="space-y-2">
                          {analysis.technicalSEO.issues.map((issue: any, i: number) => (
                            <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-muted/30 border border-border/50">
                              {getSeverityIcon(issue.severity)}
                              <div className="flex-1">
                                <p className="font-medium text-sm text-foreground">{issue.title}</p>
                                <p className="text-xs text-muted-foreground mt-0.5">{issue.description}</p>
                                {issue.fix && (
                                  <p className="text-xs text-primary mt-1 flex items-center gap-1">
                                    <Lightbulb className="h-3 w-3" /> {issue.fix}
                                  </p>
                                )}
                              </div>
                              <Badge variant="outline" className="text-[10px]">{issue.severity === 'critical' ? 'حرج' : issue.severity === 'warning' ? 'تحذير' : 'معلومة'}</Badge>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    {analysis.technicalSEO?.passed?.length > 0 && (
                      <div>
                        <h4 className="font-semibold mb-3 text-sm text-foreground">العناصر الناجحة</h4>
                        <div className="flex flex-wrap gap-2">
                          {analysis.technicalSEO.passed.map((item: string, i: number) => (
                            <Badge key={i} className="bg-green-500/10 text-green-600 border-green-500/20 text-xs">
                              <CheckCircle className="h-3 w-3 ml-1" /> {item}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* On-Page SEO */}
              <TabsContent value="onpage">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Search className="h-5 w-5 text-primary" />
                      التحليل الداخلي - On-Page SEO
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {analysis.onPageSEO && Object.entries(analysis.onPageSEO).map(([key, val]: [string, any]) => (
                      <div key={key} className="p-3 rounded-lg bg-muted/30 border border-border/50">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium text-sm text-foreground capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                          <Badge variant="outline" className={getScoreColor(val.score)}>{val.score}/100</Badge>
                        </div>
                        {val.value && <p className="text-xs text-muted-foreground mb-1">القيمة: {val.value}</p>}
                        {val.details && <p className="text-xs text-muted-foreground mb-1">{val.details}</p>}
                        {val.suggestion && (
                          <p className="text-xs text-primary flex items-center gap-1">
                            <Lightbulb className="h-3 w-3" /> {val.suggestion}
                          </p>
                        )}
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Content Analysis */}
              <TabsContent value="content">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <FileText className="h-5 w-5 text-primary" />
                      تحليل المحتوى - Content Quality
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {analysis.contentAnalysis && (
                      <>
                        {[
                          { label: 'عمق المحتوى', value: analysis.contentAnalysis.depth },
                          { label: 'تفرد المحتوى', value: analysis.contentAnalysis.uniqueness },
                          { label: 'قابلية القراءة', value: analysis.contentAnalysis.readability },
                          { label: 'التغطية الموضوعية', value: analysis.contentAnalysis.topicalCoverage },
                          { label: 'مطابقة نية البحث', value: analysis.contentAnalysis.searchIntentMatch },
                        ].map((item, i) => (
                          <div key={i} className="flex items-center gap-3">
                            <span className="text-sm text-foreground w-40">{item.label}</span>
                            <div className="flex-1">
                              <Progress value={item.value} className="h-2" />
                            </div>
                            <span className={`text-sm font-bold ${getScoreColor(item.value)}`}>{item.value}%</span>
                          </div>
                        ))}
                        {analysis.contentAnalysis.summary && (
                          <p className="text-sm text-muted-foreground mt-4 p-3 bg-muted/30 rounded-lg">{analysis.contentAnalysis.summary}</p>
                        )}
                      </>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* AEO */}
              <TabsContent value="aeo">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <FileText className="h-5 w-5 text-purple-500" />
                      تحليل AEO - محركات الإجابات
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {analysis.aeoAnalysis && (
                      <>
                        <div className="flex items-center gap-2 mb-3">
                          <span className="text-sm">FAQ Schema:</span>
                          {analysis.aeoAnalysis.faqPresence ? (
                            <Badge className="bg-green-500/10 text-green-600 text-xs"><CheckCircle className="h-3 w-3 ml-1" /> موجود</Badge>
                          ) : (
                            <Badge className="bg-red-500/10 text-red-600 text-xs"><XCircle className="h-3 w-3 ml-1" /> غير موجود</Badge>
                          )}
                        </div>
                        {[
                          { label: 'الإجابات المباشرة', value: analysis.aeoAnalysis.directAnswers },
                          { label: 'جاهزية المقتطفات', value: analysis.aeoAnalysis.snippetReadiness },
                          { label: 'البحث الصوتي', value: analysis.aeoAnalysis.voiceSearchReady },
                          { label: 'البيانات المنظمة', value: analysis.aeoAnalysis.structuredData },
                        ].map((item, i) => (
                          <div key={i} className="flex items-center gap-3">
                            <span className="text-sm text-foreground w-40">{item.label}</span>
                            <div className="flex-1"><Progress value={item.value} className="h-2" /></div>
                            <span className={`text-sm font-bold ${getScoreColor(item.value)}`}>{item.value}%</span>
                          </div>
                        ))}
                        {analysis.aeoAnalysis.details && (
                          <p className="text-sm text-muted-foreground mt-3 p-3 bg-muted/30 rounded-lg">{analysis.aeoAnalysis.details}</p>
                        )}
                      </>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* GEO */}
              <TabsContent value="geo">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Bot className="h-5 w-5 text-green-500" />
                      تحليل GEO - المحركات التوليدية
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {analysis.geoAnalysis && (
                      <>
                        {[
                          { label: 'قابلية الاستشهاد', value: analysis.geoAnalysis.citationReadiness },
                          { label: 'وضوح الكيانات', value: analysis.geoAnalysis.entityClarity },
                          { label: 'الثراء الدلالي', value: analysis.geoAnalysis.semanticRichness },
                          { label: 'قابلية القراءة الآلية', value: analysis.geoAnalysis.machineReadability },
                          { label: 'إشارات العلامة التجارية', value: analysis.geoAnalysis.brandSignals },
                        ].map((item, i) => (
                          <div key={i} className="flex items-center gap-3">
                            <span className="text-sm text-foreground w-44">{item.label}</span>
                            <div className="flex-1"><Progress value={item.value} className="h-2" /></div>
                            <span className={`text-sm font-bold ${getScoreColor(item.value)}`}>{item.value}%</span>
                          </div>
                        ))}
                        {analysis.geoAnalysis.aiPlatforms && (
                          <div className="mt-4">
                            <h4 className="font-semibold text-sm mb-3 text-foreground">جاهزية الظهور حسب المنصة</h4>
                            <div className="grid grid-cols-3 gap-3">
                              {Object.entries(analysis.geoAnalysis.aiPlatforms).map(([platform, score]: [string, any]) => (
                                <Card key={platform} className={`border ${getScoreBg(score)}`}>
                                  <CardContent className="p-3 text-center">
                                    <p className="text-xs text-muted-foreground capitalize mb-1">{platform}</p>
                                    <p className={`text-xl font-bold ${getScoreColor(score)}`}>{score}</p>
                                  </CardContent>
                                </Card>
                              ))}
                            </div>
                          </div>
                        )}
                        {analysis.geoAnalysis.details && (
                          <p className="text-sm text-muted-foreground mt-3 p-3 bg-muted/30 rounded-lg">{analysis.geoAnalysis.details}</p>
                        )}
                      </>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* E-E-A-T */}
              <TabsContent value="eeat">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Shield className="h-5 w-5 text-orange-500" />
                      تحليل E-E-A-T
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {analysis.eeatAnalysis && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {[
                          { key: 'experience', label: 'الخبرة - Experience', icon: '🧪' },
                          { key: 'expertise', label: 'التخصص - Expertise', icon: '🎓' },
                          { key: 'authoritativeness', label: 'الموثوقية - Authority', icon: '🏛️' },
                          { key: 'trustworthiness', label: 'الثقة - Trust', icon: '🔒' },
                        ].map((item) => {
                          const data = analysis.eeatAnalysis[item.key];
                          return (
                            <Card key={item.key} className={`border ${getScoreBg(data?.score || 0)}`}>
                              <CardContent className="p-4">
                                <div className="flex items-center justify-between mb-2">
                                  <span className="font-medium text-sm">{item.icon} {item.label}</span>
                                  <span className={`text-lg font-bold ${getScoreColor(data?.score || 0)}`}>{data?.score || 0}</span>
                                </div>
                                <Progress value={data?.score || 0} className="h-1.5 mb-2" />
                                <p className="text-xs text-muted-foreground">{data?.details}</p>
                              </CardContent>
                            </Card>
                          );
                        })}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Trust Signals */}
              <TabsContent value="trust">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Lock className="h-5 w-5 text-red-500" />
                      إشارات الثقة - Trust Signals
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {analysis.trustSignals && (
                      <div className="space-y-4">
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                          {[
                            { key: 'contactPage', label: 'صفحة تواصل' },
                            { key: 'privacyPolicy', label: 'سياسة خصوصية' },
                            { key: 'testimonials', label: 'شهادات عملاء' },
                            { key: 'certifications', label: 'اعتمادات' },
                            { key: 'socialProof', label: 'إثبات اجتماعي' },
                            { key: 'authorProfiles', label: 'ملفات المؤلفين' },
                          ].map((item) => (
                            <div key={item.key} className="flex items-center gap-2 p-2 rounded bg-muted/30">
                              {analysis.trustSignals[item.key] ? (
                                <CheckCircle className="h-4 w-4 text-green-500" />
                              ) : (
                                <XCircle className="h-4 w-4 text-red-500" />
                              )}
                              <span className="text-sm text-foreground">{item.label}</span>
                            </div>
                          ))}
                        </div>
                        {analysis.trustSignals.details && (
                          <p className="text-sm text-muted-foreground p-3 bg-muted/30 rounded-lg">{analysis.trustSignals.details}</p>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Topical Authority */}
              <TabsContent value="topical">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <BarChart3 className="h-5 w-5 text-indigo-500" />
                      خريطة السلطة الموضوعية
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {analysis.topicalAuthority && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {[
                          { key: 'strongTopics', label: 'مواضيع قوية', icon: '💪', color: 'bg-green-500/10 text-green-600' },
                          { key: 'weakTopics', label: 'مواضيع ضعيفة', icon: '⚠️', color: 'bg-yellow-500/10 text-yellow-600' },
                          { key: 'missingTopics', label: 'مواضيع ناقصة', icon: '❌', color: 'bg-red-500/10 text-red-600' },
                          { key: 'expansionOpportunities', label: 'فرص التوسع', icon: '🚀', color: 'bg-blue-500/10 text-blue-600' },
                        ].map((section) => (
                          <div key={section.key}>
                            <h4 className="font-semibold text-sm mb-2">{section.icon} {section.label}</h4>
                            <div className="flex flex-wrap gap-1.5">
                              {(analysis.topicalAuthority[section.key] || []).map((topic: string, i: number) => (
                                <Badge key={i} className={`${section.color} border-0 text-xs`}>{topic}</Badge>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Recommendations */}
              <TabsContent value="recommendations">
                <div className="space-y-4">
                  {analysis.recommendations && (
                    <>
                      {[
                        { key: 'quickWins', label: '⚡ تحسينات سريعة عالية الأثر', color: 'border-green-500/30' },
                        { key: 'mediumPriority', label: '📋 أولوية متوسطة', color: 'border-yellow-500/30' },
                        { key: 'strategic', label: '🎯 إجراءات استراتيجية طويلة المدى', color: 'border-blue-500/30' },
                      ].map((section) => (
                        <Card key={section.key} className={`border ${section.color}`}>
                          <CardHeader>
                            <CardTitle className="text-base">{section.label}</CardTitle>
                          </CardHeader>
                          <CardContent>
                            <Accordion type="single" collapsible>
                              {(analysis.recommendations[section.key] || []).map((rec: any, i: number) => (
                                <AccordionItem key={i} value={`${section.key}-${i}`}>
                                  <AccordionTrigger className="text-sm text-right">
                                    <div className="flex items-center gap-2">
                                      <span>{rec.title}</span>
                                      <Badge variant="outline" className="text-[10px]">
                                        تأثير: {rec.impact === 'high' ? 'عالي' : rec.impact === 'medium' ? 'متوسط' : 'منخفض'}
                                      </Badge>
                                    </div>
                                  </AccordionTrigger>
                                  <AccordionContent className="text-sm text-muted-foreground">
                                    {rec.description}
                                    <div className="mt-2 flex gap-2">
                                      <Badge variant="outline" className="text-[10px]">
                                        الجهد: {rec.effort === 'easy' ? 'سهل' : rec.effort === 'medium' ? 'متوسط' : 'صعب'}
                                      </Badge>
                                    </div>
                                  </AccordionContent>
                                </AccordionItem>
                              ))}
                            </Accordion>
                          </CardContent>
                        </Card>
                      ))}
                    </>
                  )}
                </div>
              </TabsContent>
            </Tabs>

            {/* CTA Section */}
            <Card className="mt-8 bg-gradient-to-l from-primary/10 to-secondary/10 border-primary/20">
              <CardContent className="p-6 text-center">
                <h3 className="text-xl font-bold mb-2 text-foreground">هل تحتاج مساعدة في تحسين موقعك؟</h3>
                <p className="text-muted-foreground mb-4 text-sm">فريقنا من خبراء SEO وAI جاهز لمساعدتك في تنفيذ التوصيات ورفع أداء موقعك</p>
                <div className="flex flex-wrap justify-center gap-3">
                  <Button asChild className="bg-primary hover:bg-primary/90">
                    <a href="/contact">
                      <Rocket className="h-4 w-4 ml-2" />
                      احجز استشارة مجانية
                    </a>
                  </Button>
                  <Button variant="outline" onClick={() => { setResults(null); setUrl(''); window.scrollTo(0, 0); }}>
                    <Search className="h-4 w-4 ml-2" />
                    تحليل موقع آخر
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </motion.section>
      )}

      {/* FAQ Section */}
      {!results && (
        <section className="py-16 bg-muted/30">
          <div className="container mx-auto px-4 max-w-3xl">
            <h2 className="text-2xl font-bold text-center mb-8 text-foreground">الأسئلة الشائعة</h2>
            <Accordion type="single" collapsible className="space-y-2">
              {[
                { q: 'ما هو AI Visibility Score؟', a: 'هو مقياس مبتكر يقيّم مدى احتمالية ظهور موقعك أو الاستشهاد به في منصات الذكاء الاصطناعي مثل ChatGPT و Gemini و Perplexity. يعتمد على جودة الكيانات، وضوح المحتوى، البيانات المنظمة، وقوة E-E-A-T.' },
                { q: 'ما الفرق بين SEO و AEO و GEO؟', a: 'SEO يركز على محركات البحث التقليدية مثل Google. AEO يركز على تحسين المحتوى ليظهر كإجابات مباشرة في المقتطفات المميزة والبحث الصوتي. GEO يركز على تحسين الظهور في المحركات التوليدية وأنظمة الذكاء الاصطناعي.' },
                { q: 'هل التحليل مجاني؟', a: 'نعم، التحليل الأساسي مجاني بالكامل. يمكنك تحليل أي موقع والحصول على تقرير شامل يتضمن الدرجات والتوصيات العملية.' },
                { q: 'كم يستغرق التحليل؟', a: 'يستغرق التحليل عادة من 15 إلى 30 ثانية، حيث يتم فحص الموقع واستخراج البيانات ثم تحليلها بالذكاء الاصطناعي.' },
                { q: 'ما هو E-E-A-T؟', a: 'E-E-A-T يرمز إلى Experience (الخبرة)، Expertise (التخصص)، Authoritativeness (الموثوقية)، وTrustworthiness (الثقة). هذه المعايير تستخدمها Google لتقييم جودة المحتوى والموقع.' },
              ].map((item, i) => (
                <AccordionItem key={i} value={`faq-${i}`} className="bg-card rounded-lg border px-4">
                  <AccordionTrigger className="text-sm font-medium text-right">{item.q}</AccordionTrigger>
                  <AccordionContent className="text-sm text-muted-foreground">{item.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>
      )}
    </div>
  );
};

export default WebsiteAnalyzer;
