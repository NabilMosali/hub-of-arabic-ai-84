import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
      {/* Hero Section with Large Image */}
      <section className="relative py-20 bg-gradient-to-br from-primary/5 to-accent/5 border-b border-border">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-4 mb-8">
            <Button variant="ghost" asChild>
              <Link to="/tools">
                <ArrowLeft className="h-4 w-4" /> {isRTL ? 'رجوع إلى الأدوات' : 'Back to Tools'}
              </Link>
            </Button>
          </div>
          
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Tool Info */}
            <div>
              <div className="flex items-center gap-4 mb-6">
                <div className="w-20 h-20 rounded-2xl bg-background border-2 border-border shadow-lg flex items-center justify-center overflow-hidden">
                  {logo ? (
                    <img 
                      src={logo} 
                      alt={`${tool.name} logo`} 
                      className="w-full h-full object-cover" 
                      loading="lazy" 
                      onError={(e)=>{(e.currentTarget as HTMLImageElement).src='/placeholder.svg';}} 
                    />
                  ) : (
                    <span className="font-bold text-2xl text-primary">{tool.name.charAt(0)}</span>
                  )}
                </div>
                <div>
                  <h1 className="text-4xl font-bold text-foreground mb-2">{tool.name}</h1>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="secondary" className="text-sm px-3 py-1">{tool.pricing}</Badge>
                    <Badge variant="outline" className="text-sm px-3 py-1">{tool.category}</Badge>
                    {tool.country && (
                      <Badge variant="outline" className="text-sm px-3 py-1">
                        {tool.country}
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
              
              <p className="text-lg text-muted-foreground leading-relaxed mb-6">{desc}</p>
              
              {/* Stats */}
              <div className="grid grid-cols-2 gap-4 mb-8">
                {tool.rating && (
                  <div className="bg-background/50 rounded-lg p-4 border border-border">
                    <div className="text-2xl font-bold text-primary mb-1">
                      {tool.rating}/5
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {isRTL ? 'التقييم' : 'Rating'}
                    </div>
                  </div>
                )}
                {tool.users && (
                  <div className="bg-background/50 rounded-lg p-4 border border-border">
                    <div className="text-2xl font-bold text-primary mb-1">
                      {tool.users}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {isRTL ? 'المستخدمون' : 'Users'}
                    </div>
                  </div>
                )}
              </div>
              
              <Button size="lg" className="ai-button-primary" asChild>
                <a href={tool.website} target="_blank" rel="noopener noreferrer">
                  {isRTL ? 'زيارة الموقع الرسمي' : 'Visit Official Website'} 
                  <ExternalLink className="h-5 w-5 ml-2 rtl:mr-2 rtl:ml-0" />
                </a>
              </Button>
            </div>
            
            {/* Tool Image/Screenshot */}
            <div className="relative">
              <div className="aspect-video rounded-2xl overflow-hidden bg-muted border border-border shadow-xl">
                {tool.image ? (
                  <img 
                    src={tool.image} 
                    alt={`${tool.name} screenshot`}
                    className="w-full h-full object-cover"
                    loading="lazy"
                    onError={(e)=>{(e.currentTarget as HTMLImageElement).src='/placeholder.svg';}}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/10 to-accent/10">
                    <div className="text-center">
                      <div className="text-6xl mb-4 opacity-20">{tool.name.charAt(0)}</div>
                      <p className="text-muted-foreground">
                        {isRTL ? 'لا توجد صورة متاحة' : 'No image available'}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Detailed Information */}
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
