import React, { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Wand2, CheckCircle, Sparkles, Zap, FileText, BarChart3, 
  Layers, Shield, Copy, Check, Loader2, ArrowRight, Bot,
  Target, Lightbulb, Settings, BookOpen, RefreshCw, Brain
} from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { Link } from 'react-router-dom';

interface ServiceResult {
  output: string;
  score?: number;
  level?: string;
  improvements?: string[];
  versions?: { model: string; prompt: string }[];
}

const PromptServices = () => {
  const { language } = useLanguage();
  const isRTL = language === 'ar';
  
  const [activeService, setActiveService] = useState('generator');
  const [inputPrompt, setInputPrompt] = useState('');
  const [result, setResult] = useState<ServiceResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  
  // Generator specific state
  const [useCase, setUseCase] = useState('');
  const [targetModel, setTargetModel] = useState('ChatGPT');
  const [userRole, setUserRole] = useState('');
  const [taskGoal, setTaskGoal] = useState('');
  const [outputFormat, setOutputFormat] = useState('');
  const [tone, setTone] = useState('professional');

  const services = [
    {
      id: 'generator',
      icon: Wand2,
      title: isRTL ? 'مولّد الأوامر' : 'Prompt Generator',
      titleEn: 'Prompt Generator',
      description: isRTL 
        ? 'إنشاء أوامر احترافية عالية الجودة من الصفر'
        : 'Generate high-quality professional prompts from scratch',
      color: 'from-violet-500 to-purple-600',
      bgColor: 'bg-violet-500/10',
    },
    {
      id: 'checker',
      icon: CheckCircle,
      title: isRTL ? 'فاحص الأوامر' : 'Prompt Checker',
      titleEn: 'Prompt Checker',
      description: isRTL 
        ? 'تحليل وتقييم جودة الأوامر الموجودة'
        : 'Analyze and evaluate existing prompt quality',
      color: 'from-emerald-500 to-green-600',
      bgColor: 'bg-emerald-500/10',
    },
    {
      id: 'improver',
      icon: Sparkles,
      title: isRTL ? 'محسّن الأوامر' : 'Prompt Improver',
      titleEn: 'Prompt Improver',
      description: isRTL 
        ? 'تحسين الأوامر الضعيفة وجعلها أكثر فعالية'
        : 'Enhance weak prompts and make them more effective',
      color: 'from-amber-500 to-orange-600',
      bgColor: 'bg-amber-500/10',
    },
    {
      id: 'optimizer',
      icon: Zap,
      title: isRTL ? 'مُحسّن الأداء' : 'Prompt Optimizer',
      titleEn: 'Prompt Optimizer',
      description: isRTL 
        ? 'تحسين الأداء وتقليل الهلوسة وزيادة الدقة'
        : 'Optimize performance, reduce hallucination, increase accuracy',
      color: 'from-blue-500 to-cyan-600',
      bgColor: 'bg-blue-500/10',
    },
    {
      id: 'templates',
      icon: FileText,
      title: isRTL ? 'قوالب جاهزة' : 'Prompt Templates',
      titleEn: 'Prompt Templates',
      description: isRTL 
        ? 'إنشاء قوالب قابلة لإعادة الاستخدام لأي استخدام'
        : 'Create reusable templates for any use case',
      color: 'from-pink-500 to-rose-600',
      bgColor: 'bg-pink-500/10',
    },
    {
      id: 'scoring',
      icon: BarChart3,
      title: isRTL ? 'نظام التقييم' : 'Scoring System',
      titleEn: 'Scoring System',
      description: isRTL 
        ? 'تقييم شامل مع درجات ومستويات وتوصيات'
        : 'Comprehensive evaluation with scores, levels, and recommendations',
      color: 'from-indigo-500 to-blue-600',
      bgColor: 'bg-indigo-500/10',
    },
    {
      id: 'multi-model',
      icon: Layers,
      title: isRTL ? 'تكييف متعدد النماذج' : 'Multi-Model Adaptation',
      titleEn: 'Multi-Model Adaptation',
      description: isRTL 
        ? 'تحويل الأوامر لتعمل مع ChatGPT, Claude, Gemini'
        : 'Adapt prompts for ChatGPT, Claude, Gemini',
      color: 'from-teal-500 to-emerald-600',
      bgColor: 'bg-teal-500/10',
    },
    {
      id: 'validator',
      icon: Shield,
      title: isRTL ? 'التحقق من الأوامر' : 'Prompt Validator',
      titleEn: 'Prompt Validator',
      description: isRTL 
        ? 'التحقق من صحة الأوامر ومنع الأوامر الضعيفة'
        : 'Validate prompts and prevent weak ones',
      color: 'from-red-500 to-pink-600',
      bgColor: 'bg-red-500/10',
    },
  ];

  const aiModels = ['ChatGPT', 'Claude', 'Gemini', 'GPT-4', 'GPT-5', 'Llama'];
  const tones = [
    { id: 'professional', label: isRTL ? 'احترافي' : 'Professional' },
    { id: 'casual', label: isRTL ? 'غير رسمي' : 'Casual' },
    { id: 'creative', label: isRTL ? 'إبداعي' : 'Creative' },
    { id: 'formal', label: isRTL ? 'رسمي' : 'Formal' },
    { id: 'friendly', label: isRTL ? 'ودي' : 'Friendly' },
  ];

  const handleProcess = async () => {
    if (activeService === 'generator') {
      if (!useCase || !taskGoal) {
        toast.error(isRTL ? 'يرجى ملء الحقول المطلوبة' : 'Please fill in required fields');
        return;
      }
    } else if (!inputPrompt.trim()) {
      toast.error(isRTL ? 'يرجى إدخال الأمر' : 'Please enter a prompt');
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const response = await supabase.functions.invoke('prompt-engineer', {
        body: {
          service: activeService,
          prompt: inputPrompt,
          options: activeService === 'generator' ? {
            useCase,
            targetModel,
            userRole,
            taskGoal,
            outputFormat,
            tone,
          } : undefined,
          language: language,
        },
      });

      if (response.error) throw response.error;

      setResult(response.data);
      toast.success(isRTL ? 'تم بنجاح!' : 'Success!');
    } catch (error) {
      console.error('Error:', error);
      toast.error(isRTL ? 'حدث خطأ أثناء المعالجة' : 'An error occurred during processing');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (result?.output) {
      await navigator.clipboard.writeText(result.output);
      setCopied(true);
      toast.success(isRTL ? 'تم النسخ!' : 'Copied!');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const currentService = services.find(s => s.id === activeService);

  const renderGeneratorForm = () => (
    <div className="grid gap-4">
      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>{isRTL ? 'حالة الاستخدام *' : 'Use Case *'}</Label>
          <Input
            placeholder={isRTL ? 'مثال: كتابة محتوى تسويقي' : 'e.g., Writing marketing content'}
            value={useCase}
            onChange={(e) => setUseCase(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label>{isRTL ? 'نموذج الذكاء الاصطناعي' : 'Target AI Model'}</Label>
          <Select value={targetModel} onValueChange={setTargetModel}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {aiModels.map((model) => (
                <SelectItem key={model} value={model}>{model}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      
      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>{isRTL ? 'دور المستخدم' : 'User Role'}</Label>
          <Input
            placeholder={isRTL ? 'مثال: مسوق رقمي' : 'e.g., Digital Marketer'}
            value={userRole}
            onChange={(e) => setUserRole(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label>{isRTL ? 'النبرة' : 'Tone'}</Label>
          <Select value={tone} onValueChange={setTone}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {tones.map((t) => (
                <SelectItem key={t.id} value={t.id}>{t.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label>{isRTL ? 'هدف المهمة *' : 'Task Goal *'}</Label>
        <Textarea
          placeholder={isRTL 
            ? 'صف بالتفصيل ما تريد تحقيقه...' 
            : 'Describe in detail what you want to achieve...'}
          value={taskGoal}
          onChange={(e) => setTaskGoal(e.target.value)}
          rows={3}
        />
      </div>

      <div className="space-y-2">
        <Label>{isRTL ? 'صيغة المخرجات المطلوبة' : 'Desired Output Format'}</Label>
        <Input
          placeholder={isRTL ? 'مثال: قائمة نقطية، فقرات، JSON' : 'e.g., bullet points, paragraphs, JSON'}
          value={outputFormat}
          onChange={(e) => setOutputFormat(e.target.value)}
        />
      </div>
    </div>
  );

  const renderInputForm = () => (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label>
          {isRTL ? 'أدخل الأمر' : 'Enter Your Prompt'}
        </Label>
        <Textarea
          placeholder={isRTL 
            ? 'الصق الأمر الذي تريد معالجته هنا...' 
            : 'Paste the prompt you want to process here...'}
          value={inputPrompt}
          onChange={(e) => setInputPrompt(e.target.value)}
          rows={6}
          className="font-mono text-sm"
        />
      </div>
    </div>
  );

  const renderResult = () => {
    if (!result) return null;

    return (
      <div className="space-y-4 mt-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            {isRTL ? 'النتيجة' : 'Result'}
          </h3>
          <Button variant="outline" size="sm" onClick={handleCopy}>
            {copied ? <Check className="h-4 w-4 mr-2" /> : <Copy className="h-4 w-4 mr-2" />}
            {copied ? (isRTL ? 'تم!' : 'Copied!') : (isRTL ? 'نسخ' : 'Copy')}
          </Button>
        </div>

        {/* Score Display */}
        {result.score !== undefined && (
          <div className="flex items-center gap-4 p-4 bg-muted rounded-lg">
            <div className="text-center">
              <div className={`text-3xl font-bold ${
                result.score >= 80 ? 'text-green-500' : 
                result.score >= 60 ? 'text-yellow-500' : 'text-red-500'
              }`}>
                {result.score}
              </div>
              <div className="text-xs text-muted-foreground">{isRTL ? 'النتيجة' : 'Score'}</div>
            </div>
            {result.level && (
              <div className="text-center">
                <Badge variant="secondary" className="text-sm">
                  {result.level}
                </Badge>
                <div className="text-xs text-muted-foreground mt-1">{isRTL ? 'المستوى' : 'Level'}</div>
              </div>
            )}
          </div>
        )}

        {/* Main Output */}
        <Card className="bg-muted/50">
          <CardContent className="p-4">
            <pre className="whitespace-pre-wrap text-sm font-mono leading-relaxed">
              {result.output}
            </pre>
          </CardContent>
        </Card>

        {/* Improvements */}
        {result.improvements && result.improvements.length > 0 && (
          <div className="space-y-2">
            <h4 className="font-medium flex items-center gap-2">
              <Lightbulb className="h-4 w-4 text-yellow-500" />
              {isRTL ? 'التحسينات المُطبّقة' : 'Improvements Applied'}
            </h4>
            <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
              {result.improvements.map((imp, i) => (
                <li key={i}>{imp}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Multi-Model Versions */}
        {result.versions && result.versions.length > 0 && (
          <div className="space-y-3">
            <h4 className="font-medium flex items-center gap-2">
              <Layers className="h-4 w-4 text-primary" />
              {isRTL ? 'نسخ مُحسّنة لكل نموذج' : 'Optimized Versions for Each Model'}
            </h4>
            {result.versions.map((version, i) => (
              <Card key={i} className="bg-muted/30">
                <CardHeader className="py-2 px-4">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Bot className="h-4 w-4" />
                    {version.model}
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-0">
                  <pre className="whitespace-pre-wrap text-xs font-mono">{version.prompt}</pre>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-16 md:py-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-purple-500/10 to-pink-500/20" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-primary/10 backdrop-blur-sm border border-primary/20 text-primary px-6 py-2 rounded-full mb-6">
              <Settings className="h-5 w-5" />
              <span className="font-medium">
                {isRTL ? 'أدوات احترافية متقدمة' : 'Advanced Professional Tools'}
              </span>
            </div>
            
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
              <span className="gradient-text">
                {isRTL ? 'هندسة الأوامر' : 'Prompt Engineering'}
              </span>
            </h1>
            
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
              {isRTL 
                ? 'مجموعة متكاملة من الأدوات الذكية لإنشاء وتحسين وتقييم أوامر الذكاء الاصطناعي'
                : 'A complete suite of smart tools to create, improve, and evaluate AI prompts'}
            </p>

            <div className="flex flex-wrap justify-center gap-3">
              <Link to="/prompt-maker">
                <Button size="lg" className="rounded-full bg-gradient-to-r from-primary via-purple-500 to-pink-500 hover:opacity-90">
                  <Brain className="h-5 w-5 mr-2" />
                  {isRTL ? '🧠 مولّد الأوامر الذكي' : '🧠 Smart Prompt Maker'}
                </Button>
              </Link>
              <Link to="/prompts">
                <Button variant="outline" size="lg" className="rounded-full">
                  <BookOpen className="h-5 w-5 mr-2" />
                  {isRTL ? 'مكتبة الأوامر' : 'Prompt Library'}
                </Button>
              </Link>
              <Link to="/text-tools">
                <Button variant="outline" size="lg" className="rounded-full">
                  <FileText className="h-5 w-5 mr-2" />
                  {isRTL ? 'أدوات النصوص' : 'Text Tools'}
                </Button>
              </Link>
              <Link to="/image-tools">
                <Button variant="outline" size="lg" className="rounded-full">
                  <Sparkles className="h-5 w-5 mr-2" />
                  {isRTL ? 'أدوات الصور' : 'Image Tools'}
                </Button>
              </Link>
              <Link to="/video-tools">
                <Button variant="outline" size="lg" className="rounded-full">
                  <Target className="h-5 w-5 mr-2" />
                  {isRTL ? 'أدوات الفيديو' : 'Video Tools'}
                </Button>
              </Link>
              <Link to="/product-tools">
                <Button variant="outline" size="lg" className="rounded-full">
                  <Layers className="h-5 w-5 mr-2" />
                  {isRTL ? 'أدوات المنتجات' : 'Product Tools'}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="py-12 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {services.map((service) => {
              const Icon = service.icon;
              const isActive = activeService === service.id;
              return (
                <Card
                  key={service.id}
                  className={`cursor-pointer transition-all duration-300 hover:scale-105 ${
                    isActive ? 'ring-2 ring-primary shadow-lg' : 'hover:shadow-md'
                  }`}
                  onClick={() => {
                    setActiveService(service.id);
                    setResult(null);
                  }}
                >
                  <CardContent className="p-4 text-center">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${service.color} flex items-center justify-center mx-auto mb-3`}>
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                    <h3 className="font-semibold text-sm mb-1">{service.title}</h3>
                    <p className="text-xs text-muted-foreground line-clamp-2 hidden md:block">
                      {service.description}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Tool Section */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <Card className="shadow-xl border-2">
              <CardHeader className={`bg-gradient-to-r ${currentService?.color} text-white rounded-t-lg`}>
                <div className="flex items-center gap-3">
                  {currentService && <currentService.icon className="h-8 w-8" />}
                  <div>
                    <CardTitle className="text-xl">{currentService?.title}</CardTitle>
                    <CardDescription className="text-white/80">
                      {currentService?.description}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="p-6">
                {activeService === 'generator' ? renderGeneratorForm() : renderInputForm()}

                <Button 
                  onClick={handleProcess} 
                  disabled={loading}
                  className="w-full mt-6"
                  size="lg"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                      {isRTL ? 'جاري المعالجة...' : 'Processing...'}
                    </>
                  ) : (
                    <>
                      <Wand2 className="h-5 w-5 mr-2" />
                      {isRTL ? 'تنفيذ' : 'Execute'}
                    </>
                  )}
                </Button>

                {renderResult()}
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-gradient-to-r from-primary/5 via-purple-500/5 to-pink-500/5">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-12">
            {isRTL ? 'لماذا هندسة الأوامر؟' : 'Why Prompt Engineering?'}
          </h2>
          
          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            <Card className="text-center p-6">
              <Target className="h-12 w-12 mx-auto mb-4 text-primary" />
              <h3 className="font-semibold mb-2">
                {isRTL ? 'دقة أعلى' : 'Higher Accuracy'}
              </h3>
              <p className="text-sm text-muted-foreground">
                {isRTL 
                  ? 'أوامر مُحسّنة تعطي نتائج دقيقة وموثوقة'
                  : 'Optimized prompts deliver accurate and reliable results'}
              </p>
            </Card>
            
            <Card className="text-center p-6">
              <Zap className="h-12 w-12 mx-auto mb-4 text-yellow-500" />
              <h3 className="font-semibold mb-2">
                {isRTL ? 'توفير الوقت' : 'Save Time'}
              </h3>
              <p className="text-sm text-muted-foreground">
                {isRTL 
                  ? 'قلل المحاولات واحصل على النتيجة المطلوبة من أول مرة'
                  : 'Reduce iterations and get desired results on first try'}
              </p>
            </Card>
            
            <Card className="text-center p-6">
              <RefreshCw className="h-12 w-12 mx-auto mb-4 text-green-500" />
              <h3 className="font-semibold mb-2">
                {isRTL ? 'قابل للتكرار' : 'Reproducible'}
              </h3>
              <p className="text-sm text-muted-foreground">
                {isRTL 
                  ? 'أوامر منظمة يمكن إعادة استخدامها وتحسينها'
                  : 'Structured prompts that can be reused and improved'}
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-primary to-purple-600 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            {isRTL ? 'ابدأ الآن مجاناً' : 'Start Now for Free'}
          </h2>
          <p className="text-lg opacity-90 mb-8 max-w-2xl mx-auto">
            {isRTL 
              ? 'جرب أدوات هندسة الأوامر المتقدمة واحصل على نتائج أفضل من الذكاء الاصطناعي'
              : 'Try advanced prompt engineering tools and get better results from AI'}
          </p>
          <Link to="/prompts">
            <Button size="lg" variant="secondary" className="rounded-full px-8">
              {isRTL ? 'استكشف مكتبة الأوامر' : 'Explore Prompt Library'}
              <ArrowRight className="h-5 w-5 ml-2 rtl:mr-2 rtl:ml-0" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
};

export default PromptServices;
