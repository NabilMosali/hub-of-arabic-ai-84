import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import {
  Brain, Cpu, Workflow, BarChart3, Server, ShieldCheck, Bot, Sparkles,
  Compass, Rocket, ArrowRight, CheckCircle2, Zap, Database, Cloud,
  Code2, Lock, Layers, GitBranch, Activity, Globe2, Star,
} from 'lucide-react';

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
};

const AIHubServices = () => {
  const { isRTL } = useLanguage();
  const L = (ar: string, en: string) => (isRTL ? ar : en);

  const services = [
    { icon: Brain, ar: 'تحليل معمارية منصات الذكاء الاصطناعي', en: 'AI SaaS Architecture Analysis',
      descAr: 'دراسة معمارية منصات SaaS الذكية وتقييم الأداء والقابلية للتوسع.', descEn: 'Deep architectural review of AI SaaS systems for performance and scalability.' },
    { icon: Cpu, ar: 'تطوير منصات الذكاء الاصطناعي المؤسسية', en: 'Enterprise AI Platform Development',
      descAr: 'بناء منصات SaaS مؤسسية متعددة المستأجرين بمعايير عالمية.', descEn: 'Multi-tenant enterprise AI SaaS platforms built to global standards.' },
    { icon: Workflow, ar: 'هندسة سير عمل الذكاء الاصطناعي', en: 'AI Workflow Engineering',
      descAr: 'تصميم وهندسة تدفقات عمل ذكية تربط النماذج بالأنظمة.', descEn: 'Design intelligent workflows that orchestrate models across systems.' },
    { icon: BarChart3, ar: 'لوحات التحكم والتحليلات', en: 'AI Dashboards & Analytics',
      descAr: 'لوحات تحكم تنفيذية ومؤشرات أداء فورية مدعومة بالذكاء الاصطناعي.', descEn: 'Executive dashboards and real-time KPIs powered by AI insights.' },
    { icon: Server, ar: 'البنية التحتية و DevOps', en: 'AI Infrastructure & DevOps',
      descAr: 'بنية تحتية سحابية مرنة مع CI/CD ونشر متعدد المناطق.', descEn: 'Resilient cloud infra with CI/CD and multi-region deployments.' },
    { icon: ShieldCheck, ar: 'الأمان والحوكمة', en: 'AI Security & Governance',
      descAr: 'سياسات حوكمة، تدقيق، وامتثال للأنظمة المؤسسية.', descEn: 'Governance, audit, and compliance frameworks for enterprises.' },
    { icon: Zap, ar: 'أنظمة الأتمتة الذكية', en: 'AI Automation Systems',
      descAr: 'أتمتة شاملة للعمليات لتقليل التكاليف وزيادة الإنتاجية.', descEn: 'End-to-end process automation that cuts cost and boosts output.' },
    { icon: Bot, ar: 'تطوير الوكلاء الأذكياء', en: 'AI Agents Development',
      descAr: 'بناء وكلاء ذكاء اصطناعي متعددي المهام بقدرات تنفيذية.', descEn: 'Multi-skill autonomous agents with execution capabilities.' },
    { icon: Compass, ar: 'الاستشارات والاستراتيجية', en: 'AI Consulting & Strategy',
      descAr: 'استشارات تنفيذية لرسم خارطة طريق التحول بالذكاء الاصطناعي.', descEn: 'Executive consulting to architect your AI transformation roadmap.' },
    { icon: Rocket, ar: 'حلول التحول بالذكاء الاصطناعي', en: 'AI Transformation Solutions',
      descAr: 'برامج تحول مؤسسية شاملة من الاستراتيجية إلى التشغيل.', descEn: 'Enterprise-wide transformation programs, strategy to operations.' },
  ];

  const stack = {
    Frontend: ['Next.js 15', 'React', 'TypeScript', 'TailwindCSS', 'Framer Motion'],
    Backend: ['NestJS', 'PostgreSQL', 'Prisma', 'Redis', 'GraphQL', 'WebSockets'],
    'AI Infrastructure': ['OpenAI', 'Claude', 'Gemini', 'DeepSeek', 'Multi-Model Orchestration', 'AI Caching'],
    DevOps: ['Docker', 'Kubernetes', 'CI/CD', 'AWS', 'Cloudflare', 'Vercel'],
  };
  const stackIcons: Record<string, any> = { Frontend: Code2, Backend: Database, 'AI Infrastructure': Brain, DevOps: Cloud };

  const architecture = [
    { ar: 'طبقة الواجهة الأمامية', en: 'Frontend Layer', icon: Layers },
    { ar: 'بوابة الـ API', en: 'API Gateway', icon: GitBranch },
    { ar: 'طبقة المصادقة', en: 'Authentication Layer', icon: Lock },
    { ar: 'محرك تنسيق الذكاء الاصطناعي', en: 'AI Orchestration Engine', icon: Brain },
    { ar: 'نماذج متعددة المزودين', en: 'Multi-Provider AI Models', icon: Sparkles },
    { ar: 'طبقة قواعد البيانات', en: 'Database Layer', icon: Database },
    { ar: 'طبقة التحليلات', en: 'Analytics Layer', icon: BarChart3 },
    { ar: 'المراقبة والأمان', en: 'Monitoring & Security', icon: ShieldCheck },
  ];

  const process = [
    { ar: 'الاستكشاف والتحليل', en: 'Discovery & Analysis' },
    { ar: 'تخطيط المعمارية', en: 'Architecture Planning' },
    { ar: 'تصميم نظام الذكاء الاصطناعي', en: 'AI System Design' },
    { ar: 'التطوير والتكامل', en: 'Development & Integration' },
    { ar: 'الأمان والتحسين', en: 'Security & Optimization' },
    { ar: 'النشر والتوسع', en: 'Deployment & Scaling' },
  ];

  const cases = [
    { ar: 'منصة ذكاء اصطناعي للتصنيع', en: 'Manufacturing AI Platform', kpi: '+38% OEE', metricAr: 'كفاءة المعدات', metricEn: 'Equipment Effectiveness' },
    { ar: 'نظام دعم العملاء بالذكاء الاصطناعي', en: 'AI Customer Support System', kpi: '-62% AHT', metricAr: 'متوسط وقت المعالجة', metricEn: 'Avg. Handle Time' },
    { ar: 'لوحة تحليلات تنبؤية', en: 'Predictive Analytics Dashboard', kpi: '94% Accuracy', metricAr: 'دقة التنبؤ', metricEn: 'Forecast Accuracy' },
    { ar: 'أتمتة مؤسسية بالذكاء الاصطناعي', en: 'Enterprise AI Automation', kpi: '$2.4M Saved', metricAr: 'وفورات سنوية', metricEn: 'Annual Savings' },
  ];

  const faqs = [
    { qAr: 'كم تستغرق عملية بناء منصة SaaS ذكية؟', qEn: 'How long does it take to build an AI SaaS platform?',
      aAr: 'من 6 إلى 16 أسبوعًا حسب التعقيد، مع نموذج أولي خلال أسبوعين.', aEn: '6–16 weeks based on complexity, with a working prototype in 2 weeks.' },
    { qAr: 'كيف يتم ضمان أمن البيانات والامتثال؟', qEn: 'How do you ensure data security and compliance?',
      aAr: 'نطبق تشفيرًا شاملًا، عزلًا للمستأجرين، وحوكمة وفق ISO/SOC2/GDPR.', aEn: 'End-to-end encryption, tenant isolation, and ISO/SOC2/GDPR-aligned governance.' },
    { qAr: 'هل تدعمون التكامل مع الأنظمة القائمة؟', qEn: 'Do you support integration with existing systems?',
      aAr: 'نعم، عبر REST/GraphQL/Webhooks وموصلات مؤسسية جاهزة.', aEn: 'Yes — via REST/GraphQL/Webhooks and ready enterprise connectors.' },
    { qAr: 'ما نموذج الدعم بعد الإطلاق؟', qEn: 'What is your post-launch support model?',
      aAr: 'دعم 24/7 مع SLA مؤسسي ومراقبة استباقية واستجابة للحوادث.', aEn: '24/7 support with enterprise SLAs, proactive monitoring, and incident response.' },
    { qAr: 'كيف يتم التوسع لدعم ملايين المستخدمين؟', qEn: 'How do you scale to millions of users?',
      aAr: 'بنية Kubernetes متعددة المناطق مع تخزين مؤقت ذكي وموازنة أحمال.', aEn: 'Multi-region Kubernetes with intelligent caching and load balancing.' },
  ];

  return (
    <div className={`min-h-screen pt-16 md:pt-20 overflow-x-hidden ${isRTL ? 'rtl' : 'ltr'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-secondary/10" />
        <div className="absolute inset-0 opacity-30 pointer-events-none">
          <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-primary/30 blur-3xl animate-pulse-glow" />
          <div className="absolute bottom-0 right-0 w-96 h-96 rounded-full bg-accent/30 blur-3xl animate-float" />
        </div>
        <div className="container mx-auto px-4 sm:px-6 py-16 md:py-24 relative">
          <motion.div initial="hidden" animate="visible" variants={fadeUp} className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/30 bg-primary/5 backdrop-blur-sm text-primary text-xs sm:text-sm mb-6">
              <Sparkles className="w-3.5 h-3.5" />
              {L('منصة AI HUB Services المؤسسية', 'AI HUB Services — Enterprise Platform')}
            </div>
            <h1 className="heading-xl mb-4 sm:mb-6 bg-gradient-to-r from-primary via-foreground to-primary bg-clip-text text-transparent">
              {L('منظومة خدمات الذكاء الاصطناعي للمؤسسات', 'Enterprise AI Services Ecosystem')}
            </h1>
            <p className="text-muted-foreground text-base sm:text-lg leading-relaxed mb-8">
              {L(
                'نصمم ونبني ونشغّل منصات SaaS ذكية على مستوى عالمي — من الاستراتيجية والمعمارية إلى البنية التحتية والوكلاء الأذكياء.',
                'We design, build, and operate world-class AI SaaS platforms — from strategy and architecture to infrastructure and intelligent agents.'
              )}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link to="/contact"><Button size="lg" className="ai-button-primary group">
                {L('احجز استشارة', 'Book a Consultation')}
                <ArrowRight className="w-4 h-4 ml-2 rtl:mr-2 rtl:ml-0 rtl:rotate-180 group-hover:translate-x-1 transition" />
              </Button></Link>
              <a href="#services"><Button size="lg" variant="outline">{L('استكشف الخدمات', 'Explore Services')}</Button></a>
            </div>
            <div className="grid grid-cols-3 gap-4 max-w-2xl mx-auto mt-12">
              {[
                { v: '120+', ar: 'مشروع مؤسسي', en: 'Enterprise Projects' },
                { v: '99.99%', ar: 'موثوقية', en: 'Uptime SLA' },
                { v: '24/7', ar: 'دعم عالمي', en: 'Global Support' },
              ].map((s, i) => (
                <div key={i} className="rounded-xl border border-border/60 bg-card/50 backdrop-blur p-4">
                  <div className="text-2xl md:text-3xl font-bold text-primary">{s.v}</div>
                  <div className="text-xs sm:text-sm text-muted-foreground mt-1">{L(s.ar, s.en)}</div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* SERVICES GRID */}
      <section id="services" className="py-16 md:py-24">
        <div className="container mx-auto px-4 sm:px-6">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="heading-lg mb-4">{L('خدمات المؤسسات', 'Enterprise Services')}</h2>
            <p className="text-muted-foreground">{L('باقة شاملة تغطي دورة حياة الذكاء الاصطناعي من البداية إلى التوسع.', 'A complete suite covering the full AI lifecycle — from inception to scale.')}</p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
            {services.map((s, i) => {
              const Icon = s.icon;
              return (
                <motion.div key={i} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.2 }} variants={fadeUp} transition={{ delay: i * 0.04 }}>
                  <Card className="group relative h-full overflow-hidden border-border/60 bg-card/60 backdrop-blur hover:border-primary/50 transition-all duration-300 hover:-translate-y-1 hover:shadow-glow">
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5 opacity-0 group-hover:opacity-100 transition" />
                    <CardContent className="relative p-6">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center mb-4 group-hover:scale-110 transition">
                        <Icon className="w-6 h-6 text-primary" />
                      </div>
                      <h3 className="font-semibold text-lg mb-2">{L(s.ar, s.en)}</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed mb-4">{L(s.descAr, s.descEn)}</p>
                      <Link to="/contact" className="inline-flex items-center text-sm text-primary hover:gap-2 gap-1 transition-all">
                        {L('تواصل معنا', 'Get Started')} <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                      </Link>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* TECH STACK */}
      <section className="py-16 md:py-24 bg-muted/20">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="heading-lg mb-4">{L('منظومة التقنيات', 'Technology Stack')}</h2>
            <p className="text-muted-foreground">{L('تقنيات حديثة موثوقة لبناء منصات ذكاء اصطناعي قابلة للتوسع.', 'Modern, proven technologies for scalable AI platforms.')}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {Object.entries(stack).map(([cat, items], i) => {
              const Icon = stackIcons[cat] || Code2;
              return (
                <motion.div key={cat} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} transition={{ delay: i * 0.06 }}>
                  <Card className="h-full border-border/60 bg-card/60 backdrop-blur hover:border-primary/50 transition">
                    <CardContent className="p-6">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                          <Icon className="w-5 h-5 text-primary" />
                        </div>
                        <h3 className="font-semibold">{cat}</h3>
                      </div>
                      <ul className="space-y-2">
                        {items.map((it) => (
                          <li key={it} className="flex items-center gap-2 text-sm text-muted-foreground">
                            <CheckCircle2 className="w-4 h-4 text-primary/70" /> {it}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ARCHITECTURE */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="heading-lg mb-4">{L('معمارية المنصة', 'Platform Architecture')}</h2>
            <p className="text-muted-foreground">{L('طبقات معمارية مؤسسية مصممة للأداء والأمان والتوسع.', 'Enterprise architectural layers engineered for performance, security, and scale.')}</p>
          </div>
          <div className="max-w-3xl mx-auto space-y-3">
            {architecture.map((a, i) => {
              const Icon = a.icon;
              return (
                <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}>
                  <div className="relative rounded-xl border border-border/60 bg-card/60 backdrop-blur p-4 flex items-center gap-4 hover:border-primary/50 hover:shadow-glow transition">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                      <Icon className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <div className="font-medium">{L(a.ar, a.en)}</div>
                    </div>
                    <div className="text-xs text-muted-foreground">L{i + 1}</div>
                  </div>
                  {i < architecture.length - 1 && (
                    <div className="flex justify-center py-1">
                      <div className="w-px h-5 bg-gradient-to-b from-primary/60 to-transparent" />
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* PROCESS */}
      <section className="py-16 md:py-24 bg-muted/20">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="heading-lg mb-4">{L('منهجية العمل', 'Our Process')}</h2>
            <p className="text-muted-foreground">{L('عملية مُهيكلة تضمن الجودة والسرعة من اليوم الأول حتى الإطلاق.', 'A structured process ensuring quality and speed from day one to launch.')}</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {process.map((p, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}>
                <Card className="h-full border-border/60 bg-card/60 hover:border-primary/50 transition">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent text-primary-foreground flex items-center justify-center font-bold">
                        {String(i + 1).padStart(2, '0')}
                      </div>
                      <Activity className="w-4 h-4 text-primary/60" />
                    </div>
                    <h3 className="font-semibold">{L(p.ar, p.en)}</h3>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CASE STUDIES */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="heading-lg mb-4">{L('دراسات حالة', 'Case Studies')}</h2>
            <p className="text-muted-foreground">{L('نتائج قابلة للقياس من تطبيقات مؤسسية حقيقية.', 'Measurable results from real enterprise deployments.')}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {cases.map((c, i) => (
              <motion.div key={i} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} transition={{ delay: i * 0.05 }}>
                <Card className="border-border/60 bg-card/60 hover:border-primary/50 transition overflow-hidden">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold text-lg">{L(c.ar, c.en)}</h3>
                      <Globe2 className="w-5 h-5 text-primary/60" />
                    </div>
                    <div className="flex items-end gap-3">
                      <div className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">{c.kpi}</div>
                      <div className="text-sm text-muted-foreground pb-1">{L(c.metricAr, c.metricEn)}</div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* WHY CHOOSE */}
      <section className="py-16 md:py-24 bg-muted/20">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="heading-lg mb-4">{L('لماذا AI HUB Services', 'Why AI HUB Services')}</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { ar: 'خبرة مؤسسية', en: 'Enterprise Expertise', icon: Star },
              { ar: 'تنفيذ سريع', en: 'Rapid Delivery', icon: Rocket },
              { ar: 'أمان وحوكمة', en: 'Security & Governance', icon: ShieldCheck },
            ].map((w, i) => {
              const Icon = w.icon;
              return (
                <Card key={i} className="border-border/60 bg-card/60 hover:border-primary/50 transition">
                  <CardContent className="p-6 text-center">
                    <div className="w-14 h-14 rounded-2xl mx-auto mb-4 bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                      <Icon className="w-7 h-7 text-primary" />
                    </div>
                    <h3 className="font-semibold mb-2">{L(w.ar, w.en)}</h3>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 sm:px-6 max-w-3xl">
          <div className="text-center mb-10">
            <h2 className="heading-lg mb-4">{L('الأسئلة الشائعة', 'Frequently Asked Questions')}</h2>
          </div>
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((f, i) => (
              <AccordionItem key={i} value={`item-${i}`}>
                <AccordionTrigger className="text-start">{L(f.qAr, f.qEn)}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">{L(f.aAr, f.aEn)}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 md:py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/15 via-background to-accent/15" />
        <div className="container mx-auto px-4 sm:px-6 relative">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
            className="max-w-3xl mx-auto text-center rounded-3xl border border-primary/30 bg-card/60 backdrop-blur-xl p-8 md:p-12 shadow-glow">
            <h2 className="heading-lg mb-4">
              {L('ابدأ ببناء منصتك الذكية المؤسسية اليوم مع AI HUB Services',
                  'Build your next-generation AI SaaS platform with AI HUB Services')}
            </h2>
            <p className="text-muted-foreground mb-8">
              {L('فريق متخصص جاهز لمرافقتك من الفكرة حتى الإطلاق العالمي.',
                  'A specialized team ready to take you from idea to global launch.')}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link to="/contact"><Button size="lg" className="ai-button-primary">{L('احجز استشارة مجانية', 'Book Free Consultation')}</Button></Link>
              <Link to="/contact"><Button size="lg" variant="outline">{L('تواصل مع المبيعات', 'Contact Sales')}</Button></Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default AIHubServices;
