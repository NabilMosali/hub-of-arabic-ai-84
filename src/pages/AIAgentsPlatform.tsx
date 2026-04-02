import React, { useState, useRef, useCallback } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { motion } from 'framer-motion';
import {
  Bot, Zap, Users, MessageSquare, Send, Loader2, Sparkles, ArrowRight, CheckCircle,
  Globe, Phone, Mail, Shield, Rocket, Building2, ShoppingCart, GraduationCap,
  Headphones, Calendar, BarChart3, Settings, Workflow, Code, Copy, Check, RotateCcw,
  User, Star, Play, Eye, Brain, Cpu, Network, Layers
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';

type ChatMessage = { role: 'user' | 'assistant'; content: string };

const AGENT_CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/agent-chat`;

const agentTemplates = [
  {
    id: 'customer-support',
    title: 'وكيل دعم العملاء',
    titleEn: 'Customer Support Agent',
    description: 'يرد على استفسارات العملاء ويحل المشاكل تلقائياً',
    descriptionEn: 'Answers customer inquiries and resolves issues automatically',
    icon: Headphones,
    color: 'from-blue-500 to-cyan-500',
    category: 'تواصل اجتماعي',
    features: ['رد تلقائي 24/7', 'تحليل المشاعر', 'تصعيد ذكي'],
  },
  {
    id: 'sales',
    title: 'وكيل المبيعات',
    titleEn: 'Sales Agent',
    description: 'يساعد في تأهيل العملاء المحتملين وإتمام الصفقات',
    descriptionEn: 'Qualifies leads and helps close deals',
    icon: ShoppingCart,
    color: 'from-green-500 to-emerald-500',
    category: 'تجارة إلكترونية',
    features: ['تأهيل العملاء', 'عروض مخصصة', 'متابعة تلقائية'],
  },
  {
    id: 'lead-gen',
    title: 'وكيل توليد العملاء',
    titleEn: 'Lead Generation Agent',
    description: 'يجمع بيانات العملاء المحتملين ويؤهلهم',
    descriptionEn: 'Collects and qualifies potential customer data',
    icon: Users,
    color: 'from-purple-500 to-violet-500',
    category: 'تسويق',
    features: ['جمع البيانات', 'تصنيف العملاء', 'إرسال تنبيهات'],
  },
  {
    id: 'booking',
    title: 'وكيل حجز المواعيد',
    titleEn: 'Appointment Booking Agent',
    description: 'يدير جدولة المواعيد والحجوزات تلقائياً',
    descriptionEn: 'Manages scheduling and bookings automatically',
    icon: Calendar,
    color: 'from-orange-500 to-amber-500',
    category: 'بيانات',
    features: ['حجز تلقائي', 'تذكيرات', 'إدارة الجدول'],
  },
  {
    id: 'seo-consultant',
    title: 'وكيل استشارات SEO',
    titleEn: 'SEO Consultant Agent',
    description: 'يحلل المواقع ويقدم توصيات تحسين محركات البحث',
    descriptionEn: 'Analyzes websites and provides SEO recommendations',
    icon: Globe,
    color: 'from-teal-500 to-green-500',
    category: 'بحث',
    features: ['تحليل الموقع', 'كلمات مفتاحية', 'تقارير أداء'],
  },
  {
    id: 'marketing',
    title: 'وكيل التسويق',
    titleEn: 'Marketing Advisor Agent',
    description: 'ينشئ محتوى تسويقي ويدير الحملات',
    descriptionEn: 'Creates marketing content and manages campaigns',
    icon: Sparkles,
    color: 'from-pink-500 to-rose-500',
    category: 'تسويق',
    features: ['إنشاء محتوى', 'جدولة نشر', 'تحليل أداء'],
  },
  {
    id: 'ecommerce',
    title: 'وكيل التجارة الإلكترونية',
    titleEn: 'E-commerce Assistant Agent',
    description: 'يساعد العملاء في التسوق واختيار المنتجات',
    descriptionEn: 'Helps customers shop and choose products',
    icon: ShoppingCart,
    color: 'from-indigo-500 to-blue-500',
    category: 'تجارة إلكترونية',
    features: ['توصيات منتجات', 'تتبع الطلبات', 'مقارنة أسعار'],
  },
  {
    id: 'hr',
    title: 'وكيل الموارد البشرية',
    titleEn: 'HR Recruitment Agent',
    description: 'يفرز السير الذاتية ويدير عملية التوظيف',
    descriptionEn: 'Screens CVs and manages recruitment process',
    icon: Users,
    color: 'from-yellow-500 to-orange-500',
    category: 'بيانات',
    features: ['فرز السير الذاتية', 'جدولة المقابلات', 'تقييم المرشحين'],
  },
  {
    id: 'course-advisor',
    title: 'وكيل المستشار التعليمي',
    titleEn: 'Course Advisor Agent',
    description: 'يوجه المتعلمين لاختيار الدورات المناسبة',
    descriptionEn: 'Guides learners to choose suitable courses',
    icon: GraduationCap,
    color: 'from-cyan-500 to-blue-500',
    category: 'بحث',
    features: ['توصيات مخصصة', 'مسارات تعلم', 'تقييم مهارات'],
  },
  {
    id: 'faq',
    title: 'وكيل قاعدة المعرفة',
    titleEn: 'FAQ Knowledge Agent',
    description: 'يجيب على الأسئلة الشائعة من قاعدة المعرفة',
    descriptionEn: 'Answers FAQs from knowledge base',
    icon: Brain,
    color: 'from-violet-500 to-purple-500',
    category: 'بحث',
    features: ['إجابات فورية', 'تعلم مستمر', 'بحث ذكي'],
  },
];

const deploymentChannels = [
  { icon: Globe, label: 'الموقع الإلكتروني', labelEn: 'Website Chatbot' },
  { icon: MessageSquare, label: 'واتساب', labelEn: 'WhatsApp' },
  { icon: Send, label: 'تيليجرام', labelEn: 'Telegram' },
  { icon: Phone, label: 'مكالمات صوتية', labelEn: 'Voice Calls' },
  { icon: Mail, label: 'البريد الإلكتروني', labelEn: 'Email' },
  { icon: Users, label: 'فيسبوك ماسنجر', labelEn: 'Facebook Messenger' },
];

const AIAgentsPlatform = () => {
  const { isRTL } = useLanguage();

  // Lead gate
  const [isLeadSubmitted, setIsLeadSubmitted] = useState(() => localStorage.getItem('agent_platform_lead_submitted') === 'true');
  const [leadForm, setLeadForm] = useState({ fullName: '', phone: '', email: '', companyName: '' });
  const [isSubmittingLead, setIsSubmittingLead] = useState(false);

  // Agent builder wizard
  const [wizardStep, setWizardStep] = useState(1);
  const [agentConfig, setAgentConfig] = useState({
    name: '',
    role: '',
    channel: '',
    knowledge: '',
    tone: 'professional',
  });

  // Try agent chat
  const [tryAgent, setTryAgent] = useState<typeof agentTemplates[0] | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [userInput, setUserInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [copied, setCopied] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadForm.fullName || !leadForm.phone || !leadForm.email || !leadForm.companyName) {
      toast({ title: isRTL ? 'خطأ' : 'Error', description: isRTL ? 'جميع الحقول مطلوبة' : 'All fields are required', variant: 'destructive' });
      return;
    }
    setIsSubmittingLead(true);
    try {
      const { error } = await supabase.from('agent_platform_leads' as any).insert({
        full_name: leadForm.fullName,
        phone: leadForm.phone,
        email: leadForm.email,
        company_name: leadForm.companyName,
      });
      if (error) throw error;
      localStorage.setItem('agent_platform_lead_submitted', 'true');
      setIsLeadSubmitted(true);
      toast({ title: isRTL ? 'تم التسجيل بنجاح!' : 'Registered successfully!' });
    } catch (err) {
      toast({ title: isRTL ? 'حدث خطأ' : 'Error occurred', variant: 'destructive' });
    } finally {
      setIsSubmittingLead(false);
    }
  };

  const streamChat = useCallback(async (messages: ChatMessage[], category: string, templateTitle: string, agentId?: string) => {
    setIsStreaming(true);
    const controller = new AbortController();
    abortControllerRef.current = controller;
    let assistantContent = '';

    try {
      const response = await fetch(AGENT_CHAT_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({ messages, category, templateTitle, agentId }),
        signal: controller.signal,
      });

      if (!response.ok || !response.body) throw new Error('Stream failed');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        let idx;
        while ((idx = buffer.indexOf('\n')) !== -1) {
          let line = buffer.slice(0, idx);
          buffer = buffer.slice(idx + 1);
          if (line.endsWith('\r')) line = line.slice(0, -1);
          if (!line.startsWith('data: ')) continue;
          const json = line.slice(6).trim();
          if (json === '[DONE]') break;
          try {
            const parsed = JSON.parse(json);
            const content = parsed.choices?.[0]?.delta?.content;
            if (content) {
              assistantContent += content;
              setChatMessages(prev => {
                const last = prev[prev.length - 1];
                if (last?.role === 'assistant') {
                  return prev.map((m, i) => i === prev.length - 1 ? { ...m, content: assistantContent } : m);
                }
                return [...prev, { role: 'assistant', content: assistantContent }];
              });
            }
          } catch {}
        }
      }
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        setChatMessages(prev => [...prev, { role: 'assistant', content: 'حدث خطأ، يرجى المحاولة مرة أخرى.' }]);
      }
    } finally {
      setIsStreaming(false);
    }
  }, []);

  const handleSendMessage = useCallback(() => {
    if (!userInput.trim() || isStreaming || !tryAgent) return;
    const userMsg: ChatMessage = { role: 'user', content: userInput.trim() };
    const newMessages = [...chatMessages, userMsg];
    setChatMessages(newMessages);
    setUserInput('');
    streamChat(newMessages, tryAgent.category, tryAgent.title, tryAgent.id);
  }, [userInput, isStreaming, tryAgent, chatMessages, streamChat]);

  const handleTryAgent = (agent: typeof agentTemplates[0]) => {
    setTryAgent(agent);
    setChatMessages([]);
    setUserInput('');
  };

  const copyChat = () => {
    const text = chatMessages.map(m => `${m.role === 'user' ? '👤' : '🤖'}: ${m.content}`).join('\n\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const wizardSteps = [
    { num: 1, title: isRTL ? 'اسم الوكيل' : 'Agent Name', icon: Bot },
    { num: 2, title: isRTL ? 'الدور' : 'Role', icon: Settings },
    { num: 3, title: isRTL ? 'القناة' : 'Channel', icon: Globe },
    { num: 4, title: isRTL ? 'المعرفة' : 'Knowledge', icon: Brain },
  ];

  return (
    <div className="min-h-screen" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Hero Section */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-purple-500/10" />
        <div className="absolute inset-0">
          {[...Array(20)].map((_, i) => (
            <motion.div key={i} className="absolute w-2 h-2 bg-primary/20 rounded-full"
              style={{ left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%` }}
              animate={{ y: [0, -20, 0], opacity: [0.2, 0.8, 0.2] }}
              transition={{ duration: 3 + Math.random() * 2, repeat: Infinity, delay: Math.random() * 2 }}
            />
          ))}
        </div>
        <div className="container mx-auto px-4 relative z-10">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="text-center max-w-4xl mx-auto">
            <Badge className="mb-6 bg-primary/10 text-primary border-primary/20 text-sm px-4 py-1">
              <Cpu className="h-4 w-4 mr-2" />
              {isRTL ? 'منصة وكلاء الذكاء الاصطناعي' : 'AI Agents Platform'}
            </Badge>
            <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary via-purple-500 to-pink-500 bg-clip-text text-transparent">
              {isRTL ? 'ابنِ وكيل ذكاء اصطناعي خاص بعملك' : 'Build Your Own AI Agent'}
            </h1>
            <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
              {isRTL
                ? 'أنشئ وكلاء ذكاء اصطناعي قادرين على الرد على العملاء، جمع البيانات، تشغيل الأتمتة، وتنفيذ الإجراءات عبر قنوات متعددة'
                : 'Create AI agents that can respond to customers, collect data, run automations, and execute actions across multiple channels'}
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Button size="lg" className="bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-700 text-lg px-8" onClick={() => document.getElementById('agent-builder')?.scrollIntoView({ behavior: 'smooth' })}>
                <Rocket className="h-5 w-5 mr-2" />
                {isRTL ? 'ابدأ بناء وكيلك' : 'Start Building Your Agent'}
              </Button>
              <Button size="lg" variant="outline" className="text-lg px-8" onClick={() => document.getElementById('templates')?.scrollIntoView({ behavior: 'smooth' })}>
                <Eye className="h-5 w-5 mr-2" />
                {isRTL ? 'استعرض القوالب' : 'Browse Templates'}
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Overview */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">{isRTL ? 'قدرات الوكلاء الذكية' : 'Smart Agent Capabilities'}</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { icon: MessageSquare, title: isRTL ? 'محادثات طبيعية' : 'Natural Conversations' },
              { icon: Brain, title: isRTL ? 'فهم السياق' : 'Context Awareness' },
              { icon: Globe, title: isRTL ? 'متعدد اللغات' : 'Multilingual' },
              { icon: Zap, title: isRTL ? 'كشف النوايا' : 'Intent Detection' },
              { icon: BarChart3, title: isRTL ? 'تحليل المشاعر' : 'Sentiment Analysis' },
              { icon: Layers, title: isRTL ? 'ذاكرة المحادثة' : 'Conversation Memory' },
            ].map((feat, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} viewport={{ once: true }}>
                <Card className="text-center p-4 hover:shadow-lg transition-shadow border-primary/10 hover:border-primary/30">
                  <feat.icon className="h-8 w-8 mx-auto mb-2 text-primary" />
                  <p className="text-sm font-medium">{feat.title}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Lead Gate or Platform Content */}
      {!isLeadSubmitted ? (
        <section className="py-20">
          <div className="container mx-auto px-4 max-w-lg">
            <Card className="border-primary/20 shadow-2xl">
              <CardHeader className="text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-primary to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Bot className="h-8 w-8 text-white" />
                </div>
                <CardTitle className="text-2xl">{isRTL ? 'سجل للوصول إلى المنصة' : 'Register to Access Platform'}</CardTitle>
                <CardDescription>{isRTL ? 'أدخل بياناتك للوصول إلى أداة بناء الوكلاء' : 'Enter your info to access the agent builder'}</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleLeadSubmit} className="space-y-4">
                  <div>
                    <Label>{isRTL ? 'الاسم الكامل' : 'Full Name'}</Label>
                    <Input value={leadForm.fullName} onChange={e => setLeadForm(p => ({ ...p, fullName: e.target.value }))} placeholder={isRTL ? 'أدخل اسمك الكامل' : 'Enter full name'} required />
                  </div>
                  <div>
                    <Label>{isRTL ? 'رقم الهاتف' : 'Phone'}</Label>
                    <Input value={leadForm.phone} onChange={e => setLeadForm(p => ({ ...p, phone: e.target.value }))} placeholder="+966..." required />
                  </div>
                  <div>
                    <Label>{isRTL ? 'البريد الإلكتروني' : 'Email'}</Label>
                    <Input type="email" value={leadForm.email} onChange={e => setLeadForm(p => ({ ...p, email: e.target.value }))} placeholder="email@example.com" required />
                  </div>
                  <div>
                    <Label>{isRTL ? 'اسم الشركة' : 'Company Name'}</Label>
                    <Input value={leadForm.companyName} onChange={e => setLeadForm(p => ({ ...p, companyName: e.target.value }))} placeholder={isRTL ? 'اسم شركتك' : 'Your company name'} required />
                  </div>
                  <Button type="submit" className="w-full bg-gradient-to-r from-primary to-purple-600" disabled={isSubmittingLead}>
                    {isSubmittingLead ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Rocket className="h-4 w-4 mr-2" />}
                    {isRTL ? 'ابدأ الآن' : 'Get Started'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </section>
      ) : (
        <>
          {/* Agent Templates Gallery */}
          <section id="templates" className="py-16">
            <div className="container mx-auto px-4">
              <div className="text-center mb-12">
                <h2 className="text-3xl font-bold mb-4">{isRTL ? 'قوالب الوكلاء الجاهزة' : 'Pre-built Agent Templates'}</h2>
                <p className="text-muted-foreground text-lg">{isRTL ? 'اختر قالب وكيل جاهز وجربه فوراً' : 'Choose a pre-built agent and try it instantly'}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                {agentTemplates.map((agent, i) => (
                  <motion.div key={agent.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} viewport={{ once: true }}>
                    <Card className="h-full hover:shadow-xl transition-all duration-300 group cursor-pointer border-transparent hover:border-primary/30" onClick={() => handleTryAgent(agent)}>
                      <CardHeader className="pb-3">
                        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${agent.color} flex items-center justify-center mb-3`}>
                          <agent.icon className="h-6 w-6 text-white" />
                        </div>
                        <CardTitle className="text-base">{isRTL ? agent.title : agent.titleEn}</CardTitle>
                        <CardDescription className="text-xs">{isRTL ? agent.description : agent.descriptionEn}</CardDescription>
                      </CardHeader>
                      <CardContent className="pt-0">
                        <div className="flex flex-wrap gap-1 mb-3">
                          {agent.features.map((f, fi) => (
                            <Badge key={fi} variant="secondary" className="text-[10px] px-1.5 py-0">{f}</Badge>
                          ))}
                        </div>
                        <Button size="sm" className="w-full group-hover:bg-primary group-hover:text-primary-foreground transition-colors" variant="outline">
                          <Play className="h-3 w-3 mr-1" />
                          {isRTL ? 'جرب الوكيل' : 'Try Agent'}
                        </Button>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* Agent Builder Wizard */}
          <section id="agent-builder" className="py-16 bg-muted/30">
            <div className="container mx-auto px-4 max-w-3xl">
              <div className="text-center mb-12">
                <h2 className="text-3xl font-bold mb-4">{isRTL ? 'بناء وكيل مخصص' : 'Build Custom Agent'}</h2>
                <p className="text-muted-foreground">{isRTL ? 'أنشئ وكيلك الذكي في خطوات بسيطة' : 'Create your smart agent in simple steps'}</p>
              </div>

              {/* Steps indicator */}
              <div className="flex justify-center gap-4 mb-8">
                {wizardSteps.map(step => (
                  <button key={step.num} onClick={() => setWizardStep(step.num)} className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${wizardStep === step.num ? 'bg-primary text-primary-foreground shadow-lg' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`}>
                    <step.icon className="h-4 w-4" />
                    {step.title}
                  </button>
                ))}
              </div>

              <Card className="border-primary/10">
                <CardContent className="p-8">
                  {wizardStep === 1 && (
                    <div className="space-y-4">
                      <Label className="text-lg">{isRTL ? 'ما اسم وكيلك الذكي؟' : 'What is your agent name?'}</Label>
                      <Input value={agentConfig.name} onChange={e => setAgentConfig(p => ({ ...p, name: e.target.value }))} placeholder={isRTL ? 'مثال: مساعد المبيعات الذكي' : 'e.g., Smart Sales Assistant'} className="text-lg py-6" />
                    </div>
                  )}
                  {wizardStep === 2 && (
                    <div className="space-y-4">
                      <Label className="text-lg">{isRTL ? 'ما دور الوكيل؟' : 'What is the agent role?'}</Label>
                      <Select value={agentConfig.role} onValueChange={v => setAgentConfig(p => ({ ...p, role: v }))}>
                        <SelectTrigger className="text-lg py-6"><SelectValue placeholder={isRTL ? 'اختر الدور' : 'Select role'} /></SelectTrigger>
                        <SelectContent>
                          {agentTemplates.map(t => (
                            <SelectItem key={t.id} value={t.id}>{isRTL ? t.title : t.titleEn}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                  {wizardStep === 3 && (
                    <div className="space-y-4">
                      <Label className="text-lg">{isRTL ? 'قناة النشر' : 'Deployment Channel'}</Label>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                        {deploymentChannels.map(ch => (
                          <button key={ch.labelEn} onClick={() => setAgentConfig(p => ({ ...p, channel: ch.labelEn }))} className={`flex items-center gap-2 p-4 rounded-xl border-2 transition-all ${agentConfig.channel === ch.labelEn ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/30'}`}>
                            <ch.icon className="h-5 w-5 text-primary" />
                            <span className="text-sm font-medium">{isRTL ? ch.label : ch.labelEn}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  {wizardStep === 4 && (
                    <div className="space-y-4">
                      <Label className="text-lg">{isRTL ? 'قاعدة المعرفة' : 'Knowledge Base'}</Label>
                      <Textarea value={agentConfig.knowledge} onChange={e => setAgentConfig(p => ({ ...p, knowledge: e.target.value }))} placeholder={isRTL ? 'أدخل المعلومات التي تريد تدريب الوكيل عليها...' : 'Enter the knowledge you want to train the agent on...'} rows={6} />
                      <p className="text-sm text-muted-foreground">{isRTL ? 'يمكنك إضافة أسئلة شائعة، معلومات عن شركتك، أو أي محتوى تريد أن يعرفه الوكيل' : 'Add FAQs, company info, or any content for the agent to know'}</p>
                    </div>
                  )}

                  <div className="flex justify-between mt-8">
                    <Button variant="outline" onClick={() => setWizardStep(Math.max(1, wizardStep - 1))} disabled={wizardStep === 1}>
                      {isRTL ? 'السابق' : 'Previous'}
                    </Button>
                    {wizardStep < 4 ? (
                      <Button onClick={() => setWizardStep(wizardStep + 1)}>
                        {isRTL ? 'التالي' : 'Next'} <ArrowRight className="h-4 w-4 ml-2" />
                      </Button>
                    ) : (
                      <Button className="bg-gradient-to-r from-primary to-purple-600" onClick={() => {
                        const selectedTemplate = agentTemplates.find(t => t.id === agentConfig.role);
                        if (selectedTemplate) {
                          handleTryAgent(selectedTemplate);
                        } else {
                          toast({ title: isRTL ? 'اختر دور الوكيل أولاً' : 'Select agent role first', variant: 'destructive' });
                        }
                      }}>
                        <Rocket className="h-4 w-4 mr-2" />
                        {isRTL ? 'إنشاء وتجربة الوكيل' : 'Create & Test Agent'}
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </section>

          {/* Deployment Channels */}
          <section className="py-16">
            <div className="container mx-auto px-4">
              <h2 className="text-3xl font-bold text-center mb-4">{isRTL ? 'النشر عبر قنوات متعددة' : 'Multi-Channel Deployment'}</h2>
              <p className="text-muted-foreground text-center mb-12 text-lg">{isRTL ? 'انشر وكيلك على أي منصة يتواجد فيها عملاؤك' : 'Deploy your agent wherever your customers are'}</p>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {deploymentChannels.map((ch, i) => (
                  <motion.div key={i} initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.1 }} viewport={{ once: true }}>
                    <Card className="text-center p-6 hover:shadow-xl transition-all hover:scale-105 border-primary/10 hover:border-primary/30">
                      <ch.icon className="h-10 w-10 mx-auto mb-3 text-primary" />
                      <p className="font-medium text-sm">{isRTL ? ch.label : ch.labelEn}</p>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* Use Cases */}
          <section className="py-16 bg-muted/30">
            <div className="container mx-auto px-4">
              <h2 className="text-3xl font-bold text-center mb-12">{isRTL ? 'حالات الاستخدام' : 'Use Cases'}</h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[
                  { icon: '🏥', title: isRTL ? 'الرعاية الصحية' : 'Healthcare', desc: isRTL ? 'حجز المواعيد والرد على الاستفسارات الطبية' : 'Appointment booking and medical inquiries' },
                  { icon: '🏢', title: isRTL ? 'العقارات' : 'Real Estate', desc: isRTL ? 'عرض العقارات والرد على استفسارات المشترين' : 'Property listings and buyer inquiries' },
                  { icon: '🎓', title: isRTL ? 'التعليم' : 'Education', desc: isRTL ? 'توجيه الطلاب واختيار البرامج المناسبة' : 'Student guidance and program selection' },
                  { icon: '🛒', title: isRTL ? 'التجارة الإلكترونية' : 'E-commerce', desc: isRTL ? 'مساعدة العملاء في التسوق والطلبات' : 'Customer shopping and order assistance' },
                  { icon: '🏦', title: isRTL ? 'الخدمات المالية' : 'Financial Services', desc: isRTL ? 'الرد على استفسارات الحسابات والخدمات' : 'Account and service inquiries' },
                  { icon: '✈️', title: isRTL ? 'السفر والسياحة' : 'Travel & Tourism', desc: isRTL ? 'حجز الرحلات والفنادق وتقديم التوصيات' : 'Flight/hotel booking and recommendations' },
                ].map((uc, i) => (
                  <Card key={i} className="p-6 hover:shadow-lg transition-shadow">
                    <div className="text-3xl mb-3">{uc.icon}</div>
                    <h3 className="font-bold text-lg mb-2">{uc.title}</h3>
                    <p className="text-muted-foreground text-sm">{uc.desc}</p>
                  </Card>
                ))}
              </div>
            </div>
          </section>

          {/* CTA */}
          <section className="py-20">
            <div className="container mx-auto px-4">
              <Card className="bg-gradient-to-br from-primary/10 to-purple-500/10 border-primary/20 p-12 text-center">
                <h2 className="text-3xl font-bold mb-4">{isRTL ? 'هل تريد وكيل ذكاء اصطناعي مخصص لعملك؟' : 'Want a Custom AI Agent for Your Business?'}</h2>
                <p className="text-muted-foreground text-lg mb-8 max-w-2xl mx-auto">{isRTL ? 'تواصل معنا لبناء وكيل ذكي مصمم خصيصاً لاحتياجات عملك' : 'Contact us to build a custom AI agent tailored to your business needs'}</p>
                <div className="flex flex-wrap justify-center gap-4">
                  <a href="https://wa.me/967770336665" target="_blank" rel="noopener noreferrer">
                    <Button size="lg" className="bg-gradient-to-r from-green-500 to-green-600 text-lg px-8">
                      <Phone className="h-5 w-5 mr-2" /> {isRTL ? 'تواصل عبر واتساب' : 'Contact via WhatsApp'}
                    </Button>
                  </a>
                  <a href="mailto:info@aihubnm.com">
                    <Button size="lg" variant="outline" className="text-lg px-8">
                      <Mail className="h-5 w-5 mr-2" /> {isRTL ? 'أرسل بريد إلكتروني' : 'Send Email'}
                    </Button>
                  </a>
                </div>
              </Card>
            </div>
          </section>
        </>
      )}

      {/* Agent Chat Dialog */}
      <Dialog open={!!tryAgent} onOpenChange={() => { setTryAgent(null); setChatMessages([]); }}>
        <DialogContent className="max-w-2xl h-[80vh] flex flex-col" dir={isRTL ? 'rtl' : 'ltr'}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              {tryAgent && (
                <>
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${tryAgent.color} flex items-center justify-center`}>
                    <tryAgent.icon className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <p className="text-lg">{isRTL ? tryAgent.title : tryAgent.titleEn}</p>
                    <p className="text-xs text-muted-foreground font-normal">{isRTL ? tryAgent.description : tryAgent.descriptionEn}</p>
                  </div>
                </>
              )}
            </DialogTitle>
          </DialogHeader>

          <ScrollArea className="flex-1 pr-4" ref={scrollRef}>
            <div className="space-y-4 py-4">
              {chatMessages.length === 0 && (
                <div className="text-center py-12 text-muted-foreground">
                  <Bot className="h-16 w-16 mx-auto mb-4 opacity-30" />
                  <p>{isRTL ? 'ابدأ محادثة مع الوكيل الذكي' : 'Start a conversation with the AI agent'}</p>
                </div>
              )}
              {chatMessages.map((msg, i) => (
                <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  {msg.role === 'assistant' && (
                    <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${tryAgent?.color || 'from-primary to-purple-500'} flex items-center justify-center flex-shrink-0`}>
                      <Bot className="h-4 w-4 text-white" />
                    </div>
                  )}
                  <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${msg.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                    {msg.content}
                  </div>
                  {msg.role === 'user' && (
                    <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                      <User className="h-4 w-4" />
                    </div>
                  )}
                </div>
              ))}
              {isStreaming && chatMessages[chatMessages.length - 1]?.role !== 'assistant' && (
                <div className="flex gap-3">
                  <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${tryAgent?.color || 'from-primary to-purple-500'} flex items-center justify-center`}>
                    <Bot className="h-4 w-4 text-white" />
                  </div>
                  <div className="bg-muted rounded-2xl px-4 py-3">
                    <Loader2 className="h-4 w-4 animate-spin" />
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          <div className="flex gap-2 items-center border-t pt-4">
            {chatMessages.length > 0 && (
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" onClick={copyChat}>
                  {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                </Button>
                <Button variant="ghost" size="icon" onClick={() => setChatMessages([])}>
                  <RotateCcw className="h-4 w-4" />
                </Button>
              </div>
            )}
            <Textarea value={userInput} onChange={e => setUserInput(e.target.value)} placeholder={isRTL ? 'اكتب رسالتك...' : 'Type your message...'} className="flex-1 min-h-[44px] max-h-[120px] resize-none" rows={1}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendMessage(); } }}
            />
            <Button onClick={handleSendMessage} disabled={isStreaming || !userInput.trim()} className="bg-gradient-to-r from-primary to-purple-600">
              {isStreaming ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AIAgentsPlatform;
