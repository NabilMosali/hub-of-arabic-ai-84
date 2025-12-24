import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Copy, Check, Loader2, Zap, FileText, Image, Video, 
  Package, ArrowRight, Share2, Brain
} from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

interface SharedPromptData {
  id: string;
  title: string;
  prompt_content: string;
  tool_type: string;
  platform: string | null;
  output_style: string | null;
  original_idea: string | null;
  created_at: string;
}

const SharedPrompt = () => {
  const { shareId } = useParams<{ shareId: string }>();
  const { language } = useLanguage();
  const isRTL = language === 'ar';
  
  const [prompt, setPrompt] = useState<SharedPromptData | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState(false);

  const toolIcons: Record<string, React.ElementType> = {
    text: FileText,
    image: Image,
    video: Video,
    product: Package,
  };

  const toolColors: Record<string, string> = {
    text: 'from-blue-500 to-cyan-500',
    image: 'from-purple-500 to-pink-500',
    video: 'from-red-500 to-orange-500',
    product: 'from-emerald-500 to-teal-500',
  };

  useEffect(() => {
    const fetchPrompt = async () => {
      if (!shareId) {
        setError(true);
        setLoading(false);
        return;
      }

      try {
        const { data, error: fetchError } = await supabase
          .from('saved_prompts')
          .select('id, title, prompt_content, tool_type, platform, output_style, original_idea, created_at')
          .eq('share_id', shareId)
          .eq('is_public', true)
          .maybeSingle();

        if (fetchError) throw fetchError;
        
        if (!data) {
          setError(true);
        } else {
          setPrompt(data);
        }
      } catch (err) {
        console.error('Error fetching shared prompt:', err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchPrompt();
  }, [shareId]);

  const handleCopy = async () => {
    if (prompt?.prompt_content) {
      await navigator.clipboard.writeText(prompt.prompt_content);
      setCopied(true);
      toast.success(isRTL ? 'تم النسخ!' : 'Copied!');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({
          title: prompt?.title || 'AI Prompt',
          text: isRTL ? 'شاهد هذا الأمر الاحترافي' : 'Check out this professional AI prompt',
          url,
        });
      } else {
        await navigator.clipboard.writeText(url);
        toast.success(isRTL ? 'تم نسخ الرابط!' : 'Link copied!');
      }
    } catch (err) {
      await navigator.clipboard.writeText(url);
      toast.success(isRTL ? 'تم نسخ الرابط!' : 'Link copied!');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !prompt) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <Card className="max-w-md w-full text-center">
          <CardContent className="py-12">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
              <Share2 className="h-8 w-8 text-muted-foreground" />
            </div>
            <h2 className="text-xl font-bold mb-2">
              {isRTL ? 'الأمر غير موجود' : 'Prompt Not Found'}
            </h2>
            <p className="text-muted-foreground mb-6">
              {isRTL 
                ? 'هذا الرابط غير صالح أو تم إلغاء المشاركة'
                : 'This link is invalid or sharing has been disabled'}
            </p>
            <Link to="/prompt-maker">
              <Button>
                <Brain className="h-4 w-4 mr-2" />
                {isRTL ? 'إنشاء أمر جديد' : 'Create New Prompt'}
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const ToolIcon = toolIcons[prompt.tool_type] || FileText;
  const toolColor = toolColors[prompt.tool_type] || 'from-primary to-purple-500';

  return (
    <div className="min-h-screen" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Hero */}
      <section className="relative py-12 md:py-16 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-purple-500/10 to-pink-500/20" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center max-w-2xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-primary/10 backdrop-blur-sm border border-primary/20 text-primary px-4 py-1.5 rounded-full mb-4">
              <Share2 className="h-4 w-4" />
              <span className="text-sm font-medium">
                {isRTL ? 'أمر مشارك' : 'Shared Prompt'}
              </span>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold mb-4">{prompt.title}</h1>
            <div className="flex items-center justify-center gap-3 flex-wrap">
              <Badge className={`bg-gradient-to-r ${toolColor} text-white`}>
                <ToolIcon className="h-3 w-3 mr-1" />
                {prompt.tool_type}
              </Badge>
              {prompt.platform && <Badge variant="secondary">{prompt.platform}</Badge>}
              {prompt.output_style && <Badge variant="outline">{prompt.output_style}</Badge>}
            </div>
          </div>
        </div>
      </section>

      {/* Prompt Content */}
      <section className="py-8">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <Card className="border-2 border-primary/20 shadow-xl">
              <CardHeader className="border-b border-border/50">
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${toolColor} flex items-center justify-center`}>
                      <Zap className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <CardTitle>{isRTL ? 'الأمر' : 'Prompt'}</CardTitle>
                      <CardDescription>
                        {new Date(prompt.created_at).toLocaleDateString(isRTL ? 'ar' : 'en')}
                      </CardDescription>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={handleCopy}>
                      {copied ? <Check className="h-4 w-4 mr-2" /> : <Copy className="h-4 w-4 mr-2" />}
                      {copied ? (isRTL ? 'تم!' : 'Copied!') : (isRTL ? 'نسخ' : 'Copy')}
                    </Button>
                    <Button variant="outline" size="sm" onClick={handleShare}>
                      <Share2 className="h-4 w-4 mr-2" />
                      {isRTL ? 'مشاركة' : 'Share'}
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                <div className="bg-muted/50 rounded-xl p-6 border border-border/50">
                  <pre className="whitespace-pre-wrap text-sm md:text-base font-mono leading-relaxed">
                    {prompt.prompt_content}
                  </pre>
                </div>

                {prompt.original_idea && (
                  <div className="mt-6 p-4 bg-muted/30 rounded-lg">
                    <h4 className="font-semibold mb-2 text-sm text-muted-foreground">
                      {isRTL ? 'الفكرة الأصلية:' : 'Original Idea:'}
                    </h4>
                    <p className="text-sm">{prompt.original_idea}</p>
                  </div>
                )}

                {/* Actions */}
                <div className="flex flex-wrap gap-3 mt-6">
                  <Link to="/prompt-maker" className="flex-1 min-w-[200px]">
                    <Button className="w-full">
                      <Brain className="h-4 w-4 mr-2" />
                      {isRTL ? 'إنشاء أمر مشابه' : 'Create Similar Prompt'}
                    </Button>
                  </Link>
                  <Link to={`/${prompt.tool_type}-tools`} className="flex-1 min-w-[200px]">
                    <Button variant="outline" className="w-full">
                      <ArrowRight className="h-4 w-4 mr-2" />
                      {isRTL ? 'استخدم في الأدوات' : 'Use in Tools'}
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
};

export default SharedPrompt;
