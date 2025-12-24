import React, { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  FileText, Wand2, Copy, Check, Loader2, ArrowRight, 
  Sparkles, Shield, RefreshCw, Search, AlertTriangle, UserCheck
} from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { Link } from 'react-router-dom';

interface ServiceResult {
  output: string;
  score?: number;
  level?: string;
}

const TextTools = () => {
  const { language } = useLanguage();
  const isRTL = language === 'ar';
  
  const [activeService, setActiveService] = useState('ai-text-detector');
  const [inputText, setInputText] = useState('');
  const [result, setResult] = useState<ServiceResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const services = [
    {
      id: 'ai-text-detector',
      icon: Search,
      title: isRTL ? 'كاشف نصوص الذكاء الاصطناعي' : 'AI Text Detector',
      description: isRTL 
        ? 'اكتشف ما إذا كان النص مكتوباً بواسطة الذكاء الاصطناعي'
        : 'Detect if text was written by AI',
      color: 'from-red-500 to-orange-600',
      bgColor: 'bg-red-500/10',
    },
    {
      id: 'human-rewriter',
      icon: UserCheck,
      title: isRTL ? 'إعادة الصياغة البشرية' : 'Human Rewriter',
      description: isRTL 
        ? 'حوّل نصوص الذكاء الاصطناعي إلى أسلوب بشري طبيعي'
        : 'Convert AI text to natural human style',
      color: 'from-green-500 to-emerald-600',
      bgColor: 'bg-green-500/10',
    },
    {
      id: 'checker',
      icon: Shield,
      title: isRTL ? 'فاحص الأوامر' : 'Prompt Checker',
      description: isRTL 
        ? 'تحليل وتقييم جودة الأوامر'
        : 'Analyze and evaluate prompt quality',
      color: 'from-blue-500 to-cyan-600',
      bgColor: 'bg-blue-500/10',
    },
    {
      id: 'improver',
      icon: Sparkles,
      title: isRTL ? 'محسّن الأوامر' : 'Prompt Improver',
      description: isRTL 
        ? 'تحسين الأوامر الضعيفة وجعلها أكثر فعالية'
        : 'Improve weak prompts',
      color: 'from-purple-500 to-pink-600',
      bgColor: 'bg-purple-500/10',
    },
    {
      id: 'optimizer',
      icon: RefreshCw,
      title: isRTL ? 'مُحسّن الأداء' : 'Prompt Optimizer',
      description: isRTL 
        ? 'تحسين الأداء وتقليل الهلوسة'
        : 'Optimize performance and reduce hallucination',
      color: 'from-amber-500 to-yellow-600',
      bgColor: 'bg-amber-500/10',
    },
    {
      id: 'validator',
      icon: AlertTriangle,
      title: isRTL ? 'مُدقق الأوامر' : 'Prompt Validator',
      description: isRTL 
        ? 'التحقق من صحة الأوامر ومنع الأوامر الضعيفة'
        : 'Validate prompts and prevent weak ones',
      color: 'from-indigo-500 to-violet-600',
      bgColor: 'bg-indigo-500/10',
    },
  ];

  const handleProcess = async () => {
    if (!inputText.trim()) {
      toast.error(isRTL ? 'يرجى إدخال النص' : 'Please enter text');
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const response = await supabase.functions.invoke('prompt-engineer', {
        body: {
          service: activeService,
          prompt: inputText,
          language: language,
        },
      });

      if (response.error) throw response.error;

      setResult(response.data);
      toast.success(isRTL ? 'تم بنجاح!' : 'Success!');
    } catch (error) {
      console.error('Error:', error);
      toast.error(isRTL ? 'حدث خطأ أثناء المعالجة' : 'An error occurred');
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

        {result.score !== undefined && (
          <div className="flex items-center gap-4 p-4 bg-muted rounded-lg">
            <div className="text-center">
              <div className={`text-3xl font-bold ${
                result.score >= 80 ? 'text-green-500' : 
                result.score >= 60 ? 'text-yellow-500' : 'text-red-500'
              }`}>
                {result.score}%
              </div>
              <div className="text-xs text-muted-foreground">
                {activeService === 'ai-text-detector' 
                  ? (isRTL ? 'احتمالية AI' : 'AI Probability')
                  : (isRTL ? 'النتيجة' : 'Score')}
              </div>
            </div>
            {result.level && (
              <Badge variant="secondary">{result.level}</Badge>
            )}
          </div>
        )}

        <Card className="bg-muted/50">
          <CardContent className="p-4">
            <pre className="whitespace-pre-wrap text-sm font-mono leading-relaxed">
              {result.output}
            </pre>
          </CardContent>
        </Card>
      </div>
    );
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-16 md:py-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 via-purple-500/10 to-pink-500/20" />
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-primary/10 backdrop-blur-sm border border-primary/20 text-primary px-6 py-2 rounded-full mb-6">
              <FileText className="h-5 w-5" />
              <span className="font-medium">
                {isRTL ? 'أدوات النصوص الذكية' : 'Smart Text Tools'}
              </span>
            </div>
            
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
              <span className="gradient-text">
                {isRTL ? 'أدوات النصوص' : 'Text Tools'}
              </span>
            </h1>
            
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
              {isRTL 
                ? 'كاشف نصوص AI، إعادة الصياغة البشرية، وأدوات تحسين الأوامر'
                : 'AI text detector, human rewriter, and prompt improvement tools'}
            </p>

            <div className="flex flex-wrap justify-center gap-3">
              <Link to="/prompt-services">
                <Button variant="outline" size="lg" className="rounded-full">
                  <Wand2 className="h-5 w-5 mr-2" />
                  {isRTL ? 'هندسة الأوامر' : 'Prompt Engineering'}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="py-12 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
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
                    <h3 className="font-semibold text-xs md:text-sm mb-1">{service.title}</h3>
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
                <div className="space-y-4">
                  <Textarea
                    placeholder={isRTL 
                      ? 'الصق النص الذي تريد تحليله أو معالجته هنا...' 
                      : 'Paste the text you want to analyze or process here...'}
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    rows={8}
                    className="font-mono text-sm"
                  />
                </div>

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
                      {isRTL ? 'تحليل' : 'Analyze'}
                    </>
                  )}
                </Button>

                {renderResult()}
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            {isRTL ? 'اكتشف المزيد من الأدوات' : 'Discover More Tools'}
          </h2>
          <p className="text-lg opacity-90 mb-8 max-w-2xl mx-auto">
            {isRTL 
              ? 'استكشف أدوات الصور والفيديو والمنتجات'
              : 'Explore image, video, and product tools'}
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/image-tools">
              <Button size="lg" variant="secondary" className="rounded-full px-8">
                {isRTL ? 'أدوات الصور' : 'Image Tools'}
              </Button>
            </Link>
            <Link to="/video-tools">
              <Button size="lg" variant="secondary" className="rounded-full px-8">
                {isRTL ? 'أدوات الفيديو' : 'Video Tools'}
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default TextTools;
