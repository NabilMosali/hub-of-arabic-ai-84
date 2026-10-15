import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  MessageSquare, Image as ImageIcon, Video, Mic, FileText, Code2,
  Megaphone, FileSearch, Bot, Search, Sparkles, ArrowRight, Clock,
  Wand2, Globe, Eraser, BookOpen, Presentation, BarChart3, Languages,
  Scissors, PenTool, Users, ShieldCheck, Zap
} from 'lucide-react';

type WakilTool = {
  name: string;
  nameAr: string;
  description: string;
  descriptionAr: string;
  href?: string; // existing working tool on the site
  comingSoon?: boolean;
};

type WakilCategory = {
  id: string;
  icon: React.ElementType;
  title: string;
  titleAr: string;
  tools: WakilTool[];
};

const categories: WakilCategory[] = [
  {
    id: 'text',
    icon: MessageSquare,
    title: 'Text & Chat',
    titleAr: 'النصوص والمحادثة',
    tools: [
      { name: 'Free AI Chat', nameAr: 'محادثة ذكية مجانية', description: 'Chat with AI in Arabic and English', descriptionAr: 'تحادث مع الذكاء الاصطناعي بالعربية والإنجليزية', href: '/services/free-ai-chat' },
      { name: 'Prompt Maker', nameAr: 'صانع الأوامر الذكية', description: 'Craft professional AI prompts', descriptionAr: 'اصنع أوامر احترافية لنماذج الذكاء الاصطناعي', href: '/prompt-maker' },
      { name: 'Book Translator', nameAr: 'مترجم الكتب', description: 'Translate books and long documents', descriptionAr: 'ترجم الكتب والمستندات الطويلة بدقة', href: '/services/book-translator' },
      { name: 'Summarizer & Rewriter', nameAr: 'التلخيص وإعادة الصياغة', description: 'Summarize and rephrase any text', descriptionAr: 'لخّص وأعد صياغة أي نص بضغطة زر', comingSoon: true },
    ],
  },
  {
    id: 'image',
    icon: ImageIcon,
    title: 'Image Creation & Editing',
    titleAr: 'إنشاء الصور وتحريرها',
    tools: [
      { name: 'AI Image Studio', nameAr: 'استوديو الصور الذكي', description: 'Generate images from text', descriptionAr: 'ولّد صوراً احترافية من الوصف النصي', href: '/image-studio' },
      { name: 'Background Remover', nameAr: 'إزالة الخلفيات', description: 'Remove image backgrounds instantly', descriptionAr: 'أزل خلفيات الصور فوراً بدقة عالية', href: '/services/background-remover' },
      { name: 'Image Enhancer', nameAr: 'تحسين جودة الصور', description: 'Upscale and enhance photos', descriptionAr: 'حسّن جودة الصور وارفع دقتها', comingSoon: true },
    ],
  },
  {
    id: 'video',
    icon: Video,
    title: 'Video Creation',
    titleAr: 'إنشاء الفيديو',
    tools: [
      { name: 'YouTube Transcript', nameAr: 'تفريغ فيديوهات يوتيوب', description: 'Extract transcripts from videos', descriptionAr: 'استخرج النصوص من فيديوهات يوتيوب', href: '/services/youtube-transcript' },
      { name: 'Video Maker', nameAr: 'صانع الفيديوهات', description: 'Create videos for social media', descriptionAr: 'أنشئ فيديوهات احترافية لمنصات التواصل', comingSoon: true },
      { name: 'Image to Video', nameAr: 'تحويل الصور لفيديو', description: 'Animate your static images', descriptionAr: 'حوّل صورك الثابتة إلى مقاطع متحركة', comingSoon: true },
      { name: 'Video Subtitles & Dubbing', nameAr: 'الترجمة والدبلجة', description: 'Add Arabic subtitles and dubbing', descriptionAr: 'أضف ترجمة ودبلجة عربية لفيديوهاتك', comingSoon: true },
    ],
  },
  {
    id: 'voice',
    icon: Mic,
    title: 'Voice & Audio',
    titleAr: 'الصوت والتعليق الصوتي',
    tools: [
      { name: 'Voice Studio', nameAr: 'استوديو الصوت', description: 'Text-to-speech with Arabic voices', descriptionAr: 'حوّل النص إلى كلام بأصوات عربية طبيعية', href: '/services/voice-studio' },
      { name: 'Virtual Presenter', nameAr: 'المذيع الافتراضي', description: 'AI avatars that speak for you', descriptionAr: 'شخصيات افتراضية تقدّم محتواك بلسانك', comingSoon: true },
    ],
  },
  {
    id: 'docs',
    icon: FileText,
    title: 'Documents & Presentations',
    titleAr: 'المستندات والعروض',
    tools: [
      { name: 'Document Tools', nameAr: 'أدوات المستندات', description: 'Convert and process PDF/DOCX files', descriptionAr: 'حوّل وعالج ملفات PDF وDOCX بسهولة', href: '/services/document-tools' },
      { name: 'Presentation Maker', nameAr: 'صانع العروض التقديمية', description: 'Build slides from a topic', descriptionAr: 'أنشئ عروضاً تقديمية كاملة من فكرة واحدة', comingSoon: true },
      { name: 'Reports & Sheets', nameAr: 'التقارير والجداول', description: 'Generate reports and spreadsheets', descriptionAr: 'ولّد تقارير وجداول منظمة تلقائياً', comingSoon: true },
    ],
  },
  {
    id: 'dev',
    icon: Code2,
    title: 'Websites & Coding',
    titleAr: 'المواقع والبرمجة',
    tools: [
      { name: 'Website Builder', nameAr: 'صانع المواقع', description: 'Build a full website in minutes', descriptionAr: 'صمّم موقعاً كاملاً لمشروعك في دقائق', comingSoon: true },
      { name: 'Coding Assistant', nameAr: 'المساعد البرمجي', description: 'Code help and generation', descriptionAr: 'مساعدة برمجية وتوليد أكواد', comingSoon: true },
    ],
  },
  {
    id: 'marketing',
    icon: Megaphone,
    title: 'Marketing & Content',
    titleAr: 'التسويق وصناعة المحتوى',
    tools: [
      { name: 'Media Buyer AI', nameAr: 'خبير الإعلانات الممولة', description: 'Plan and optimize ad campaigns', descriptionAr: 'خطط وحسّن حملاتك الإعلانية بالذكاء الاصطناعي', href: '/media-buyer' },
      { name: 'Website Analyzer', nameAr: 'محلل المواقع', description: 'SEO/AEO analysis for your site', descriptionAr: 'حلّل موقعك وظهوره في محركات البحث والذكاء الاصطناعي', href: '/website-analyzer' },
      { name: 'Social Media Analyzer', nameAr: 'محلل السوشيال ميديا', description: 'Analyze your social accounts', descriptionAr: 'حلّل حسابات التواصل الاجتماعي الخاصة بك', href: '/social-media-analyzer' },
      { name: 'Social Post Maker', nameAr: 'صانع بوستات السوشيال', description: 'Designs and copy for every platform', descriptionAr: 'تصاميم ونصوص جذابة لكل المنصات', comingSoon: true },
    ],
  },
  {
    id: 'analysis',
    icon: FileSearch,
    title: 'File & Data Analysis',
    titleAr: 'تحليل الملفات والبيانات',
    tools: [
      { name: 'PDF Analyzer', nameAr: 'محلل ملفات PDF', description: 'Ask questions about your documents', descriptionAr: 'اسأل ملفاتك واحصل على إجابات فورية', comingSoon: true },
      { name: 'Data Analyst', nameAr: 'محلل البيانات', description: 'Insights from your spreadsheets', descriptionAr: 'استخلص رؤى من جداول بياناتك', comingSoon: true },
    ],
  },
  {
    id: 'agents',
    icon: Bot,
    title: 'Smart Agents',
    titleAr: 'الوكلاء الذكيون',
    tools: [
      { name: 'AI HUB Agent', nameAr: 'وكيل AI HUB', description: 'Your smart assistant for everything', descriptionAr: 'مساعدك الذكي للبحث والتنفيذ والإجابة', href: '/services/ai-agent' },
      { name: 'AI Agents Platform', nameAr: 'منصة وكلاء الذكاء الاصطناعي', description: 'Ready-made agent templates', descriptionAr: 'قوالب وكلاء جاهزة لأتمتة أعمالك', href: '/ai-agents-platform' },
      { name: 'Skills Studio', nameAr: 'استوديو المهارات', description: 'Build and test agent skills', descriptionAr: 'اصنع وافحص مهارات الوكلاء الذكيين', href: '/services/skills-studio' },
      { name: 'Business Advisor', nameAr: 'مستشار الأعمال', description: 'AI consultant for your business', descriptionAr: 'مستشار ذكي لقرارات عملك واستثماراتك', comingSoon: true },
      { name: 'Smart Teacher', nameAr: 'المعلم الذكي', description: 'Learn any topic with AI', descriptionAr: 'تعلّم أي موضوع مع معلم ذكي شخصي', comingSoon: true },
    ],
  },
];

const WakilHub: React.FC = () => {
  const { isRTL } = useLanguage();
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return categories
      .filter(c => activeCategory === 'all' || c.id === activeCategory)
      .map(c => ({
        ...c,
        tools: c.tools.filter(t =>
          !q ||
          t.name.toLowerCase().includes(q) ||
          t.nameAr.includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.descriptionAr.includes(q)
        ),
      }))
      .filter(c => c.tools.length > 0);
  }, [query, activeCategory]);

  const totalTools = categories.reduce((sum, c) => sum + c.tools.length, 0);
  const liveTools = categories.reduce((sum, c) => sum + c.tools.filter(t => t.href).length, 0);

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative py-20 overflow-hidden bg-gradient-to-br from-primary/10 via-background to-accent/10">
        <div className="container mx-auto px-4 text-center">
          <Badge className="mb-6 bg-primary/10 text-primary border-primary/20 px-4 py-1.5 text-sm">
            <Sparkles className="h-4 w-4 mr-1.5 rtl:ml-1.5 rtl:mr-0 inline" />
            {isRTL ? 'خدمة جديدة من AI HUB' : 'New service by AI HUB'}
          </Badge>
          <h1 className="text-4xl md:text-6xl font-bold mb-6 text-foreground">
            {isRTL ? 'وكيل AI HUB' : 'Wakil AI HUB'}
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto mb-8 leading-relaxed">
            {isRTL
              ? 'منصة عربية موحدة تجمع أدوات الذكاء الاصطناعي والوكلاء الذكيين في مكان واحد — نصوص، صور، فيديو، صوت، مستندات، تسويق، ووكلاء ينفذون مهامك عنك.'
              : 'A unified Arabic platform bringing AI tools and smart agents together — text, image, video, voice, documents, marketing, and agents that do the work for you.'}
          </p>
          <div className="flex flex-wrap justify-center gap-4 mb-10">
            <a href="#wakil-catalog">
              <Button size="lg" className="ai-button-primary group">
                {isRTL ? 'استكشف الأدوات' : 'Explore Tools'}
                <ArrowRight className="h-4 w-4 ml-2 rtl:mr-2 rtl:ml-0 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform" />
              </Button>
            </a>
            <Link to="/contact">
              <Button size="lg" variant="outline">
                {isRTL ? 'اطلب أداة جديدة' : 'Request a Tool'}
              </Button>
            </Link>
          </div>
          <div className="flex flex-wrap justify-center gap-8 text-center">
            <div>
              <div className="text-3xl font-bold text-primary">{totalTools}+</div>
              <div className="text-sm text-muted-foreground">{isRTL ? 'أداة ووكيل' : 'Tools & agents'}</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary">{liveTools}</div>
              <div className="text-sm text-muted-foreground">{isRTL ? 'تعمل الآن' : 'Live now'}</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary">{categories.length}</div>
              <div className="text-sm text-muted-foreground">{isRTL ? 'تصنيفات' : 'Categories'}</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features strip */}
      <section className="py-10 border-y border-border bg-muted/30">
        <div className="container mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            { icon: Globe, ar: 'واجهة عربية بالكامل', en: 'Fully Arabic interface' },
            { icon: Zap, ar: 'نتائج فورية', en: 'Instant results' },
            { icon: ShieldCheck, ar: 'خصوصية وأمان', en: 'Privacy & security' },
            { icon: Users, ar: 'صُممت للعرب', en: 'Built for Arabic users' },
          ].map((f, i) => (
            <div key={i} className="flex flex-col items-center gap-2">
              <f.icon className="h-6 w-6 text-primary" />
              <span className="text-sm font-medium text-foreground">{isRTL ? f.ar : f.en}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Catalog */}
      <section id="wakil-catalog" className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="heading-lg mb-4">{isRTL ? 'كتالوج الأدوات' : 'Tools Catalog'}</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              {isRTL
                ? 'الأدوات المتاحة تعمل الآن مباشرة، والأدوات القادمة تُضاف تدريجياً حسب الطلب.'
                : 'Available tools work right now; upcoming tools are added gradually based on demand.'}
            </p>
          </div>

          {/* Search + filters */}
          <div className="max-w-xl mx-auto mb-8 relative">
            <Search className="absolute top-1/2 -translate-y-1/2 start-3 h-4 w-4 text-muted-foreground" />
            <Input
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder={isRTL ? 'ابحث عن أداة...' : 'Search for a tool...'}
              className="ps-10"
            />
          </div>
          <div className="flex flex-wrap justify-center gap-2 mb-12">
            <Button
              size="sm"
              variant={activeCategory === 'all' ? 'default' : 'outline'}
              onClick={() => setActiveCategory('all')}
            >
              {isRTL ? 'الكل' : 'All'}
            </Button>
            {categories.map(c => (
              <Button
                key={c.id}
                size="sm"
                variant={activeCategory === c.id ? 'default' : 'outline'}
                onClick={() => setActiveCategory(c.id)}
              >
                {isRTL ? c.titleAr : c.title}
              </Button>
            ))}
          </div>

          {/* Categories */}
          {filtered.length === 0 && (
            <p className="text-center text-muted-foreground py-12">
              {isRTL ? 'لا توجد نتائج مطابقة لبحثك.' : 'No tools match your search.'}
            </p>
          )}
          {filtered.map(cat => (
            <div key={cat.id} className="mb-14">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <cat.icon className="h-5 w-5 text-primary" />
                </div>
                <h3 className="text-2xl font-bold text-foreground">{isRTL ? cat.titleAr : cat.title}</h3>
                <Badge variant="secondary">{cat.tools.length}</Badge>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {cat.tools.map(tool => {
                  const card = (
                    <div className={`ai-card h-full flex flex-col group transition-all duration-300 ${tool.href ? 'hover:scale-[1.02] hover:border-primary/40' : 'opacity-80'}`}>
                      <div className="flex items-start justify-between mb-3">
                        <h4 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                          {isRTL ? tool.nameAr : tool.name}
                        </h4>
                        {tool.comingSoon ? (
                          <Badge variant="outline" className="shrink-0 text-xs">
                            <Clock className="h-3 w-3 mr-1 rtl:ml-1 rtl:mr-0" />
                            {isRTL ? 'قريباً' : 'Soon'}
                          </Badge>
                        ) : (
                          <Badge className="shrink-0 text-xs bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20">
                            {isRTL ? 'متاحة' : 'Live'}
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground flex-1">
                        {isRTL ? tool.descriptionAr : tool.description}
                      </p>
                      {tool.href && (
                        <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary">
                          {isRTL ? 'جرّبها الآن' : 'Try it now'}
                          <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
                        </span>
                      )}
                    </div>
                  );
                  return tool.href ? (
                    <Link key={tool.name} to={tool.href}>{card}</Link>
                  ) : (
                    <div key={tool.name}>{card}</div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-gradient-to-br from-primary/5 to-accent/5">
        <div className="container mx-auto px-4 text-center">
          <Wand2 className="h-10 w-10 text-primary mx-auto mb-4" />
          <h2 className="heading-lg mb-4">
            {isRTL ? 'تحتاج أداة أو وكيلاً مخصصاً لعملك؟' : 'Need a custom tool or agent for your business?'}
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto mb-8">
            {isRTL
              ? 'فريق AI HUB يبني حلول ذكاء اصطناعي مخصصة: وكلاء، أتمتة، وتكاملات خاصة بمؤسستك.'
              : 'The AI HUB team builds custom AI solutions: agents, automation, and integrations for your organization.'}
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/contact">
              <Button size="lg" className="ai-button-primary">
                {isRTL ? 'تواصل معنا' : 'Contact Us'}
              </Button>
            </Link>
            <Link to="/services">
              <Button size="lg" variant="outline">
                {isRTL ? 'كل خدمات AI HUB' : 'All AI HUB Services'}
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default WakilHub;
