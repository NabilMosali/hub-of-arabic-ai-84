import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  MessageSquare, Image as ImageIcon, Mic, Youtube, FileText,
  Bot, LayoutDashboard, Settings, Sparkles, ArrowRight, Wand2, Languages,
  ScanSearch, Music, FileCode2, Brain, MessageCircle
} from 'lucide-react';
import { whatsappLink } from '@/components/common/WhatsAppButton';

type Status = 'live' | 'soon';

interface HubServiceDef {
  id: string;
  icon: any;
  titleAr: string; titleEn: string;
  descAr: string; descEn: string;
  category: 'chat' | 'image' | 'voice' | 'video' | 'docs' | 'agents' | 'dashboard';
  to?: string;
  external?: string;
  /** Optional override; otherwise status is derived from presence of to/external. */
  forceStatus?: Status;
}

interface HubService extends HubServiceDef {
  status: Status;
}

/**
 * Single source of truth: a service is "live" if it has a route (`to`) or
 * external link, otherwise "soon". To flip a service live, just add `to`.
 * Use `forceStatus` only for rare overrides (e.g. linked but still WIP).
 */
const deriveStatus = (s: HubServiceDef): Status =>
  s.forceStatus ?? (s.to || s.external ? 'live' : 'soon');

const SERVICE_DEFS: HubServiceDef[] = [
  // Chat
  { id: 'chat', icon: MessageSquare, category: 'chat', to: '/services/free-ai-chat',
    titleAr: 'محادثة AI متعددة النماذج', titleEn: 'Multi-Model AI Chat',
    descAr: 'تحدث مع GPT و Gemini و Claude و DeepSeek و Grok وغيرها مجاناً.',
    descEn: 'Chat with GPT, Gemini, Claude, DeepSeek, Grok and more — free.' },
  { id: 'models', icon: Brain, category: 'chat', to: '/models',
    titleAr: 'مكتبة النماذج', titleEn: 'AI Models Library',
    descAr: 'استكشف وجرّب أحدث نماذج الذكاء الاصطناعي العالمية.',
    descEn: 'Explore and try the latest world-class AI models.' },

  // Image
  { id: 'image-studio', icon: ImageIcon, category: 'image', to: '/image-studio',
    titleAr: 'استوديو الصور بالذكاء الاصطناعي', titleEn: 'AI Image Studio',
    descAr: 'توليد وتحرير الصور باستخدام نماذج Flux و SDXL.',
    descEn: 'Generate and edit images with Flux and SDXL models.' },
  { id: 'bg-remove', icon: Wand2, category: 'image', to: '/services/background-remover',
    titleAr: 'إزالة الخلفية', titleEn: 'Background Remover',
    descAr: 'احذف خلفية أي صورة فوراً داخل المتصفح بدون رفع.',
    descEn: 'Remove any image background instantly in your browser.' },
  { id: 'face-swap', icon: ScanSearch, category: 'image',
    titleAr: 'تبديل الوجوه', titleEn: 'Face Swap',
    descAr: 'تبديل الوجوه بين الصور باستخدام نماذج متقدمة.',
    descEn: 'Swap faces between images using advanced models.' },

  // Voice
  { id: 'tts', icon: Mic, category: 'voice', to: '/services/voice-studio',
    titleAr: 'استوديو الصوت (TTS)', titleEn: 'Voice Studio (TTS)',
    descAr: 'تحويل النص إلى كلام بأصوات متعددة مجاناً.',
    descEn: 'Free text-to-speech with multiple voices.' },
  { id: 'dialog', icon: Music, category: 'voice', to: '/services/voice-studio',
    titleAr: 'مولد الحوارات الصوتية', titleEn: 'Dialog Audio Generator',
    descAr: 'أنشئ حواراً بين شخصين بأصوات مختلفة.',
    descEn: 'Create a two-person dialog with different voices.' },

  // Video
  { id: 'yt-transcript', icon: Youtube, category: 'video', to: '/services/youtube-transcript',
    titleAr: 'تفريغ وتلخيص فيديوهات يوتيوب', titleEn: 'YouTube Transcript & Summary',
    descAr: 'استخرج النص من أي فيديو يوتيوب ولخّصه بالذكاء الاصطناعي.',
    descEn: 'Extract transcript from any YouTube video and summarize it with AI.' },
  { id: 'video-analyze', icon: ScanSearch, category: 'video',
    titleAr: 'تحليل الفيديو إطار بإطار', titleEn: 'Frame-by-Frame Video Analysis',
    descAr: 'حلّل محتوى الفيديو بصرياً عبر GPT-4 Vision.',
    descEn: 'Analyze video content visually using GPT-4 Vision.' },

  // Docs
  { id: 'pdf-tools', icon: FileText, category: 'docs', to: '/services/document-tools',
    titleAr: 'أدوات PDF', titleEn: 'PDF Tools',
    descAr: 'عرض، تحويل، واستخراج النصوص من ملفات PDF و DOCX.',
    descEn: 'View, convert, and extract text from PDF & DOCX files.' },
  { id: 'book-translate', icon: Languages, category: 'docs', to: '/services/book-translator',
    titleAr: 'مترجم الكتب', titleEn: 'Book Translator',
    descAr: 'ارفع TXT أو DOCX واحصل على نسخة مترجمة كاملة.',
    descEn: 'Upload TXT or DOCX and get a fully translated version.' },
  { id: 'html-pdf', icon: FileCode2, category: 'docs', to: '/services/document-tools',
    titleAr: 'HTML إلى PDF', titleEn: 'HTML to PDF',
    descAr: 'حوّل صفحات HTML إلى PDF أنيق داخل المتصفح.',
    descEn: 'Convert HTML pages to elegant PDFs in your browser.' },

  // Agents
  { id: 'agents-platform', icon: Bot, category: 'agents', to: '/ai-agents-platform',
    titleAr: 'منصة الوكلاء الأذكياء', titleEn: 'AI Agents Platform',
    descAr: 'وكلاء جاهزون للبرمجة والبحث وتحليل البيانات.',
    descEn: 'Ready-made agents for coding, research, and data analysis.' },
  { id: 'rag', icon: Sparkles, category: 'agents',
    titleAr: 'وكيل RAG مع الذاكرة', titleEn: 'RAG Agent with Memory',
    descAr: 'ارفع ملفاتك واسأل عن محتواها بدقة عالية.',
    descEn: 'Upload your files and ask precise questions about them.' },
  { id: 'prompt-maker', icon: Wand2, category: 'agents', to: '/prompt-maker',
    titleAr: 'صانع البرومبتات', titleEn: 'Prompt Maker',
    descAr: 'هندسة برومبتات احترافية للنماذج المختلفة.',
    descEn: 'Engineer professional prompts for different models.' },

  // Dashboard
  { id: 'analyzer', icon: LayoutDashboard, category: 'dashboard', to: '/website-analyzer',
    titleAr: 'محلل المواقع', titleEn: 'Website Analyzer',
    descAr: 'تحليل SEO و AEO شامل لأي موقع.',
    descEn: 'Comprehensive SEO & AEO analysis for any website.' },
  { id: 'social-analyzer', icon: LayoutDashboard, category: 'dashboard', to: '/social-media-analyzer',
    titleAr: 'محلل وسائل التواصل', titleEn: 'Social Media Analyzer',
    descAr: 'حلل أداء حساباتك على المنصات المختلفة.',
    descEn: 'Analyze your account performance across platforms.' },
  { id: 'settings', icon: Settings, category: 'dashboard', to: '/services/user-settings',
    titleAr: 'إعدادات المفاتيح والـ Webhooks', titleEn: 'API Keys & Webhooks',
    descAr: 'أدر مفاتيح API الخاصة بك وأرسل أحداثاً إلى Webhooks.',
    descEn: 'Manage your API keys and send events to webhooks.' },
];

const SERVICES: HubService[] = SERVICE_DEFS.map(s => ({ ...s, status: deriveStatus(s) }));

const CATEGORIES = [
  { id: 'all', ar: 'الكل', en: 'All' },
  { id: 'chat', ar: 'المحادثة', en: 'Chat' },
  { id: 'image', ar: 'الصور', en: 'Image' },
  { id: 'voice', ar: 'الصوت', en: 'Voice' },
  { id: 'video', ar: 'الفيديو', en: 'Video' },
  { id: 'docs', ar: 'المستندات', en: 'Documents' },
  { id: 'agents', ar: 'الوكلاء', en: 'Agents' },
  { id: 'dashboard', ar: 'لوحة التحكم', en: 'Dashboard' },
];

const BorihiHub = () => {
  const { language, isRTL } = useLanguage();
  const [filter, setFilter] = React.useState<string>('all');

  const filtered = filter === 'all' ? SERVICES : SERVICES.filter(s => s.category === filter);

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="min-h-screen bg-background">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border/50">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-background to-accent/10" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,hsl(var(--primary)/0.15),transparent_60%)]" />
        <div className="relative container mx-auto px-4 py-20 md:py-28 text-center">
          <Badge className="mb-6 bg-primary/10 text-primary border-primary/30 backdrop-blur">
            <Sparkles className="w-3 h-3 mr-1 rtl:ml-1 rtl:mr-0" />
            {language === 'ar' ? 'منصة شاملة' : 'All-in-One Platform'}
          </Badge>
          <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-br from-foreground via-foreground to-primary bg-clip-text text-transparent">
            {language === 'ar' ? 'مركز خدمات الذكاء الاصطناعي' : 'AI Services Hub'}
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            {language === 'ar'
              ? 'منصة موحّدة تجمع كل أدوات الذكاء الاصطناعي التي تحتاجها — محادثة، صور، صوت، فيديو، مستندات، ووكلاء أذكياء — في مكان واحد.'
              : 'A unified platform bringing together every AI tool you need — chat, image, voice, video, documents, and intelligent agents — in one place.'}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" className="rounded-full">
              <Link to="/services/free-ai-chat">
                {language === 'ar' ? 'ابدأ المحادثة الآن' : 'Start Chatting Now'}
                <ArrowRight className="w-4 h-4 ml-2 rtl:mr-2 rtl:ml-0 rtl:rotate-180" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="rounded-full">
              <Link to="/services">
                {language === 'ar' ? 'عودة للخدمات' : 'Back to Services'}
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Filters */}
      <section className="container mx-auto px-4 py-8 sticky top-16 z-20 bg-background/80 backdrop-blur-md">
        <div className="flex flex-wrap justify-center gap-2">
          {CATEGORIES.map(c => (
            <Button
              key={c.id}
              size="sm"
              variant={filter === c.id ? 'default' : 'outline'}
              onClick={() => setFilter(c.id)}
              className="rounded-full"
            >
              {language === 'ar' ? c.ar : c.en}
            </Button>
          ))}
        </div>
      </section>

      {/* Grid */}
      <section className="container mx-auto px-4 pb-24">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map(s => {
            const Icon = s.icon;
            const Card = (
              <div className="group relative h-full p-6 rounded-2xl border border-border/60 bg-card/50 backdrop-blur hover:border-primary/50 hover:shadow-2xl hover:shadow-primary/10 transition-all duration-300 hover:-translate-y-1">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                    <Icon className="w-6 h-6" />
                  </div>
                  {s.status === 'live' ? (
                    <Badge className="bg-emerald-500/15 text-emerald-500 border-emerald-500/30">
                      {language === 'ar' ? 'متاح' : 'Live'}
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="border-amber-500/40 text-amber-500">
                      {language === 'ar' ? 'قريباً' : 'Soon'}
                    </Badge>
                  )}
                </div>
                <h3 className="text-xl font-bold mb-2 group-hover:text-primary transition-colors">
                  {language === 'ar' ? s.titleAr : s.titleEn}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                  {language === 'ar' ? s.descAr : s.descEn}
                </p>
                <div className="flex items-center text-sm font-medium text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                  {s.status === 'live'
                    ? (language === 'ar' ? 'افتح الأداة' : 'Open tool')
                    : (language === 'ar' ? 'قيد التطوير' : 'In development')}
                  <ArrowRight className="w-4 h-4 ml-1 rtl:mr-1 rtl:ml-0 rtl:rotate-180" />
                </div>
              </div>
            );
            const waText = language === 'ar'
              ? `مرحبًا AI HUB، أريد الاستفسار عن خدمة: ${s.titleAr}`
              : `Hello AI HUB, I'd like to ask about: ${s.titleEn}`;
            return (
              <div key={s.id} className="relative h-full">
                {s.status === 'live' && s.to ? (
                  <Link to={s.to} className="block h-full">{Card}</Link>
                ) : (
                  <div className="h-full opacity-90">{Card}</div>
                )}
                <button
                  type="button"
                  onClick={() => window.open(whatsappLink(waText), '_blank', 'noopener,noreferrer')}
                  className="absolute bottom-4 end-4 inline-flex items-center gap-1 rounded-full border border-primary/40 bg-background/80 px-3 py-1 text-xs font-medium text-primary hover:bg-primary hover:text-primary-foreground transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  {language === 'ar' ? 'واتساب' : 'WhatsApp'}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA */}
      <section className="container mx-auto px-4 pb-24">
        <div className="relative overflow-hidden rounded-3xl border border-primary/30 bg-gradient-to-br from-primary/15 via-background to-accent/10 p-10 md:p-16 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            {language === 'ar' ? 'هل تحتاج خدمة مخصصة؟' : 'Need a Custom Service?'}
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto mb-8">
            {language === 'ar'
              ? 'فريقنا جاهز لبناء حلول ذكاء اصطناعي مخصصة لمؤسستك بنفس جودة المنصة.'
              : 'Our team is ready to build custom AI solutions for your organization with the same platform quality.'}
          </p>
          <Button asChild size="lg" className="rounded-full">
            <Link to="/contact">
              {language === 'ar' ? 'تواصل معنا' : 'Contact Us'}
              <ArrowRight className="w-4 h-4 ml-2 rtl:mr-2 rtl:ml-0 rtl:rotate-180" />
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
};

export default BorihiHub;
