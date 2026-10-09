import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { ExternalLink, Star, CheckCircle2, Globe, Users, Zap, Target, Award, Share2, Copy, Check, HelpCircle, ListOrdered } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import ToolTipsSection from '@/components/tools/ToolTipsSection';
import { ReviewSection } from '@/components/tools/ReviewSection';
import { ScreenshotGallery } from '@/components/tools/ScreenshotGallery';
import { ToolVideo } from '@/components/tools/ToolVideo';
import { ToolComparison } from '@/components/tools/ToolComparison';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

interface Tool {
  id: string;
  name: string;
  name_ar?: string;
  description: string;
  description_ar?: string;
  category: string;
  pricing: 'free' | 'paid' | 'freemium' | string;
  website: string;
  image?: string;
  features?: string[];
  supported_languages?: string[];
  rating?: number;
  users?: string;
  country?: string;
  created_at?: string;
  detailed_description?: string;
  detailed_description_ar?: string;
  use_cases?: string[];
  use_cases_ar?: string[];
  advantages?: string[];
  advantages_ar?: string[];
  video_url?: string;
}

interface SimilarTool {
  id: string;
  name: string;
  name_ar?: string;
  description: string;
  description_ar?: string;
  image?: string;
  pricing: string;
  rating?: number;
  features?: string[];
  website: string;
  category: string;
}

interface FAQ {
  id: string;
  question: string;
  question_ar: string | null;
  answer: string;
  answer_ar: string | null;
  display_order: number | null;
}

interface HowItWorks {
  id: string;
  step_number: number;
  title: string;
  title_ar: string | null;
  description: string | null;
  description_ar: string | null;
  icon: string | null;
}

const ToolDetails: React.FC = () => {
  const { id } = useParams();
  const { isRTL } = useLanguage();
  const [tool, setTool] = useState<Tool | null>(null);
  const [similarTools, setSimilarTools] = useState<SimilarTool[]>([]);
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [howItWorks, setHowItWorks] = useState<HowItWorks[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchTool = async () => {
      const { data, error } = await supabase
        .from('ai_tools')
        .select('*')
        .eq('id', id)
        .single();
      
      if (!error && data) {
        setTool(data as unknown as Tool);
        
        // Fetch similar tools from same category
        const { data: similar } = await supabase
          .from('ai_tools')
          .select('id, name, name_ar, description, description_ar, image, pricing, rating, features, website, category')
          .eq('category', data.category)
          .neq('id', id)
          .limit(12);
        
        if (similar) setSimilarTools(similar as SimilarTool[]);

        // Fetch FAQs
        const { data: faqData } = await supabase
          .from('tool_faqs')
          .select('*')
          .eq('tool_id', id)
          .order('display_order', { ascending: true });
        
        if (faqData) setFaqs(faqData as FAQ[]);

        // Fetch How It Works
        const { data: howData } = await supabase
          .from('tool_how_it_works')
          .select('*')
          .eq('tool_id', id)
          .order('step_number', { ascending: true });
        
        if (howData) setHowItWorks(howData as HowItWorks[]);
      }
      setLoading(false);
    };
    fetchTool();
  }, [id]);

  useEffect(() => {
    if (tool) {
      document.title = `${tool.name} | AI HUB`;
    }
  }, [tool]);

  const handleShare = async () => {
    try {
      await navigator.share({
        title: tool?.name,
        url: window.location.href,
      });
    } catch {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      toast.success(isRTL ? 'تم نسخ الرابط!' : 'Link copied!');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">{isRTL ? 'جارِ التحميل...' : 'Loading...'}</p>
        </div>
      </div>
    );
  }

  if (!tool) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-foreground mb-4">404</h1>
          <p className="text-muted-foreground mb-6">{isRTL ? 'لم يتم العثور على الأداة' : 'Tool not found'}</p>
          <Button asChild>
            <Link to="/tools">{isRTL ? 'العودة للأدوات' : 'Back to Tools'}</Link>
          </Button>
        </div>
      </div>
    );
  }

  const getToolImage = () => {
    if (tool.image && !tool.image.startsWith('data:')) return tool.image;
    try {
      return `https://www.google.com/s2/favicons?domain=${new URL(tool.website).hostname}&sz=256`;
    } catch {
      return '/placeholder.svg';
    }
  };

  const getPricingLabel = () => {
    if (tool.pricing === 'free') return isRTL ? 'مجاني' : 'Free';
    if (tool.pricing === 'paid') return isRTL ? 'مدفوع' : 'Paid';
    if (tool.pricing === 'freemium') return isRTL ? 'مجاني + مدفوع' : 'Freemium';
    return tool.pricing;
  };

  const getPricingColor = () => {
    if (tool.pricing === 'free') return 'bg-green-500/20 text-green-400 border-green-500/30';
    if (tool.pricing === 'paid') return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
    return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
  };

  const description = isRTL 
    ? tool.description_ar || tool.description 
    : tool.description;

  const detailedDesc = isRTL 
    ? tool.detailed_description_ar || tool.detailed_description 
    : tool.detailed_description || tool.detailed_description_ar;
  
  const useCases = isRTL 
    ? (tool.use_cases_ar || tool.use_cases || [])
    : (tool.use_cases || tool.use_cases_ar || []);
  
  const advantages = isRTL 
    ? (tool.advantages_ar || tool.advantages || [])
    : (tool.advantages || tool.advantages_ar || []);

  // Categories for sidebar
  const categories = [
    { name: 'التلخيص', nameEn: 'Summarization' },
    { name: 'ملابس وموضة', nameEn: 'Fashion' },
    { name: 'فحص الصور', nameEn: 'Image Analysis' },
    { name: 'مقابلة العمل', nameEn: 'Job Interview' },
    { name: 'التقاط الحركة', nameEn: 'Motion Capture' },
    { name: 'الإعلانات', nameEn: 'Advertising' },
    { name: 'اللياقة البدنية', nameEn: 'Fitness' },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Breadcrumb */}
      <div className="border-b border-border/50 bg-card/30 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center gap-2 text-sm">
            <Link to="/" className="text-muted-foreground hover:text-primary transition-colors">
              {isRTL ? 'الرئيسية' : 'Home'}
            </Link>
            <span className="text-muted-foreground/50">-</span>
            <span className="text-foreground font-medium" dir="ltr">{tool.name}</span>
          </div>
        </div>
      </div>

      {/* Tool Name Header */}
      <div className="container mx-auto px-4 py-6">
        <motion.h1 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl md:text-4xl font-bold text-foreground text-center md:text-right"
          dir="ltr"
        >
          {tool.name}
        </motion.h1>
      </div>

      <div className="container mx-auto px-4 pb-12">
        <div className="grid lg:grid-cols-3 gap-8">
          
          {/* Sidebar - Categories */}
          <aside className="lg:col-span-1 order-2 lg:order-1 space-y-6">
            {/* Categories Card */}
            <Card className="bg-card/80 backdrop-blur-sm border-border/50 overflow-hidden">
              <div className="bg-gradient-to-r from-primary/10 to-accent/10 px-6 py-4 border-b border-border/50">
                <h3 className="text-lg font-bold text-foreground text-center">
                  {isRTL ? 'أحدث الأقسام المضافة' : 'Latest Categories'}
                </h3>
              </div>
              <CardContent className="p-4">
                <div className="space-y-2">
                  {categories.map((cat, i) => (
                    <Link 
                      key={i}
                      to={`/tools?category=${encodeURIComponent(cat.name)}`}
                      className="block px-4 py-2.5 rounded-full bg-muted/50 hover:bg-primary/10 text-muted-foreground hover:text-primary transition-all text-center text-sm border border-transparent hover:border-primary/30"
                    >
                      {isRTL ? cat.name : cat.nameEn}
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Latest Tools Card */}
            <Card className="bg-card/80 backdrop-blur-sm border-border/50 overflow-hidden">
              <div className="bg-gradient-to-r from-accent/10 to-primary/10 px-6 py-4 border-b border-border/50">
                <h3 className="text-lg font-bold text-foreground text-center">
                  {isRTL ? 'أحدث الأدوات' : 'Latest Tools'}
                </h3>
              </div>
              <CardContent className="p-4">
                <div className="space-y-3">
                  {similarTools.slice(0, 5).map((similar) => (
                    <Link 
                      key={similar.id}
                      to={`/tools/${similar.id}`}
                      className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors group"
                    >
                      <div className="w-10 h-10 rounded-lg bg-muted/50 flex items-center justify-center overflow-hidden flex-shrink-0">
                        {similar.image && !similar.image.startsWith('data:') ? (
                          <img 
                            src={similar.image} 
                            alt={similar.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-sm font-bold text-primary">{similar.name.charAt(0)}</span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-foreground group-hover:text-primary transition-colors text-sm truncate" dir="ltr">
                          {similar.name}
                        </p>
                        <p className="text-xs text-muted-foreground">{similar.category}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>
          </aside>

          {/* Main Content Area */}
          <main className="lg:col-span-2 order-1 lg:order-2 space-y-8">
            
            {/* Tool Hero Card - Like aitoolsbot */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card className="overflow-hidden border-border/50 bg-gradient-to-br from-card via-card to-muted/20">
                <CardContent className="p-0">
                  {/* Tool Image/Screenshot Area */}
                  <div className="relative aspect-video bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center overflow-hidden">
                    <img 
                      src={getToolImage()}
                      alt={tool.name}
                      className="w-full h-full object-contain p-8"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = '/placeholder.svg';
                      }}
                    />
                    
                    {/* Category & Pricing Badges */}
                    <div className="absolute top-4 right-4 flex flex-col gap-2">
                      <Badge className="bg-primary/90 hover:bg-primary text-primary-foreground">
                        {tool.category}
                      </Badge>
                    </div>
                  </div>
                  
                  {/* Tool Info Bar */}
                  <div className="p-6 bg-card/90 border-t border-border/50">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <Button 
                          size="lg" 
                          className="gap-2 bg-primary hover:bg-primary/90 shadow-lg shadow-primary/25" 
                          asChild
                        >
                          <a href={tool.website} target="_blank" rel="noopener noreferrer">
                            <ExternalLink className="h-4 w-4" />
                            {isRTL ? 'زيارة الموقع' : 'Visit Website'}
                          </a>
                        </Button>
                        <Badge className={`px-4 py-2 text-sm border ${getPricingColor()}`}>
                          {getPricingLabel()}
                        </Badge>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        {tool.rating && (
                          <div className="flex items-center gap-1 bg-yellow-500/10 px-3 py-1.5 rounded-full">
                            <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                            <span className="font-bold text-yellow-500">{tool.rating}</span>
                          </div>
                        )}
                        <Button 
                          variant="outline" 
                          size="icon" 
                          className="rounded-full"
                          onClick={handleShare}
                        >
                          {copied ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Description Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
                <CardContent className="p-6 md:p-8">
                  <p className="text-lg text-muted-foreground leading-relaxed">
                    {description}
                  </p>
                  
                  {detailedDesc && (
                    <div className="mt-6 pt-6 border-t border-border/50">
                      <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
                        {detailedDesc}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>

            {/* Introduction Video */}
            {tool.video_url && (
              <ToolVideo videoUrl={tool.video_url} toolName={tool.name} />
            )}

            {/* Tool Comparison */}
            <ToolComparison 
              currentTool={{
                id: tool.id,
                name: tool.name,
                name_ar: tool.name_ar,
                pricing: tool.pricing,
                rating: tool.rating,
                features: tool.features,
                website: tool.website,
                image: tool.image,
              }}
              competitors={similarTools}
            />

            <ToolTipsSection name={isRTL ? (tool.name_ar || tool.name) : tool.name} category={tool.category} pricing={tool.pricing} arabicSupport={(tool as any).arabic_support} isRTL={isRTL} />

            {/* Advantages Section */}
            {advantages.length > 0 && (
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <Card className="border-border/50 bg-card/80 backdrop-blur-sm overflow-hidden">
                  <div className="bg-gradient-to-r from-yellow-500/10 to-amber-500/10 px-6 py-4 border-b border-border/50">
                    <h2 className="text-xl font-bold text-foreground flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-yellow-500/20 flex items-center justify-center">
                        <Award className="h-5 w-5 text-yellow-500" />
                      </div>
                      {isRTL ? 'المميزات الرئيسية' : 'Key Features'}
                    </h2>
                  </div>
                  <CardContent className="p-6">
                    <div className="space-y-4">
                      {advantages.map((advantage, i) => (
                        <motion.div 
                          key={i}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.1 * i }}
                          className="flex items-start gap-4 p-4 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors"
                        >
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center flex-shrink-0 text-white font-bold text-sm">
                            {i + 1}
                          </div>
                          <p className="text-foreground leading-relaxed flex-1">{advantage}</p>
                        </motion.div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.section>
            )}

            {/* Use Cases Section */}
            {useCases.length > 0 && (
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <Card className="border-border/50 bg-card/80 backdrop-blur-sm overflow-hidden">
                  <div className="bg-gradient-to-r from-green-500/10 to-emerald-500/10 px-6 py-4 border-b border-border/50">
                    <h2 className="text-xl font-bold text-foreground flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-green-500/20 flex items-center justify-center">
                        <Target className="h-5 w-5 text-green-500" />
                      </div>
                      {isRTL ? 'حالات الاستخدام' : 'Use Cases'}
                    </h2>
                  </div>
                  <CardContent className="p-6">
                    <div className="grid md:grid-cols-2 gap-4">
                      {useCases.map((useCase, i) => (
                        <motion.div 
                          key={i}
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: 0.1 * i }}
                          className="flex items-start gap-3 p-4 rounded-xl bg-muted/30 hover:bg-green-500/5 hover:border-green-500/20 border border-transparent transition-all"
                        >
                          <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
                          <p className="text-muted-foreground leading-relaxed">{useCase}</p>
                        </motion.div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.section>
            )}

            {/* Features List */}
            {tool.features && tool.features.length > 0 && (
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                <Card className="border-border/50 bg-card/80 backdrop-blur-sm overflow-hidden">
                  <div className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 px-6 py-4 border-b border-border/50">
                    <h2 className="text-xl font-bold text-foreground flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center">
                        <Zap className="h-5 w-5 text-purple-500" />
                      </div>
                      {isRTL ? 'الميزات التقنية' : 'Technical Features'}
                    </h2>
                  </div>
                  <CardContent className="p-6">
                    <div className="grid md:grid-cols-2 gap-3">
                      {tool.features.map((feature, i) => (
                        <div 
                          key={i}
                          className="flex items-center gap-3 bg-muted/30 rounded-lg px-4 py-3"
                        >
                          <span className="text-primary">✨</span>
                          <span className="text-foreground">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.section>
            )}

            {/* Supported Languages */}
            {tool.supported_languages && tool.supported_languages.length > 0 && (
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
              >
                <Card className="border-border/50 bg-card/80 backdrop-blur-sm overflow-hidden">
                  <div className="bg-gradient-to-r from-cyan-500/10 to-blue-500/10 px-6 py-4 border-b border-border/50">
                    <h2 className="text-xl font-bold text-foreground flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-cyan-500/20 flex items-center justify-center">
                        <Globe className="h-5 w-5 text-cyan-500" />
                      </div>
                      {isRTL ? 'اللغات المدعومة' : 'Supported Languages'}
                    </h2>
                  </div>
                  <CardContent className="p-6">
                    <div className="flex flex-wrap gap-3">
                      {tool.supported_languages.map((lang, i) => (
                        <Badge key={i} variant="outline" className="px-4 py-2 text-sm">
                          🌐 {lang}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.section>
            )}

            {/* How It Works Section */}
            {howItWorks.length > 0 && (
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.55 }}
              >
                <Card className="border-border/50 bg-card/80 backdrop-blur-sm overflow-hidden">
                  <div className="bg-gradient-to-r from-blue-500/10 to-indigo-500/10 px-6 py-4 border-b border-border/50">
                    <h2 className="text-xl font-bold text-foreground flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center">
                        <ListOrdered className="h-5 w-5 text-blue-500" />
                      </div>
                      {isRTL ? 'كيف تعمل الأداة' : 'How It Works'}
                    </h2>
                  </div>
                  <CardContent className="p-6">
                    <div className="relative">
                      {/* Timeline line */}
                      <div className="absolute top-0 bottom-0 w-0.5 bg-gradient-to-b from-blue-500 via-indigo-500 to-purple-500 left-6 md:left-8" style={{ transform: 'translateX(-50%)' }} />
                      
                      <div className="space-y-6">
                        {howItWorks.map((step, i) => (
                          <motion.div
                            key={step.id}
                            initial={{ opacity: 0, x: isRTL ? 20 : -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.1 * i }}
                            className="relative flex gap-4 md:gap-6"
                          >
                            {/* Step number */}
                            <div className="relative z-10 w-12 h-12 md:w-16 md:h-16 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/25 flex-shrink-0">
                              <span className="text-white font-bold text-lg md:text-xl">{step.step_number}</span>
                            </div>
                            
                            {/* Content */}
                            <div className="flex-1 bg-muted/30 rounded-xl p-4 md:p-5 hover:bg-muted/50 transition-colors border border-transparent hover:border-blue-500/20">
                              <h3 className="font-semibold text-foreground text-lg mb-2">
                                {isRTL ? (step.title_ar || step.title) : step.title}
                              </h3>
                              {(step.description || step.description_ar) && (
                                <p className="text-muted-foreground leading-relaxed">
                                  {isRTL ? (step.description_ar || step.description) : (step.description || step.description_ar)}
                                </p>
                              )}
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.section>
            )}

            {/* FAQ Section */}
            {faqs.length > 0 && (
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
              >
                <Card className="border-border/50 bg-card/80 backdrop-blur-sm overflow-hidden">
                  <div className="bg-gradient-to-r from-orange-500/10 to-amber-500/10 px-6 py-4 border-b border-border/50">
                    <h2 className="text-xl font-bold text-foreground flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-orange-500/20 flex items-center justify-center">
                        <HelpCircle className="h-5 w-5 text-orange-500" />
                      </div>
                      {isRTL ? 'الأسئلة الشائعة' : 'FAQ'}
                    </h2>
                  </div>
                  <CardContent className="p-6">
                    <Accordion type="single" collapsible className="space-y-3">
                      {faqs.map((faq, i) => (
                        <AccordionItem 
                          key={faq.id} 
                          value={faq.id}
                          className="border border-border/50 rounded-xl px-4 bg-muted/20 hover:bg-muted/40 transition-colors data-[state=open]:bg-muted/40"
                        >
                          <AccordionTrigger className="hover:no-underline py-4">
                            <span className="text-foreground font-medium text-right flex-1">
                              {isRTL ? (faq.question_ar || faq.question) : faq.question}
                            </span>
                          </AccordionTrigger>
                          <AccordionContent className="pb-4 text-muted-foreground leading-relaxed">
                            {isRTL ? (faq.answer_ar || faq.answer) : faq.answer}
                          </AccordionContent>
                        </AccordionItem>
                      ))}
                    </Accordion>
                  </CardContent>
                </Card>
              </motion.section>
            )}

            {/* Screenshots */}
            <section>
              <ScreenshotGallery toolId={tool.id} toolName={tool.name} />
            </section>

            {/* Reviews */}
            <section>
              <ReviewSection toolId={tool.id} />
            </section>

            {/* Similar Tools Grid */}
            {similarTools.length > 0 && (
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
              >
                <div className="flex items-center gap-3 mb-6">
                  <h2 className="text-2xl font-bold text-foreground">
                    {isRTL ? 'أدوات مشابهة' : 'Similar Tools'}
                  </h2>
                  <div className="flex-1 h-px bg-border/50"></div>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {similarTools.slice(0, 12).map((similar) => (
                    <Link 
                      key={similar.id}
                      to={`/tools/${similar.id}`}
                      className="group"
                    >
                      <Card className="overflow-hidden hover:shadow-xl transition-all hover:border-primary/30 border-border/50 bg-card/80 h-full">
                        <CardContent className="p-4 flex flex-col items-center text-center">
                          <div className="w-16 h-16 rounded-xl bg-muted/50 flex items-center justify-center overflow-hidden mb-3">
                            {similar.image && !similar.image.startsWith('data:') ? (
                              <img 
                                src={similar.image} 
                                alt={similar.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <span className="text-xl font-bold text-primary">{similar.name.charAt(0)}</span>
                            )}
                          </div>
                          <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors text-sm mb-2 line-clamp-1" dir="ltr">
                            {similar.name}
                          </h3>
                          <Badge 
                            variant="outline" 
                            className={`text-xs ${
                              similar.pricing === 'free' ? 'text-green-500 border-green-500/30' :
                              similar.pricing === 'paid' ? 'text-amber-500 border-amber-500/30' :
                              'text-blue-500 border-blue-500/30'
                            }`}
                          >
                            {similar.pricing === 'free' ? (isRTL ? 'مجاني' : 'Free') : 
                             similar.pricing === 'paid' ? (isRTL ? 'مدفوع' : 'Paid') :
                             (isRTL ? 'مجاني + مدفوع' : 'Freemium')}
                          </Badge>
                        </CardContent>
                      </Card>
                    </Link>
                  ))}
                </div>
              </motion.section>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default ToolDetails;
