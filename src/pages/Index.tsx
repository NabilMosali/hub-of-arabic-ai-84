import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { useLanguage } from '@/contexts/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import {
  ArrowRight, Sparkles, Bot, Image as ImageIcon, Video, Code, Music, Palette, Zap,
  Star, ShieldCheck, Rocket, Globe, Brain, Users, CheckCircle2, TrendingUp,
  Search, BookOpen, MessageSquare, Cpu, Layers, Award, Play
} from 'lucide-react';

interface FeaturedTool {
  id: string; name: string; name_ar: string;
  description_ar: string; category: string;
  image: string | null; website: string;
  pricing: string; rating: number | null;
}

const Index = () => {
  const { isRTL } = useLanguage();
  const [tools, setTools] = useState<FeaturedTool[]>([]);

  useEffect(() => {
    supabase.from('ai_tools')
      .select('id, name, name_ar, description_ar, category, image, website, pricing, rating')
      .eq('featured', true).limit(6)
      .then(({ data }) => data && setTools(data));
  }, []);

  const getLogo = (t: FeaturedTool) => {
    if (t.image && t.image !== '/placeholder.svg') return t.image;
    try { return `https://logo.clearbit.com/${new URL(t.website).hostname}`; }
    catch { return `https://www.google.com/s2/favicons?domain=${t.website}&sz=128`; }
  };

  const categories = [
    { icon: MessageSquare, name: isRTL ? 'محادثة ذكية' : 'AI Chat', count: '50+', href: '/tools?cat=chat', color: 'from-blue-500/20 to-blue-600/5' },
    { icon: ImageIcon, name: isRTL ? 'توليد الصور' : 'Image Gen', count: '80+', href: '/tools?cat=image', color: 'from-violet-500/20 to-violet-600/5' },
    { icon: Video, name: isRTL ? 'الفيديو' : 'Video AI', count: '40+', href: '/tools?cat=video', color: 'from-teal-500/20 to-teal-600/5' },
    { icon: Code, name: isRTL ? 'البرمجة' : 'Code', count: '60+', href: '/tools?cat=code', color: 'from-amber-500/20 to-amber-600/5' },
    { icon: Music, name: isRTL ? 'الصوت والموسيقى' : 'Audio', count: '30+', href: '/tools?cat=audio', color: 'from-pink-500/20 to-pink-600/5' },
    { icon: Palette, name: isRTL ? 'التصميم' : 'Design', count: '45+', href: '/tools?cat=design', color: 'from-emerald-500/20 to-emerald-600/5' },
    { icon: BookOpen, name: isRTL ? 'الكتابة' : 'Writing', count: '55+', href: '/tools?cat=writing', color: 'from-indigo-500/20 to-indigo-600/5' },
    { icon: Bot, name: isRTL ? 'الوكلاء' : 'Agents', count: '25+', href: '/ai-agents', color: 'from-cyan-500/20 to-cyan-600/5' },
  ];

  const benefits = [
    { icon: Brain, title: isRTL ? 'محتوى عربي أصيل' : 'Native Arabic Content', desc: isRTL ? 'شروحات ومراجعات مكتوبة بالعربية لكل أداة' : 'Reviews and tutorials written natively in Arabic' },
    { icon: ShieldCheck, title: isRTL ? 'أدوات موثوقة' : 'Vetted Tools', desc: isRTL ? 'نختبر كل أداة قبل إضافتها للمنصة' : 'Every tool is tested before being listed' },
    { icon: Rocket, title: isRTL ? 'تحديث مستمر' : 'Always Updated', desc: isRTL ? 'نضيف أحدث نماذج وأدوات الذكاء كل أسبوع' : 'New tools and models added weekly' },
    { icon: Users, title: isRTL ? 'مجتمع نشط' : 'Active Community', desc: isRTL ? 'انضم لآلاف المستخدمين العرب في الذكاء الاصطناعي' : 'Join thousands of Arab AI enthusiasts' },
    { icon: Zap, title: isRTL ? 'أدوات مجانية' : 'Free Tools', desc: isRTL ? 'محلل المواقع، صانع البرومبت، استوديو الصور والمزيد' : 'Site analyzer, prompt maker, image studio & more' },
    { icon: Award, title: isRTL ? 'دورات احترافية' : 'Pro Courses', desc: isRTL ? 'تعلّم من خبراء معتمدين في الذكاء الاصطناعي' : 'Learn from certified AI practitioners' },
  ];

  const stats = [
    { value: '500+', label: isRTL ? 'أداة ذكية' : 'AI Tools' },
    { value: '50K+', label: isRTL ? 'مستخدم نشط' : 'Active Users' },
    { value: '1,000+', label: isRTL ? 'مقال ودرس' : 'Articles' },
    { value: '99.9%', label: isRTL ? 'وقت التشغيل' : 'Uptime' },
  ];

  const testimonials = [
    { name: isRTL ? 'أحمد المنصوري' : 'Ahmed Al-Mansouri', role: isRTL ? 'مدير تسويق' : 'Marketing Director', quote: isRTL ? 'AI HUB صار المرجع الأول لي في اختيار أدوات الذكاء الاصطناعي. المحتوى العربي ممتاز والتقييمات صادقة.' : 'AI HUB is my go-to for picking AI tools. Arabic content is excellent and reviews are honest.' },
    { name: isRTL ? 'سارة الحمادي' : 'Sarah Al-Hammadi', role: isRTL ? 'مصممة جرافيك' : 'Graphic Designer', quote: isRTL ? 'استوديو الصور والبرومبتات وفّر عليّ ساعات من العمل يومياً. توصيات دقيقة وأدوات حقيقية تنفع.' : 'The image studio and prompt packs saved me hours daily. Accurate recommendations.' },
    { name: isRTL ? 'محمد عبدالله' : 'Mohammed Abdullah', role: isRTL ? 'مطوّر برمجيات' : 'Software Engineer', quote: isRTL ? 'محلل المواقع والوكلاء الذكية أدوات استثنائية. أفضل منصة عربية في المجال بدون منازع.' : 'Site analyzer and AI agents are exceptional. Best Arabic platform, hands down.' },
  ];

  const faqs = [
    { q: isRTL ? 'هل استخدام المنصة مجاني؟' : 'Is the platform free?', a: isRTL ? 'نعم، أغلب الأدوات والمحتوى مجاني تماماً. بعض الخدمات المتقدمة قد تتطلب تسجيل دخول مجاني.' : 'Yes — most tools and content are completely free. Some advanced features require a free sign-up.' },
    { q: isRTL ? 'ما الذي يميز AI HUB عن غيره؟' : 'What makes AI HUB different?', a: isRTL ? 'نحن أول منصة عربية متكاملة تجمع الأدوات والدورات والمحلل الذكي والوكلاء في مكان واحد، مع محتوى مكتوب بالعربية أصلاً.' : 'We are the first integrated Arabic platform combining tools, courses, smart analyzer, and agents — all with native Arabic content.' },
    { q: isRTL ? 'كيف أبدأ في استخدام أدوات الذكاء الاصطناعي؟' : 'How do I get started with AI?', a: isRTL ? 'ابدأ بقسم الدورات للحصول على أساس قوي، ثم تصفّح الأدوات المميزة وجرّبها واحدة تلو الأخرى.' : 'Start with our Courses section for fundamentals, then browse Featured Tools and try them one by one.' },
    { q: isRTL ? 'هل تدعمون اللغة العربية بالكامل؟' : 'Do you fully support Arabic?', a: isRTL ? 'نعم، المنصة بالكامل تدعم العربية واتجاه RTL مع خطوط محسّنة وترجمة شاملة.' : 'Yes — full Arabic + RTL support with optimized fonts and complete translations.' },
    { q: isRTL ? 'كيف يمكنني اقتراح أداة جديدة؟' : 'How can I suggest a new tool?', a: isRTL ? 'من صفحة الأدوات اضغط زر "اقترح أداة" واملأ النموذج، وسنراجعها خلال 48 ساعة.' : 'On the Tools page click "Suggest a Tool" and fill the form. We review within 48 hours.' },
  ];

  return (
    <div className="min-h-screen font-sans antialiased">
      {/* ===== HERO ===== */}
      <section className="relative overflow-hidden pt-20 pb-24 md:pt-28 md:pb-32">
        <div className="absolute inset-0 -z-10" style={{ background: 'var(--gradient-hero)' }} />
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_1px_1px,hsl(var(--foreground)/0.08)_1px,transparent_0)] [background-size:32px_32px]" />

        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <Badge className="mb-6 bg-primary/10 text-primary border-primary/20 hover:bg-primary/15 px-4 py-1.5 text-xs font-medium">
              <Sparkles className="h-3.5 w-3.5 mr-1.5 rtl:ml-1.5 rtl:mr-0" />
              {isRTL ? 'المنصة العربية الأولى للذكاء الاصطناعي' : 'The #1 Arabic AI Platform'}
            </Badge>

            <h1 className="font-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-foreground leading-[1.05] mb-6">
              {isRTL ? (
                <>اكتشف، تعلّم، وأتقن<br/><span className="bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">الذكاء الاصطناعي</span></>
              ) : (
                <>Discover, learn, and master<br/><span className="bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">Artificial Intelligence</span></>
              )}
            </h1>

            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
              {isRTL
                ? '500+ أداة ذكاء اصطناعي مختارة بعناية، دورات احترافية، ووكلاء أذكياء — كل ذلك بمحتوى عربي أصيل في منصة واحدة.'
                : '500+ hand-picked AI tools, pro courses, and smart agents — all in one bilingual platform built for the Arab world.'}
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-12">
              <Link to="/tools">
                <Button size="lg" className="h-12 px-7 text-base font-medium bg-primary hover:bg-primary-hover text-primary-foreground shadow-[var(--shadow-glow)] group">
                  {isRTL ? 'استكشف الأدوات' : 'Explore Tools'}
                  <ArrowRight className="ml-2 rtl:mr-2 rtl:ml-0 h-4 w-4 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform rtl:rotate-180" />
                </Button>
              </Link>
              <Link to="/website-analyzer">
                <Button size="lg" variant="outline" className="h-12 px-7 text-base font-medium border-border hover:bg-muted">
                  <Play className="mr-2 rtl:ml-2 rtl:mr-0 h-4 w-4" />
                  {isRTL ? 'جرّب المحلل المجاني' : 'Try Free Analyzer'}
                </Button>
              </Link>
            </div>

            {/* Trust signals */}
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
              {[
                { icon: CheckCircle2, text: isRTL ? 'مجاني تماماً' : 'Completely free' },
                { icon: ShieldCheck, text: isRTL ? 'بدون بطاقة ائتمان' : 'No credit card' },
                { icon: Globe, text: isRTL ? 'عربي و إنجليزي' : 'Arabic & English' },
              ].map((t, i) => (
                <div key={i} className="flex items-center gap-1.5">
                  <t.icon className="h-4 w-4 text-accent" /><span>{t.text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Product mockup */}
          <div className="mt-16 max-w-5xl mx-auto">
            <div className="relative rounded-2xl border border-border bg-card shadow-[var(--shadow-lg)] overflow-hidden">
              <div className="absolute -inset-px rounded-2xl bg-gradient-to-br from-primary/20 via-secondary/10 to-accent/20 -z-10 blur-2xl opacity-50" />
              <div className="flex items-center gap-1.5 px-4 py-3 border-b border-border bg-muted/40">
                <div className="w-3 h-3 rounded-full bg-red-400" />
                <div className="w-3 h-3 rounded-full bg-yellow-400" />
                <div className="w-3 h-3 rounded-full bg-green-400" />
                <div className="ml-4 rtl:mr-4 rtl:ml-0 flex-1 max-w-md mx-auto bg-background border border-border rounded-md px-3 py-1 text-xs text-muted-foreground flex items-center gap-2">
                  <Globe className="h-3 w-3" /> aihubnm.com
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 p-4 md:p-6 bg-gradient-to-br from-background to-muted/30">
                {[Brain, Cpu, Layers, Rocket].map((Icon, i) => (
                  <div key={i} className="aspect-video rounded-xl bg-card border border-border p-4 flex flex-col justify-between hover:border-primary/40 transition-all hover:shadow-[var(--shadow-md)]">
                    <Icon className="h-6 w-6 text-primary" />
                    <div>
                      <div className="h-2 w-3/4 rounded bg-muted mb-1.5" />
                      <div className="h-2 w-1/2 rounded bg-muted" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== FEATURED TOOLS ===== */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto text-center mb-14">
            <Badge variant="outline" className="mb-4 border-primary/30 text-primary">
              {isRTL ? 'مختارة بعناية' : 'Hand-picked'}
            </Badge>
            <h2 className="font-display text-3xl md:text-5xl font-bold tracking-tight mb-4">
              {isRTL ? 'أدوات الذكاء المميزة' : 'Featured AI Tools'}
            </h2>
            <p className="text-muted-foreground text-lg">
              {isRTL ? 'أفضل الأدوات التي اختبرناها وأوصينا بها للمحترفين العرب.' : 'The best tools we\'ve tested and recommend to Arab professionals.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {tools.map((tool) => (
              <Link key={tool.id} to={`/tools/${tool.id}`}
                className="group relative rounded-2xl border border-border bg-card p-6 hover:border-primary/40 hover:shadow-[var(--shadow-md)] hover:-translate-y-1 transition-all duration-300">
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-12 h-12 rounded-xl border border-border bg-background flex items-center justify-center overflow-hidden flex-shrink-0">
                    <img src={getLogo(tool)} alt={tool.name} className="w-8 h-8 object-contain"
                      onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-display font-semibold text-base mb-1 group-hover:text-primary transition-colors truncate">
                      {isRTL ? tool.name_ar : tool.name}
                    </h3>
                    <span className="text-xs text-muted-foreground">{tool.category}</span>
                  </div>
                  <div className="flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-md bg-amber-500/10 text-amber-700 dark:text-amber-400">
                    <Star className="h-3 w-3 fill-current" />{tool.rating || 4.5}
                  </div>
                </div>
                <p className="text-sm text-muted-foreground line-clamp-2 mb-4 min-h-[40px]">{tool.description_ar}</p>
                <div className="flex items-center justify-between pt-4 border-t border-border">
                  <Badge variant="secondary" className="text-xs">
                    {tool.pricing?.toLowerCase().includes('free') ? (isRTL ? 'مجاني' : 'Free') : (isRTL ? 'مدفوع' : 'Paid')}
                  </Badge>
                  <span className="text-xs text-primary font-medium flex items-center gap-1 group-hover:gap-2 transition-all">
                    {isRTL ? 'استكشف' : 'Explore'} <ArrowRight className="h-3 w-3 rtl:rotate-180" />
                  </span>
                </div>
              </Link>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link to="/tools">
              <Button variant="outline" size="lg" className="h-11 px-6">
                {isRTL ? 'عرض جميع الأدوات' : 'View all tools'}
                <ArrowRight className="ml-2 rtl:mr-2 rtl:ml-0 h-4 w-4 rtl:rotate-180" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ===== CATEGORIES ===== */}
      <section className="py-20 md:py-28 bg-muted/30 border-y border-border">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto text-center mb-14">
            <h2 className="font-display text-3xl md:text-5xl font-bold tracking-tight mb-4">
              {isRTL ? 'تصفّح حسب الفئة' : 'Browse by Category'}
            </h2>
            <p className="text-muted-foreground text-lg">
              {isRTL ? 'اعثر على الأداة المثالية لكل مهمة.' : 'Find the perfect tool for any task.'}
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {categories.map((cat) => (
              <Link key={cat.name} to={cat.href}
                className={`group relative rounded-2xl border border-border bg-card p-6 hover:border-primary/40 hover:shadow-[var(--shadow-md)] hover:-translate-y-1 transition-all overflow-hidden`}>
                <div className={`absolute inset-0 bg-gradient-to-br ${cat.color} opacity-0 group-hover:opacity-100 transition-opacity`} />
                <div className="relative">
                  <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <cat.icon className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="font-display font-semibold text-base mb-1">{cat.name}</h3>
                  <p className="text-xs text-muted-foreground">{cat.count} {isRTL ? 'أداة' : 'tools'}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ===== BENEFITS ===== */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto text-center mb-16">
            <Badge variant="outline" className="mb-4 border-secondary/30 text-secondary">
              {isRTL ? 'لماذا AI HUB' : 'Why AI HUB'}
            </Badge>
            <h2 className="font-display text-3xl md:text-5xl font-bold tracking-tight mb-4">
              {isRTL ? 'كل ما تحتاجه في مكان واحد' : 'Everything you need, in one place'}
            </h2>
            <p className="text-muted-foreground text-lg">
              {isRTL ? 'منصة شاملة مصممة للمحترفين الناطقين بالعربية.' : 'A comprehensive platform designed for Arabic-speaking professionals.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {benefits.map((b) => (
              <div key={b.title} className="group rounded-2xl border border-border bg-card p-6 hover:border-primary/30 hover:shadow-[var(--shadow-md)] transition-all">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/15 to-secondary/15 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                  <b.icon className="h-5 w-5 text-primary" />
                </div>
                <h3 className="font-display font-semibold text-lg mb-2">{b.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{b.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== STATS ===== */}
      <section className="py-16 md:py-20 relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-primary via-secondary to-accent opacity-95" />
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((s) => (
              <div key={s.label} className="text-center">
                <div className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-2">{s.value}</div>
                <div className="text-sm md:text-base text-white/80 font-medium">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== TESTIMONIALS ===== */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto text-center mb-14">
            <Badge variant="outline" className="mb-4 border-accent/30 text-accent">
              {isRTL ? 'شهادات' : 'Testimonials'}
            </Badge>
            <h2 className="font-display text-3xl md:text-5xl font-bold tracking-tight mb-4">
              {isRTL ? 'يثق بنا المحترفون' : 'Trusted by professionals'}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div key={t.name} className="rounded-2xl border border-border bg-card p-7 hover:shadow-[var(--shadow-md)] transition-all">
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, i) => <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />)}
                </div>
                <p className="text-foreground/90 leading-relaxed mb-6">"{t.quote}"</p>
                <div className="flex items-center gap-3 pt-4 border-t border-border">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-display font-semibold">
                    {t.name.charAt(0)}
                  </div>
                  <div>
                    <div className="font-display font-semibold text-sm">{t.name}</div>
                    <div className="text-xs text-muted-foreground">{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== FAQ ===== */}
      <section className="py-20 md:py-28 bg-muted/30 border-y border-border">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="font-display text-3xl md:text-5xl font-bold tracking-tight mb-4">
                {isRTL ? 'أسئلة شائعة' : 'Frequently Asked Questions'}
              </h2>
              <p className="text-muted-foreground text-lg">
                {isRTL ? 'كل ما تحتاج معرفته عن المنصة.' : 'Everything you need to know about the platform.'}
              </p>
            </div>

            <Accordion type="single" collapsible className="space-y-3">
              {faqs.map((f, i) => (
                <AccordionItem key={i} value={`item-${i}`} className="rounded-xl border border-border bg-card px-5 data-[state=open]:border-primary/30">
                  <AccordionTrigger className="font-display font-semibold text-base hover:no-underline py-5 text-start">
                    {f.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground leading-relaxed pb-5">
                    {f.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </section>

      {/* ===== FINAL CTA ===== */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-4">
          <div className="relative overflow-hidden rounded-3xl border border-border bg-card p-10 md:p-16 text-center">
            <div className="absolute inset-0 -z-10 opacity-60" style={{ background: 'var(--gradient-hero)' }} />
            <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-primary/20 blur-3xl -z-10" />
            <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-secondary/20 blur-3xl -z-10" />

            <Badge className="mb-6 bg-primary/10 text-primary border-primary/20">
              <Rocket className="h-3.5 w-3.5 mr-1.5 rtl:ml-1.5 rtl:mr-0" />
              {isRTL ? 'ابدأ اليوم' : 'Get started today'}
            </Badge>
            <h2 className="font-display text-3xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-5 max-w-3xl mx-auto">
              {isRTL ? 'انضم لرحلة الذكاء الاصطناعي العربي' : 'Join the Arabic AI revolution'}
            </h2>
            <p className="text-lg text-muted-foreground max-w-xl mx-auto mb-8">
              {isRTL ? 'سجّل مجاناً واحصل على وصول كامل للأدوات والدورات والمحتوى الحصري.' : 'Sign up free and get full access to tools, courses, and exclusive content.'}
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link to="/join">
                <Button size="lg" className="h-12 px-7 text-base font-medium bg-primary hover:bg-primary-hover shadow-[var(--shadow-glow)]">
                  {isRTL ? 'انضم مجاناً' : 'Join free'}
                  <ArrowRight className="ml-2 rtl:mr-2 rtl:ml-0 h-4 w-4 rtl:rotate-180" />
                </Button>
              </Link>
              <Link to="/contact">
                <Button size="lg" variant="outline" className="h-12 px-7 text-base font-medium">
                  {isRTL ? 'تواصل معنا' : 'Contact us'}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Index;
