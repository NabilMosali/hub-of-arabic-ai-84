import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ExternalLink, ArrowLeft, Globe, Star } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { ReviewSection } from '@/components/tools/ReviewSection';
import { ScreenshotGallery } from '@/components/tools/ScreenshotGallery';

// Tool logo mappings for popular AI tools
const toolLogos: Record<string, string> = {
  'ChatGPT': 'https://upload.wikimedia.org/wikipedia/commons/0/04/ChatGPT_logo.svg',
  'Claude': 'https://upload.wikimedia.org/wikipedia/commons/5/51/Anthropic_logo.svg',
  'Gemini': 'https://upload.wikimedia.org/wikipedia/commons/8/8a/Google_Gemini_logo.svg',
  'Midjourney': 'https://upload.wikimedia.org/wikipedia/commons/e/e6/Midjourney_Emblem.png',
  'DALL-E': 'https://upload.wikimedia.org/wikipedia/commons/0/04/ChatGPT_logo.svg',
  'Stable Diffusion': 'https://upload.wikimedia.org/wikipedia/commons/6/62/Stability_AI_logo.svg',
  'Runway ML': 'https://assets-global.website-files.com/6257adef93867e50d84d30e2/62594fddd654fc29fcc07359_cb8c9f3f9a4dd4c09e85e33fcb8e79cf.png',
  'Synthesia': 'https://cdn.prod.website-files.com/61dc0796f359b6145bc06ea6/64c13e0a5ba02e9bf20e6cee_synthesia-favicon.png',
  'ElevenLabs': 'https://elevenlabs.io/favicon.ico',
  'Copy.ai': 'https://assets-global.website-files.com/628288c5cd3e8411b90a36a4/62e9f9f9c7b93be9e5c3b1f7_Copy.ai%20Favicon.png',
  'Jasper': 'https://assets-global.website-files.com/60e5f2de011b865a7f4a5ea5/64f74d0a26e6c75f2e5d7d79_jasper-logo-new.svg',
  'Notion AI': 'https://upload.wikimedia.org/wikipedia/commons/4/45/Notion_app_logo.png',
  'Grammarly': 'https://static.grammarly.com/assets/files/efe57d016d9efff36da7884c193b646b/favicon.ico',
  'Descript': 'https://www.descript.com/favicon.ico',
  'HeyGen': 'https://www.heygen.com/favicon.ico',
  'Perplexity AI': 'https://www.perplexity.ai/favicon.ico',
  'Sora': 'https://upload.wikimedia.org/wikipedia/commons/0/04/ChatGPT_logo.svg',
  'GitHub Copilot': 'https://github.githubassets.com/favicons/favicon.svg',
  'Replit AI': 'https://replit.com/public/icons/favicon-196.png',
  'Codeium': 'https://codeium.com/favicon.ico',
  'Figma AI': 'https://static.figma.com/app/icon/1/favicon.ico',
  'Canva': 'https://static.canva.com/static/images/favicon.ico',
  'Remove.bg': 'https://www.remove.bg/favicon.ico',
  'Tableau AI': 'https://www.tableau.com/favicon.ico',
  'Beautiful.ai': 'https://www.beautiful.ai/favicon.ico',
  'Otter.ai': 'https://otter.ai/favicon.ico',
  'Murf AI': 'https://murf.ai/favicon.ico',
  'Speechify': 'https://speechify.com/favicon.ico',
  'AdCreative.ai': 'https://www.adcreative.ai/favicon.ico',
  'Surfer SEO': 'https://surferseo.com/favicon.ico'
};

interface Tool {
  id: string;
  name: string;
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

  // Get the best available logo/image
  const getToolLogo = () => {
    if (toolLogos[tool.name]) return toolLogos[tool.name];
    if (tool.image && !tool.image.startsWith('data:')) return tool.image;
    return null;
  };
  
  const logo = getToolLogo();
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

      {/* Hero Section */}
      <section className="relative">
        <div className="container mx-auto px-4 pb-8">
          <div className="relative rounded-3xl overflow-hidden shadow-2xl bg-gradient-to-br from-primary/10 via-accent/10 to-background border border-border">
            <div className="p-8 md:p-12 lg:p-16">
              <div className="flex flex-col lg:flex-row gap-8 items-start">
                {/* Logo/Icon */}
                <div className="w-24 h-24 md:w-32 md:h-32 rounded-2xl bg-background shadow-xl border border-border flex items-center justify-center overflow-hidden flex-shrink-0">
                  {logo ? (
                    <img 
                      src={logo} 
                      alt={tool.name}
                      className="w-full h-full object-contain p-3"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).style.display = 'none';
                        e.currentTarget.parentElement!.innerHTML = `<span class="text-4xl font-bold text-primary">${tool.name.charAt(0)}</span>`;
                      }}
                    />
                  ) : (
                    <span className="text-4xl md:text-5xl font-bold text-primary">{tool.name.charAt(0)}</span>
                  )}
                </div>
                
                {/* Tool Info */}
                <div className="flex-1">
                  <div className="flex flex-wrap gap-2 mb-4">
                    <Badge variant="secondary" className="text-sm px-3 py-1">
                      {tool.pricing}
                    </Badge>
                    <Badge variant="outline" className="text-sm px-3 py-1">
                      {tool.category}
                    </Badge>
                    {tool.country && (
                      <Badge variant="outline" className="text-sm px-3 py-1">
                        <Globe className="h-3 w-3 mr-1" /> {tool.country}
                      </Badge>
                    )}
                  </div>
                  
                  <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-4" dir="ltr">
                    {tool.name}
                  </h1>
                  
                  <p className="text-lg text-muted-foreground max-w-3xl leading-relaxed mb-6">
                    {desc}
                  </p>

                  {/* Stats Row */}
                  <div className="flex flex-wrap gap-4 mb-6">
                    {tool.rating && (
                      <div className="flex items-center gap-2 bg-background rounded-xl px-4 py-2 border border-border">
                        <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
                        <span className="font-bold text-foreground">{tool.rating}/5</span>
                      </div>
                    )}
                    {tool.users && (
                      <div className="flex items-center gap-2 bg-background rounded-xl px-4 py-2 border border-border">
                        <span className="text-lg">👥</span>
                        <span className="font-medium text-foreground">{tool.users}</span>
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

      {/* Features and Languages Section */}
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

      {/* Screenshots Gallery */}
      <section className="py-8">
        <div className="container mx-auto px-4">
          <ScreenshotGallery toolId={tool.id} toolName={tool.name} />
        </div>
      </section>

      {/* Reviews Section */}
      <section className="py-8">
        <div className="container mx-auto px-4">
          <ReviewSection toolId={tool.id} />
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
