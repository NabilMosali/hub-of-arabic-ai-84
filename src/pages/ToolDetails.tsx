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
      <section className="py-10 border-b border-border">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-4 mb-6">
            <Button variant="ghost" asChild>
              <Link to="/tools">
                <ArrowLeft className="h-4 w-4" /> {isRTL ? 'رجوع' : 'Back'}
              </Link>
            </Button>
          </div>
          <div className="flex items-start gap-6">
            <div className="w-16 h-16 rounded-xl bg-muted flex items-center justify-center overflow-hidden border border-border">
              {logo ? (
                <img src={logo} alt={`${tool.name} logo`} className="w-full h-full object-cover" loading="lazy" onError={(e)=>{(e.currentTarget as HTMLImageElement).src='/placeholder.svg';}} />
              ) : (
                <span className="font-bold">{tool.name.charAt(0)}</span>
              )}
            </div>
            <div>
              <h1 className="heading-lg mb-2">{tool.name}</h1>
              <div className="flex flex-wrap gap-2 mb-3">
                <Badge variant="secondary">{tool.pricing}</Badge>
                <Badge variant="outline">{tool.category}</Badge>
              </div>
              <p className="text-muted-foreground max-w-3xl">{desc}</p>
              <div className="mt-4">
                <Button className="ai-button-primary" asChild>
                  <a href={tool.website} target="_blank" rel="noopener noreferrer">
                    {isRTL ? 'زيارة الموقع' : 'Visit Website'} <ExternalLink className="h-4 w-4 ml-2 rtl:mr-2 rtl:ml-0" />
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {(tool.features?.length || tool.supported_languages?.length) && (
        <section className="py-12">
          <div className="container mx-auto px-4 grid md:grid-cols-2 gap-8">
            {tool.features?.length ? (
              <div>
                <h2 className="font-semibold text-foreground mb-3">{isRTL ? 'الميزات' : 'Features'}</h2>
                <ul className="list-disc ml-5 rtl:ml-0 rtl:mr-5 text-muted-foreground">
                  {tool.features.map((f, i) => (
                    <li key={i}>{f}</li>
                  ))}
                </ul>
              </div>
            ) : null}
            {tool.supported_languages?.length ? (
              <div>
                <h2 className="font-semibold text-foreground mb-3">{isRTL ? 'اللغات المدعومة' : 'Supported Languages'}</h2>
                <div className="flex flex-wrap gap-2">
                  {tool.supported_languages.map((l, i) => (
                    <Badge key={i} variant="outline">{l}</Badge>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </section>
      )}
    </div>
  );
};

export default ToolDetails;
