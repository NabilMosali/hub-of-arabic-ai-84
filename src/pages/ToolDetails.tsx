import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ExternalLink, ArrowLeft, Globe, Star, Bookmark, Share2, CheckCircle2, Target, Users, HelpCircle, Lightbulb } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { ReviewSection } from '@/components/tools/ReviewSection';
import { ScreenshotGallery } from '@/components/tools/ScreenshotGallery';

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
}

interface SimilarTool {
  id: string;
  name: string;
  name_ar?: string;
  description: string;
  description_ar?: string;
  image?: string;
  pricing: string;
  category: string;
}

const ToolDetails: React.FC = () => {
  const { id } = useParams();
  const { isRTL } = useLanguage();
  const [tool, setTool] = useState<Tool | null>(null);
  const [similarTools, setSimilarTools] = useState<SimilarTool[]>([]);
  const [loading, setLoading] = useState(true);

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
          .select('id, name, name_ar, description, description_ar, image, pricing, category')
          .eq('category', data.category)
          .neq('id', id)
          .limit(4);
        
        if (similar) setSimilarTools(similar as SimilarTool[]);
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
    return `https://www.google.com/s2/favicons?domain=${new URL(tool.website).hostname}&sz=256`;
  };

  const getPricingLabel = () => {
    if (tool.pricing === 'free') return isRTL ? 'مجاني' : 'Free';
    if (tool.pricing === 'paid') return isRTL ? 'مدفوع' : 'Paid';
    if (tool.pricing === 'freemium') return isRTL ? 'مجاني جزئياً' : 'Freemium';
    return tool.pricing;
  };

  const detailedDesc = isRTL 
    ? tool.detailed_description_ar || tool.detailed_description 
    : tool.detailed_description || tool.detailed_description_ar;
  
  const useCases = isRTL 
    ? (tool.use_cases_ar || tool.use_cases || [])
    : (tool.use_cases || tool.use_cases_ar || []);
  
  const advantages = isRTL 
    ? (tool.advantages_ar || tool.advantages || [])
    : (tool.advantages || tool.advantages_ar || []);

  return (
    <div className="min-h-screen bg-background">
      {/* Breadcrumb */}
      <div className="border-b border-border bg-card/50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-2 text-sm">
            <Link to="/" className="text-muted-foreground hover:text-primary transition-colors">
              {isRTL ? 'الرئيسية' : 'Home'}
            </Link>
            <span className="text-muted-foreground">/</span>
            <Link to="/tools" className="text-muted-foreground hover:text-primary transition-colors">
              {isRTL ? 'الأدوات' : 'Tools'}
            </Link>
            <span className="text-muted-foreground">/</span>
            <span className="text-foreground font-medium" dir="ltr">{tool.name}</span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          
          {/* Sidebar - Categories */}
          <aside className="lg:col-span-1 order-2 lg:order-1">
            <Card className="sticky top-24 bg-card/80 backdrop-blur-sm border-border">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold text-foreground mb-4 text-center">
                  {isRTL ? 'أحدث الأقسام المضافة' : 'Latest Categories'}
                </h3>
                <div className="space-y-2">
                  {['التلخيص', 'ملابس وموضة', 'فحص الصور', 'مقابلة العمل', 'التقاط الحركة (MOTION CAPTURE)', 'الإعلانات', 'اللياقة البدنية'].map((cat, i) => (
                    <Link 
                      key={i}
                      to={`/tools?category=${cat}`}
                      className="block px-4 py-2 rounded-full bg-background hover:bg-primary/10 text-muted-foreground hover:text-primary transition-all text-center text-sm border border-border/50 hover:border-primary/30"
                    >
                      {cat}
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>
          </aside>

          {/* Main Content Area */}
          <main className="lg:col-span-2 order-1 lg:order-2">
            {/* Tool Header */}
            <div className="mb-8">
              <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6" dir="ltr">
                {tool.name}
              </h1>

              {/* Tool Image Card */}
              <Card className="overflow-hidden border-2 border-border bg-gradient-to-br from-card to-muted/20">
                <CardContent className="p-0">
                  <div className="aspect-video relative bg-gradient-to-br from-primary/5 to-accent/5 flex items-center justify-center overflow-hidden">
                    <img 
                      src={getToolImage()}
                      alt={tool.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = `https://via.placeholder.com/800x450/1a1a2e/ffffff?text=${encodeURIComponent(tool.name)}`;
                      }}
                    />
                  </div>
                  
                  {/* Action Bar */}
                  <div className="p-4 flex items-center justify-between border-t border-border bg-card/80">
                    <Button size="lg" className="gap-2 bg-primary hover:bg-primary/90" asChild>
                      <a href={tool.website} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="h-4 w-4" />
                        {isRTL ? 'زيارة الموقع' : 'Visit Website'}
                      </a>
                    </Button>
                    
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Bookmark className="h-5 w-5" />
                        <span className="text-sm">{getPricingLabel()}</span>
                      </div>
                      <Badge variant="secondary" className="px-3 py-1">
                        {tool.category}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Article Content */}
            <article className="prose prose-lg dark:prose-invert max-w-none">
              
              {/* Main Title & Introduction */}
              <div className="bg-gradient-to-r from-primary/5 to-accent/5 rounded-2xl p-8 mb-8 border border-border">
                <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4 flex items-center gap-3">
                  <span className="text-3xl">🤖</span>
                  {tool.name}: {isRTL ? 'نظرة شاملة' : 'Complete Overview'}
                </h2>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  {isRTL ? tool.description_ar || tool.description : tool.description}
                </p>
              </div>

              {/* What is this tool */}
              {detailedDesc && (
                <section className="mb-10">
                  <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                      <HelpCircle className="h-5 w-5 text-blue-500" />
                    </div>
                    {isRTL ? `ما هي أداة ${tool.name}؟` : `What is ${tool.name}?`}
                  </h2>
                  <div className="bg-card rounded-xl p-6 border border-border">
                    <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
                      {detailedDesc}
                    </p>
                  </div>
                </section>
              )}

              {/* Key Features / Advantages */}
              {advantages.length > 0 && (
                <section className="mb-10">
                  <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-yellow-500/10 flex items-center justify-center">
                      <Star className="h-5 w-5 text-yellow-500" />
                    </div>
                    {isRTL ? `المميزات الرئيسية لأداة ${tool.name}` : `Key Features of ${tool.name}`}
                  </h2>
                  <div className="space-y-4">
                    {advantages.map((advantage, i) => (
                      <div 
                        key={i}
                        className="bg-card rounded-xl p-5 border border-border hover:border-primary/30 transition-all hover:shadow-lg"
                      >
                        <div className="flex items-start gap-4">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center flex-shrink-0 text-white font-bold">
                            {i + 1}
                          </div>
                          <p className="text-foreground leading-relaxed flex-1">{advantage}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Use Cases */}
              {useCases.length > 0 && (
                <section className="mb-10">
                  <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center">
                      <Target className="h-5 w-5 text-green-500" />
                    </div>
                    {isRTL ? 'حالات الاستخدام والتطبيقات' : 'Use Cases & Applications'}
                  </h2>
                  <div className="grid md:grid-cols-2 gap-4">
                    {useCases.map((useCase, i) => (
                      <div 
                        key={i}
                        className="bg-card rounded-xl p-5 border border-border hover:border-green-500/30 transition-all hover:shadow-lg"
                      >
                        <div className="flex items-start gap-3">
                          <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0 mt-1" />
                          <p className="text-muted-foreground leading-relaxed">{useCase}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Features List */}
              {tool.features && tool.features.length > 0 && (
                <section className="mb-10">
                  <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center">
                      <Lightbulb className="h-5 w-5 text-purple-500" />
                    </div>
                    {isRTL ? 'الميزات التقنية' : 'Technical Features'}
                  </h2>
                  <div className="grid md:grid-cols-2 gap-3">
                    {tool.features.map((feature, i) => (
                      <div 
                        key={i}
                        className="flex items-center gap-3 bg-card rounded-lg px-4 py-3 border border-border"
                      >
                        <span className="text-primary">✨</span>
                        <span className="text-foreground">{feature}</span>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Who can benefit */}
              <section className="mb-10">
                <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center">
                    <Users className="h-5 w-5 text-orange-500" />
                  </div>
                  {isRTL ? `من يمكنه الاستفادة من ${tool.name}؟` : `Who Can Benefit from ${tool.name}?`}
                </h2>
                <div className="bg-gradient-to-br from-orange-500/5 to-amber-500/5 rounded-xl p-6 border border-orange-500/20">
                  <div className="grid md:grid-cols-2 gap-4">
                    {[
                      isRTL ? 'المحترفون والمبدعون' : 'Professionals & Creators',
                      isRTL ? 'الشركات الصغيرة والمتوسطة' : 'Small & Medium Businesses',
                      isRTL ? 'المطورون والمبرمجون' : 'Developers & Engineers',
                      isRTL ? 'الطلاب والباحثون' : 'Students & Researchers',
                    ].map((item, i) => (
                      <div key={i} className="flex items-center gap-3">
                        <span className="text-orange-500">👤</span>
                        <span className="text-foreground">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* Supported Languages */}
              {tool.supported_languages && tool.supported_languages.length > 0 && (
                <section className="mb-10">
                  <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center">
                      <Globe className="h-5 w-5 text-cyan-500" />
                    </div>
                    {isRTL ? 'اللغات المدعومة' : 'Supported Languages'}
                  </h2>
                  <div className="flex flex-wrap gap-3">
                    {tool.supported_languages.map((lang, i) => (
                      <Badge key={i} variant="outline" className="px-4 py-2 text-sm">
                        🌐 {lang}
                      </Badge>
                    ))}
                  </div>
                </section>
              )}

              {/* Additional Info Card */}
              <section className="mb-10">
                <Card className="overflow-hidden">
                  <CardContent className="p-0">
                    <div className="bg-gradient-to-r from-primary/10 to-accent/10 p-4 border-b border-border">
                      <h3 className="font-bold text-foreground flex items-center gap-2">
                        ℹ️ {isRTL ? 'معلومات إضافية' : 'Additional Information'}
                      </h3>
                    </div>
                    <div className="p-6 space-y-4">
                      <div className="flex justify-between items-center py-2 border-b border-border/50">
                        <span className="text-muted-foreground">{isRTL ? 'نموذج التسعير' : 'Pricing'}</span>
                        <Badge variant="secondary">{getPricingLabel()}</Badge>
                      </div>
                      <div className="flex justify-between items-center py-2 border-b border-border/50">
                        <span className="text-muted-foreground">{isRTL ? 'الفئة' : 'Category'}</span>
                        <Badge variant="outline">{tool.category}</Badge>
                      </div>
                      {tool.rating && (
                        <div className="flex justify-between items-center py-2 border-b border-border/50">
                          <span className="text-muted-foreground">{isRTL ? 'التقييم' : 'Rating'}</span>
                          <div className="flex items-center gap-1">
                            <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                            <span className="font-bold">{tool.rating}/5</span>
                          </div>
                        </div>
                      )}
                      {tool.users && (
                        <div className="flex justify-between items-center py-2 border-b border-border/50">
                          <span className="text-muted-foreground">{isRTL ? 'المستخدمون' : 'Users'}</span>
                          <span className="text-foreground">{tool.users}</span>
                        </div>
                      )}
                      {tool.country && (
                        <div className="flex justify-between items-center py-2">
                          <span className="text-muted-foreground">{isRTL ? 'البلد' : 'Country'}</span>
                          <span className="text-foreground">{tool.country}</span>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </section>

              {/* Conclusion */}
              <section className="mb-10">
                <div className="bg-gradient-to-r from-primary/10 via-accent/10 to-secondary/10 rounded-2xl p-8 border border-border">
                  <h2 className="text-2xl font-bold text-foreground mb-4">
                    📝 {isRTL ? 'الخلاصة' : 'Conclusion'}
                  </h2>
                  <p className="text-muted-foreground leading-relaxed mb-6">
                    {isRTL 
                      ? `تُعد ${tool.name} أداة متميزة في مجال ${tool.category}. بفضل مميزاتها المتقدمة وسهولة استخدامها، تقدم حلاً متكاملاً للمستخدمين الباحثين عن أدوات ذكاء اصطناعي موثوقة وفعالة.`
                      : `${tool.name} is an outstanding tool in the ${tool.category} category. With its advanced features and ease of use, it provides a comprehensive solution for users seeking reliable and effective AI tools.`
                    }
                  </p>
                  <Button size="lg" className="w-full sm:w-auto" asChild>
                    <a href={tool.website} target="_blank" rel="noopener noreferrer">
                      {isRTL ? 'زيارة الموقع الرسمي' : 'Visit Official Website'}
                      <ExternalLink className="h-4 w-4 ml-2" />
                    </a>
                  </Button>
                </div>
              </section>

              {/* Share Section */}
              <section className="mb-10">
                <div className="flex items-center justify-center gap-4 py-6 border-y border-border">
                  <span className="text-muted-foreground">{isRTL ? 'مشاركة:' : 'Share:'}</span>
                  <Button variant="outline" size="icon" className="rounded-full">
                    <Share2 className="h-4 w-4" />
                  </Button>
                </div>
              </section>
            </article>

            {/* Screenshots */}
            <section className="mb-10">
              <ScreenshotGallery toolId={tool.id} toolName={tool.name} />
            </section>

            {/* Reviews */}
            <section className="mb-10">
              <ReviewSection toolId={tool.id} />
            </section>

            {/* Similar Tools */}
            {similarTools.length > 0 && (
              <section className="mb-10">
                <h2 className="text-2xl font-bold text-foreground mb-6">
                  {isRTL ? 'أدوات مشابهة' : 'Similar Tools'}
                </h2>
                <div className="grid md:grid-cols-2 gap-4">
                  {similarTools.map((similar) => (
                    <Link 
                      key={similar.id}
                      to={`/tools/${similar.id}`}
                      className="group"
                    >
                      <Card className="overflow-hidden hover:shadow-lg transition-all hover:border-primary/30">
                        <CardContent className="p-4 flex items-center gap-4">
                          <div className="w-16 h-16 rounded-xl bg-muted flex items-center justify-center overflow-hidden flex-shrink-0">
                            {similar.image && !similar.image.startsWith('data:') ? (
                              <img 
                                src={similar.image} 
                                alt={similar.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <span className="text-2xl font-bold text-primary">{similar.name.charAt(0)}</span>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-bold text-foreground group-hover:text-primary transition-colors" dir="ltr">
                              {similar.name}
                            </h3>
                            <p className="text-sm text-muted-foreground line-clamp-1">
                              {isRTL ? similar.description_ar || similar.description : similar.description}
                            </p>
                            <Badge variant="outline" className="mt-2 text-xs">
                              {similar.pricing === 'free' ? (isRTL ? 'مجاني' : 'Free') : similar.pricing}
                            </Badge>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default ToolDetails;
