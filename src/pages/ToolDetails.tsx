import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ExternalLink, ArrowLeft } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

interface Tool {
  id: string;
  name: string;
  description: string;
  description_ar?: string;
  category: string;
  pricing: 'free' | 'paid' | 'freemium' | string;
  website: string;
  image?: string;
  logo?: string;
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

const ToolDetails: React.FC = () => {
  const { id } = useParams();
  const { isRTL } = useLanguage();
  const [tool, setTool] = useState<Tool | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTool = async () => {
      const { data, error } = await supabase
        .from('ai_tools')
        .select('*')
        .eq('id', id)
        .single();
      if (!error) setTool(data as unknown as Tool);
      setLoading(false);
    };
    fetchTool();
  }, [id]);

  useEffect(() => {
    const title = tool ? `${tool.name} | ${isRTL ? 'تفاصيل الأداة - AI HUB' : 'AI Tool Details - AI HUB'}` : 'AI Tool | AI HUB';
    document.title = title;
    const meta = document.querySelector('meta[name="description"]') || document.createElement('meta');
    meta.setAttribute('name', 'description');
    meta.setAttribute('content', tool ? (tool.description_ar || tool.description || '') : 'AI tool details');
    if (!meta.parentNode) document.head.appendChild(meta);
  }, [tool, isRTL]);

  if (loading) return <div className="container mx-auto px-4 py-16">{isRTL ? 'جارِ التحميل...' : 'Loading...'}</div>;
  if (!tool) return <div className="container mx-auto px-4 py-16">{isRTL ? 'لم يتم العثور على الأداة' : 'Tool not found'}</div>;

  const logo = tool.image || (tool as any).logo;
  const desc = isRTL ? tool.description_ar || tool.description : tool.description;

  return (
    <div className="min-h-screen bg-background">
      {/* Back Button */}
      <div className="container mx-auto px-4 pt-8">
        <Button variant="ghost" asChild className="mb-4">
          <Link to="/tools" className="flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" />
            {isRTL ? 'رجوع إلى الأدوات' : 'Back to Tools'}
          </Link>
        </Button>
      </div>

      {/* Hero Image Section */}
      <section className="relative">
        <div className="container mx-auto px-4 pb-8">
          <div className="relative rounded-3xl overflow-hidden shadow-2xl">
            {tool.image ? (
              <div className="relative h-[400px] md:h-[500px]">
                <img 
                  src={tool.image} 
                  alt={`${tool.name}`}
                  className="w-full h-full object-cover"
                  loading="lazy"
                  onError={(e)=>{(e.currentTarget as HTMLImageElement).src='/placeholder.svg';}}
                />
                {/* Overlay Gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
              </div>
            ) : (
              <div className="h-[400px] md:h-[500px] bg-gradient-to-br from-primary/20 via-accent/20 to-background flex items-center justify-center">
                <div className="text-9xl font-bold text-primary/20">{tool.name.charAt(0)}</div>
              </div>
            )}
            
            {/* Tool Info Overlay */}
            <div className="absolute bottom-0 left-0 right-0 p-8 md:p-12">
              <div className="flex flex-wrap gap-3 mb-4">
                <Badge variant="secondary" className="text-sm px-4 py-2 bg-background/90 backdrop-blur-sm">
                  {tool.pricing}
                </Badge>
                <Badge variant="outline" className="text-sm px-4 py-2 bg-background/90 backdrop-blur-sm">
                  {tool.category}
                </Badge>
                {tool.country && (
                  <Badge variant="outline" className="text-sm px-4 py-2 bg-background/90 backdrop-blur-sm">
                    {tool.country}
                  </Badge>
                )}
              </div>
              
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-4 drop-shadow-lg">
                {tool.name}
              </h1>
              
              <p className="text-lg md:text-xl text-muted-foreground max-w-3xl leading-relaxed mb-6">
                {desc}
              </p>

              {/* Stats Row */}
              <div className="flex flex-wrap gap-6 mb-6">
                {tool.rating && (
                  <div className="flex items-center gap-2 bg-background/90 backdrop-blur-sm rounded-xl px-4 py-3">
                    <span className="text-2xl">⭐</span>
                    <div>
                      <div className="text-lg font-bold text-foreground">{tool.rating}/5</div>
                      <div className="text-xs text-muted-foreground">{isRTL ? 'التقييم' : 'Rating'}</div>
                    </div>
                  </div>
                )}
                {tool.users && (
                  <div className="flex items-center gap-2 bg-background/90 backdrop-blur-sm rounded-xl px-4 py-3">
                    <span className="text-2xl">👥</span>
                    <div>
                      <div className="text-lg font-bold text-foreground">{tool.users}</div>
                      <div className="text-xs text-muted-foreground">{isRTL ? 'المستخدمون' : 'Users'}</div>
                    </div>
                  </div>
                )}
              </div>
              
              <Button size="lg" className="ai-button-primary shadow-xl" asChild>
                <a href={tool.website} target="_blank" rel="noopener noreferrer">
                  {isRTL ? 'زيارة الموقع الرسمي' : 'Visit Official Website'} 
                  <ExternalLink className="h-5 w-5 ml-2 rtl:mr-2 rtl:ml-0" />
                </a>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Detailed Information */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          {/* Main Detailed Description */}
          {(tool.detailed_description || tool.detailed_description_ar) && (
            <div className="max-w-4xl mx-auto mb-12">
              <Card className="border-2">
                <CardHeader>
                  <CardTitle className="text-3xl text-center">
                    {isRTL ? 'نظرة شاملة على الأداة' : 'Tool Overview'}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-lg leading-relaxed text-muted-foreground whitespace-pre-line">
                    {isRTL 
                      ? tool.detailed_description_ar || tool.detailed_description
                      : tool.detailed_description || tool.detailed_description_ar
                    }
                  </p>
                </CardContent>
              </Card>
            </div>
          )}

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Use Cases */}
            {((tool.use_cases && tool.use_cases.length > 0) || (tool.use_cases_ar && tool.use_cases_ar.length > 0)) && (
              <Card className="shadow-lg">
                <CardHeader className="bg-gradient-to-r from-primary/10 to-accent/10">
                  <CardTitle className="text-2xl flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
                      <span className="text-2xl">🎯</span>
                    </div>
                    {isRTL ? 'حالات الاستخدام' : 'Use Cases'}
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    {(isRTL 
                      ? (tool.use_cases_ar || tool.use_cases || [])
                      : (tool.use_cases || tool.use_cases_ar || [])
                    ).map((useCase, i) => (
                      <div key={i} className="flex items-start gap-3 p-4 rounded-xl bg-background hover:bg-muted/50 transition-colors border border-border">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center flex-shrink-0 mt-1">
                          <span className="text-white font-bold text-sm">{i + 1}</span>
                        </div>
                        <p className="text-foreground leading-relaxed flex-1">{useCase}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Advantages */}
            {((tool.advantages && tool.advantages.length > 0) || (tool.advantages_ar && tool.advantages_ar.length > 0)) && (
              <Card className="shadow-lg">
                <CardHeader className="bg-gradient-to-r from-accent/10 to-secondary/10">
                  <CardTitle className="text-2xl flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-accent/20 flex items-center justify-center">
                      <span className="text-2xl">⭐</span>
                    </div>
                    {isRTL ? 'المميزات الرئيسية' : 'Key Advantages'}
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    {(isRTL 
                      ? (tool.advantages_ar || tool.advantages || [])
                      : (tool.advantages || tool.advantages_ar || [])
                    ).map((advantage, i) => (
                      <div key={i} className="flex items-start gap-3 p-4 rounded-xl bg-background hover:bg-muted/50 transition-colors border border-border">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center flex-shrink-0">
                          <span className="text-white text-lg">✓</span>
                        </div>
                        <p className="text-foreground leading-relaxed flex-1">{advantage}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </section>

      {/* Original Features and Languages Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12">
            {/* Features */}
            {tool.features?.length ? (
              <div className="bg-card rounded-2xl p-8 border border-border shadow-sm">
                <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                    <span className="text-primary">✨</span>
                  </div>
                  {isRTL ? 'الميزات الرئيسية' : 'Key Features'}
                </h2>
                <div className="space-y-4">
                  {tool.features.map((feature, i) => (
                    <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-background/50">
                      <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center mt-0.5 flex-shrink-0">
                        <span className="text-primary text-xs">✓</span>
                      </div>
                      <p className="text-foreground leading-relaxed">{feature}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {/* Languages & Additional Info */}
            <div className="space-y-8">
              {tool.supported_languages?.length ? (
                <div className="bg-card rounded-2xl p-8 border border-border shadow-sm">
                  <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center">
                      <span className="text-accent">🌐</span>
                    </div>
                    {isRTL ? 'اللغات المدعومة' : 'Supported Languages'}
                  </h2>
                  <div className="flex flex-wrap gap-3">
                    {tool.supported_languages.map((language, i) => (
                      <Badge key={i} variant="outline" className="px-4 py-2 text-sm">
                        {language}
                      </Badge>
                    ))}
                  </div>
                </div>
              ) : null}

              {/* Tool Details */}
              <div className="bg-card rounded-2xl p-8 border border-border shadow-sm">
                <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-secondary/10 flex items-center justify-center">
                    <span className="text-secondary">ℹ️</span>
                  </div>
                  {isRTL ? 'معلومات إضافية' : 'Additional Information'}
                </h2>
                <div className="space-y-4">
                  <div className="flex justify-between items-center py-3 border-b border-border/50">
                    <span className="text-muted-foreground">
                      {isRTL ? 'نموذج التسعير' : 'Pricing Model'}
                    </span>
                    <Badge variant="secondary">{tool.pricing}</Badge>
                  </div>
                  <div className="flex justify-between items-center py-3 border-b border-border/50">
                    <span className="text-muted-foreground">
                      {isRTL ? 'الفئة' : 'Category'}
                    </span>
                    <Badge variant="outline">{tool.category}</Badge>
                  </div>
                  {tool.country && (
                    <div className="flex justify-between items-center py-3 border-b border-border/50">
                      <span className="text-muted-foreground">
                        {isRTL ? 'البلد' : 'Country'}
                      </span>
                      <span className="text-foreground">{tool.country}</span>
                    </div>
                  )}
                  {tool.created_at && (
                    <div className="flex justify-between items-center py-3">
                      <span className="text-muted-foreground">
                        {isRTL ? 'تاريخ الإضافة' : 'Added Date'}
                      </span>
                      <span className="text-foreground">
                        {new Date(tool.created_at).toLocaleDateString(isRTL ? 'ar-SA' : 'en-US')}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-16 bg-gradient-to-r from-primary/5 to-accent/5 border-t border-border">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-foreground mb-4">
            {isRTL ? 'جاهز لتجربة هذه الأداة؟' : 'Ready to try this tool?'}
          </h2>
          <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
            {isRTL 
              ? 'ابدأ استخدام هذه الأداة المبتكرة واكتشف كيف يمكنها تحسين سير عملك وزيادة إنتاجيتك.'
              : 'Start using this innovative tool and discover how it can improve your workflow and boost your productivity.'
            }
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="ai-button-primary" asChild>
              <a href={tool.website} target="_blank" rel="noopener noreferrer">
                {isRTL ? 'ابدأ الآن' : 'Get Started Now'}
                <ExternalLink className="h-5 w-5 ml-2 rtl:mr-2 rtl:ml-0" />
              </a>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link to="/tools">
                {isRTL ? 'استكشف أدوات أخرى' : 'Explore More Tools'}
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ToolDetails;
