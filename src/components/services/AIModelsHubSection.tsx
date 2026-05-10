import React, { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  ExternalLink, Sparkles, MessageSquare, Image as ImageIcon, Video,
  Music, Brain, Code, Search, Bot
} from 'lucide-react';
import { Link } from 'react-router-dom';

type ModelCategory = 'language' | 'multimodal' | 'image' | 'video' | 'audio' | 'search';

interface HubModel {
  name: string;
  company: string;
  category: ModelCategory;
  badge?: { ar: string; en: string };
  descAr: string;
  descEn: string;
  capabilities: { ar: string; en: string }[];
  demoUrl: string;
  docsUrl?: string;
}

const MODELS: HubModel[] = [
  {
    name: 'GPT-5',
    company: 'OpenAI',
    category: 'language',
    badge: { ar: 'الأقوى', en: 'Flagship' },
    descAr: 'نموذج OpenAI الرائد بقدرات استدلال متقدمة وفهم سياق عميق للمهام المعقدة.',
    descEn: 'OpenAI flagship with advanced reasoning and deep context understanding for complex tasks.',
    capabilities: [
      { ar: 'محادثة', en: 'Chat' },
      { ar: 'كود', en: 'Code' },
      { ar: 'تحليل', en: 'Analysis' },
    ],
    demoUrl: 'https://chat.openai.com',
    docsUrl: 'https://platform.openai.com/docs',
  },
  {
    name: 'Sora',
    company: 'OpenAI',
    category: 'video',
    badge: { ar: 'فيديو', en: 'Video' },
    descAr: 'توليد فيديوهات واقعية من النص مع مشاهد سينمائية بجودة عالية ومدة تصل إلى دقيقة.',
    descEn: 'Generate cinematic, realistic videos from text prompts up to one minute long.',
    capabilities: [
      { ar: 'نص → فيديو', en: 'Text → Video' },
      { ar: 'حركة واقعية', en: 'Realistic motion' },
    ],
    demoUrl: 'https://sora.com',
    docsUrl: 'https://openai.com/sora',
  },
  {
    name: 'Gemini 2.5 Pro',
    company: 'Google',
    category: 'multimodal',
    badge: { ar: 'متعدد الوسائط', en: 'Multimodal' },
    descAr: 'نافذة سياق مليون توكن مع دعم متقدم للنصوص والصور والصوت والفيديو والكود.',
    descEn: '1M-token context window with advanced text, image, audio, video and code support.',
    capabilities: [
      { ar: 'نص', en: 'Text' },
      { ar: 'صور', en: 'Vision' },
      { ar: 'صوت', en: 'Audio' },
    ],
    demoUrl: 'https://gemini.google.com',
    docsUrl: 'https://ai.google.dev',
  },
  {
    name: 'Claude 4 Sonnet',
    company: 'Anthropic',
    category: 'language',
    descAr: 'نموذج Anthropic الأكثر دقة وأماناً، متفوق في البرمجة والتحليل الطويل المدى.',
    descEn: 'Anthropic\'s most accurate and safe model, excelling at coding and long-form analysis.',
    capabilities: [
      { ar: 'كود', en: 'Code' },
      { ar: 'كتابة', en: 'Writing' },
      { ar: 'رؤية', en: 'Vision' },
    ],
    demoUrl: 'https://claude.ai',
    docsUrl: 'https://docs.anthropic.com',
  },
  {
    name: 'Midjourney V7',
    company: 'Midjourney',
    category: 'image',
    badge: { ar: 'صور فنية', en: 'Art' },
    descAr: 'أحدث إصدار لتوليد صور فنية بواقعية فائقة وتفاصيل مذهلة.',
    descEn: 'The latest version producing hyper-realistic art with stunning detail.',
    capabilities: [
      { ar: 'فن رقمي', en: 'Digital art' },
      { ar: 'تصميم', en: 'Design' },
    ],
    demoUrl: 'https://midjourney.com',
  },
  {
    name: 'DALL·E 3',
    company: 'OpenAI',
    category: 'image',
    descAr: 'يفهم الأوصاف المعقدة وينتج صوراً عالية الجودة مع نص دقيق.',
    descEn: 'Understands complex prompts and produces high-quality imagery with accurate text.',
    capabilities: [
      { ar: 'توليد صور', en: 'Image gen' },
      { ar: 'نص داخل الصور', en: 'In-image text' },
    ],
    demoUrl: 'https://openai.com/dall-e-3',
  },
  {
    name: 'Runway Gen-3',
    company: 'Runway',
    category: 'video',
    descAr: 'منصة احترافية لتوليد وتحرير الفيديو بالذكاء الاصطناعي للمبدعين.',
    descEn: 'Pro platform for AI video generation and editing built for creators.',
    capabilities: [
      { ar: 'تحرير', en: 'Editing' },
      { ar: 'تأثيرات', en: 'VFX' },
    ],
    demoUrl: 'https://runwayml.com',
  },
  {
    name: 'ElevenLabs',
    company: 'ElevenLabs',
    category: 'audio',
    badge: { ar: 'صوت', en: 'Voice' },
    descAr: 'أفضل توليد صوت طبيعي مع دعم العربية واستنساخ الصوت بدقة عالية.',
    descEn: 'Best natural voice generation with Arabic support and high-fidelity voice cloning.',
    capabilities: [
      { ar: 'TTS', en: 'TTS' },
      { ar: 'استنساخ', en: 'Cloning' },
    ],
    demoUrl: 'https://elevenlabs.io',
  },
  {
    name: 'DeepSeek V3',
    company: 'DeepSeek',
    category: 'language',
    badge: { ar: 'مفتوح المصدر', en: 'Open' },
    descAr: 'نموذج مفتوح المصدر ينافس النماذج التجارية بتكلفة منخفضة جداً.',
    descEn: 'Open-source model rivaling commercial peers at a fraction of the cost.',
    capabilities: [
      { ar: 'كود', en: 'Code' },
      { ar: 'رياضيات', en: 'Math' },
    ],
    demoUrl: 'https://chat.deepseek.com',
  },
  {
    name: 'Grok 3',
    company: 'xAI',
    category: 'search',
    descAr: 'نموذج xAI مع وصول مباشر لمعلومات منصة X في الزمن الحقيقي.',
    descEn: 'xAI model with real-time access to X platform information.',
    capabilities: [
      { ar: 'بحث حي', en: 'Live search' },
      { ar: 'محادثة', en: 'Chat' },
    ],
    demoUrl: 'https://grok.com',
  },
  {
    name: 'Perplexity',
    company: 'Perplexity AI',
    category: 'search',
    badge: { ar: 'بحث', en: 'Answers' },
    descAr: 'محرك إجابات ذكي يجمع بين البحث الحي والاستشهادات الموثوقة.',
    descEn: 'Smart answer engine combining live search with cited sources.',
    capabilities: [
      { ar: 'مصادر', en: 'Citations' },
      { ar: 'بحث', en: 'Search' },
    ],
    demoUrl: 'https://www.perplexity.ai',
  },
  {
    name: 'Llama 3.3',
    company: 'Meta',
    category: 'language',
    badge: { ar: 'مفتوح المصدر', en: 'Open' },
    descAr: 'نموذج Meta مفتوح المصدر للتشغيل المحلي بأداء يضاهي النماذج التجارية.',
    descEn: 'Meta\'s open-source model for local deployment with commercial-grade performance.',
    capabilities: [
      { ar: 'محلي', en: 'Local' },
      { ar: 'كود', en: 'Code' },
    ],
    demoUrl: 'https://llama.meta.com',
  },
];

const CATEGORIES: { value: ModelCategory | 'all'; ar: string; en: string; icon: React.ReactNode }[] = [
  { value: 'all', ar: 'الكل', en: 'All', icon: <Sparkles className="w-4 h-4" /> },
  { value: 'language', ar: 'لغة', en: 'Language', icon: <MessageSquare className="w-4 h-4" /> },
  { value: 'multimodal', ar: 'متعدد الوسائط', en: 'Multimodal', icon: <Brain className="w-4 h-4" /> },
  { value: 'image', ar: 'صور', en: 'Image', icon: <ImageIcon className="w-4 h-4" /> },
  { value: 'video', ar: 'فيديو', en: 'Video', icon: <Video className="w-4 h-4" /> },
  { value: 'audio', ar: 'صوت', en: 'Audio', icon: <Music className="w-4 h-4" /> },
  { value: 'search', ar: 'بحث', en: 'Search', icon: <Search className="w-4 h-4" /> },
];

const categoryIcon = (c: ModelCategory) => {
  switch (c) {
    case 'language': return <MessageSquare className="w-5 h-5" />;
    case 'multimodal': return <Brain className="w-5 h-5" />;
    case 'image': return <ImageIcon className="w-5 h-5" />;
    case 'video': return <Video className="w-5 h-5" />;
    case 'audio': return <Music className="w-5 h-5" />;
    case 'search': return <Search className="w-5 h-5" />;
    default: return <Code className="w-5 h-5" />;
  }
};

const AIModelsHubSection: React.FC = () => {
  const { isRTL } = useLanguage();
  const [active, setActive] = useState<ModelCategory | 'all'>('all');

  const visible = active === 'all' ? MODELS : MODELS.filter(m => m.category === active);

  return (
    <section className="py-12 md:py-16 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5 pointer-events-none" />
      <div className="container mx-auto px-4 sm:px-5 md:px-6 relative">
        <div className="text-center max-w-3xl mx-auto mb-8 md:mb-10">
          <Badge className="mb-3 px-3 py-1">
            <Bot className="w-3.5 h-3.5 mr-1.5 rtl:ml-1.5 rtl:mr-0" />
            {isRTL ? 'AI Models Hub' : 'AI Models Hub'}
          </Badge>
          <h2 className="heading-lg gradient-text mb-3">
            {isRTL ? 'مركز نماذج الذكاء الاصطناعي' : 'AI Models Hub'}
          </h2>
          <p className="text-muted-foreground text-sm md:text-base">
            {isRTL
              ? 'تصفح أبرز نماذج الذكاء الاصطناعي في العالم — GPT, Sora, Gemini, Claude والمزيد — مع شرح مختصر وروابط ديمو مباشرة.'
              : 'Browse the world\'s leading AI models — GPT, Sora, Gemini, Claude and more — with concise overviews and direct demo links.'}
          </p>
        </div>

        {/* Category filter */}
        <div className="flex flex-wrap gap-2 justify-center mb-8">
          {CATEGORIES.map((c) => (
            <Button
              key={c.value}
              size="sm"
              variant={active === c.value ? 'default' : 'outline'}
              onClick={() => setActive(c.value)}
              className={active === c.value ? 'ai-button-primary' : ''}
            >
              <span className="mr-1.5 rtl:ml-1.5 rtl:mr-0">{c.icon}</span>
              {isRTL ? c.ar : c.en}
            </Button>
          ))}
        </div>

        {/* Cards grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {visible.map((m) => (
            <Card
              key={m.name}
              className="group relative overflow-hidden border-border/60 bg-card/60 backdrop-blur-xl hover:border-primary/40 hover:shadow-glow transition-all"
            >
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary via-accent to-primary opacity-60" />
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center text-primary shrink-0">
                      {categoryIcon(m.category)}
                    </div>
                    <div className="min-w-0">
                      <CardTitle className="text-lg truncate group-hover:text-primary transition-colors">
                        {m.name}
                      </CardTitle>
                      <p className="text-xs text-muted-foreground truncate">{m.company}</p>
                    </div>
                  </div>
                  {m.badge && (
                    <Badge variant="secondary" className="text-[10px] shrink-0">
                      {isRTL ? m.badge.ar : m.badge.en}
                    </Badge>
                  )}
                </div>
                <CardDescription className="mt-3 text-sm leading-relaxed line-clamp-3">
                  {isRTL ? m.descAr : m.descEn}
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {m.capabilities.map((cap, i) => (
                    <Badge key={i} variant="outline" className="text-[10px]">
                      {isRTL ? cap.ar : cap.en}
                    </Badge>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    className="ai-button-primary flex-1"
                    onClick={() => window.open(m.demoUrl, '_blank', 'noopener,noreferrer')}
                  >
                    {isRTL ? 'تجربة الديمو' : 'Try Demo'}
                    <ExternalLink className="w-3.5 h-3.5 ml-1.5 rtl:mr-1.5 rtl:ml-0" />
                  </Button>
                  {m.docsUrl && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => window.open(m.docsUrl!, '_blank', 'noopener,noreferrer')}
                    >
                      {isRTL ? 'الوثائق' : 'Docs'}
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* CTA footer */}
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link to="/services/free-ai-chat">
            <Button className="ai-button-primary">
              {isRTL ? 'جرّبها مجاناً الآن' : 'Try Them Free Now'}
            </Button>
          </Link>
          <Link to="/models">
            <Button variant="outline">
              {isRTL ? 'استكشاف جميع النماذج' : 'Explore All Models'}
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default AIModelsHubSection;
