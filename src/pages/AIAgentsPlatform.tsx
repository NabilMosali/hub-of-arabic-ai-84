import React, { useState, useRef, useCallback } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { motion } from 'framer-motion';
import {
  Bot, Zap, Users, MessageSquare, Send, Loader2, Sparkles, ArrowRight, CheckCircle,
  Globe, Phone, Mail, Shield, Rocket, Building2, ShoppingCart, GraduationCap,
  Headphones, Calendar, BarChart3, Settings, Workflow, Code, Copy, Check, RotateCcw,
  User, Star, Play, Eye, Brain, Cpu, Network, Layers, Search, Video, Link,
  Smartphone, Monitor, MessageCircle, Instagram, Music, Presentation, Mic,
  FileText, Clock, Award, TrendingUp, Heart, ThumbsUp, Quote
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';

type ChatMessage = { role: 'user' | 'assistant'; content: string };

const AGENT_CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/agent-chat`;

const agentTemplates = [
  {
    id: 'customer-support',
    title: 'وكيل دعم العملاء',
    titleEn: 'Customer Support Agent',
    description: 'يرد على استفسارات العملاء ويحل المشاكل تلقائياً مع تصعيد ذكي',
    descriptionEn: 'Handles customer inquiries and resolves issues with smart escalation',
    icon: Headphones,
    color: 'from-blue-500 to-cyan-500',
    category: 'تواصل اجتماعي',
    features: ['رد تلقائي 24/7', 'تحليل المشاعر', 'تصعيد ذكي'],
  },
  {
    id: 'sales',
    title: 'وكيل المبيعات',
    titleEn: 'Sales Agent',
    description: 'يساعد في تأهيل العملاء المحتملين وإتمام الصفقات وتقديم العروض',
    descriptionEn: 'Qualifies leads, closes deals, and presents offers',
    icon: ShoppingCart,
    color: 'from-green-500 to-emerald-500',
    category: 'تجارة إلكترونية',
    features: ['تأهيل العملاء', 'عروض مخصصة', 'متابعة تلقائية'],
  },
  {
    id: 'lead-gen',
    title: 'وكيل توليد العملاء',
    titleEn: 'Lead Generation Agent',
    description: 'يجمع بيانات العملاء المحتملين ويؤهلهم ويصنفهم تلقائياً',
    descriptionEn: 'Collects, qualifies, and categorizes potential customer data',
    icon: Users,
    color: 'from-purple-500 to-violet-500',
    category: 'تسويق',
    features: ['جمع البيانات', 'تصنيف العملاء', 'إرسال تنبيهات'],
  },
  {
    id: 'booking',
    title: 'وكيل حجز المواعيد',
    titleEn: 'Appointment Booking Agent',
    description: 'يدير جدولة المواعيد والحجوزات تلقائياً مع التذكيرات',
    descriptionEn: 'Manages scheduling, bookings, and reminders automatically',
    icon: Calendar,
    color: 'from-orange-500 to-amber-500',
    category: 'بيانات',
    features: ['حجز تلقائي', 'تذكيرات', 'إدارة الجدول'],
  },
  {
    id: 'seo-consultant',
    title: 'وكيل استشارات SEO',
    titleEn: 'SEO Consultant Agent',
    description: 'يحلل المواقع ويقدم توصيات تحسين محركات البحث والذكاء الاصطناعي',
    descriptionEn: 'Analyzes websites and provides SEO & AI search recommendations',
    icon: Globe,
    color: 'from-teal-500 to-green-500',
    category: 'بحث',
    features: ['تحليل الموقع', 'كلمات مفتاحية', 'تقارير أداء'],
  },
  {
    id: 'marketing',
    title: 'وكيل التسويق الإبداعي',
    titleEn: 'Creative Marketing Agent',
    description: 'ينشئ محتوى تسويقي إبداعي ويدير الحملات والجدولة',
    descriptionEn: 'Creates creative marketing content and manages campaigns',
    icon: Sparkles,
    color: 'from-pink-500 to-rose-500',
    category: 'تسويق',
    features: ['إنشاء محتوى', 'جدولة نشر', 'تحليل أداء'],
  },
  {
    id: 'ecommerce',
    title: 'وكيل التجارة الإلكترونية',
    titleEn: 'E-commerce Assistant',
    description: 'يساعد العملاء في التسوق واختيار المنتجات وتتبع الطلبات',
    descriptionEn: 'Helps customers shop, choose products, and track orders',
    icon: ShoppingCart,
    color: 'from-indigo-500 to-blue-500',
    category: 'تجارة إلكترونية',
    features: ['توصيات منتجات', 'تتبع الطلبات', 'مقارنة أسعار'],
  },
  {
    id: 'hr',
    title: 'وكيل الموارد البشرية',
    titleEn: 'HR Recruitment Agent',
    description: 'يفرز السير الذاتية ويدير عملية التوظيف والمقابلات',
    descriptionEn: 'Screens CVs, manages recruitment, and schedules interviews',
    icon: Users,
    color: 'from-yellow-500 to-orange-500',
    category: 'بيانات',
    features: ['فرز السير الذاتية', 'جدولة المقابلات', 'تقييم المرشحين'],
  },
  {
    id: 'course-advisor',
    title: 'وكيل المستشار التعليمي',
    titleEn: 'Course Advisor Agent',
    description: 'يوجه المتعلمين لاختيار الدورات والمسارات التعليمية المناسبة',
    descriptionEn: 'Guides learners to choose suitable courses and learning paths',
    icon: GraduationCap,
    color: 'from-cyan-500 to-blue-500',
    category: 'بحث',
    features: ['توصيات مخصصة', 'مسارات تعلم', 'تقييم مهارات'],
  },
  {
    id: 'faq',
    title: 'وكيل قاعدة المعرفة',
    titleEn: 'FAQ Knowledge Agent',
    description: 'يجيب على الأسئلة الشائعة فوراً من قاعدة المعرفة مع التعلم المستمر',
    descriptionEn: 'Answers FAQs instantly from knowledge base with continuous learning',
    icon: Brain,
    color: 'from-violet-500 to-purple-500',
    category: 'بحث',
    features: ['إجابات فورية', 'تعلم مستمر', 'بحث ذكي'],
  },
  {
    id: 'complaint',
    title: 'وكيل الشكاوى',
    titleEn: 'Customer Complaint Agent',
    description: 'يستقبل شكاوى العملاء ويصنفها ويتابع حلها تلقائياً',
    descriptionEn: 'Receives, categorizes, and tracks customer complaints',
    icon: FileText,
    color: 'from-red-500 to-orange-500',
    category: 'تواصل اجتماعي',
    features: ['استقبال الشكاوى', 'تصنيف تلقائي', 'متابعة الحل'],
  },
  {
    id: 'review',
    title: 'وكيل تقييم العملاء',
    titleEn: 'Customer Review Agent',
    description: 'يجمع تقييمات وآراء العملاء ويحللها لتحسين الخدمة',
    descriptionEn: 'Collects and analyzes customer reviews to improve service',
    icon: Star,
    color: 'from-amber-500 to-yellow-500',
    category: 'بيانات',
    features: ['جمع التقييمات', 'تحليل الآراء', 'تقارير رضا'],
  },
  {
    id: 'it-support',
    title: 'وكيل الدعم التقني',
    titleEn: 'IT Support Agent',
    description: 'يحل المشاكل التقنية ويدير طلبات خدمات تكنولوجيا المعلومات',
    descriptionEn: 'Resolves technical issues and manages IT service requests',
    icon: Code,
    color: 'from-slate-500 to-gray-600',
    category: 'بحث',
    features: ['حل المشاكل', 'تذاكر الدعم', 'قاعدة معرفة تقنية'],
  },
  {
    id: 'real-estate',
    title: 'وكيل العقارات',
    titleEn: 'Real Estate Agent',
    description: 'يعرض العقارات ويرد على استفسارات المشترين ويجدول المعاينات',
    descriptionEn: 'Lists properties, answers buyer inquiries, and schedules viewings',
    icon: Building2,
    color: 'from-emerald-500 to-teal-500',
    category: 'تجارة إلكترونية',
    features: ['عرض العقارات', 'جدولة المعاينات', 'مقارنة العروض'],
  },
  {
    id: 'healthcare',
    title: 'وكيل الرعاية الصحية',
    titleEn: 'Healthcare Agent',
    description: 'يساعد في حجز المواعيد الطبية والرد على الاستفسارات الصحية',
    descriptionEn: 'Helps book medical appointments and answers health inquiries',
    icon: Heart,
    color: 'from-rose-500 to-pink-500',
    category: 'بيانات',
    features: ['حجز مواعيد طبية', 'استفسارات صحية', 'تذكيرات الأدوية'],
  },
];

const deploymentChannels = [
  { icon: Globe, label: 'الموقع الإلكتروني', labelEn: 'Website Chatbot', desc: 'دمج مباشر في موقعك', descEn: 'Embed directly on your website' },
  { icon: MessageSquare, label: 'واتساب', labelEn: 'WhatsApp', desc: 'تواصل عبر واتساب', descEn: 'Connect via WhatsApp' },
  { icon: Phone, label: 'وكيل الهاتف', labelEn: 'Phone Agent', desc: 'مكالمات صوتية ذكية', descEn: 'Smart voice calls' },
  { icon: Mic, label: 'وكيل صوتي', labelEn: 'Voice Agent', desc: 'تفاعل صوتي طبيعي', descEn: 'Natural voice interaction' },
  { icon: MessageCircle, label: 'ماسنجر', labelEn: 'Messenger', desc: 'فيسبوك ماسنجر', descEn: 'Facebook Messenger' },
  { icon: Instagram, label: 'انستغرام', labelEn: 'Instagram', desc: 'رسائل انستغرام المباشرة', descEn: 'Instagram Direct Messages' },
  { icon: Mail, label: 'Gmail', labelEn: 'Gmail Agent', desc: 'ردود بريد إلكتروني ذكية', descEn: 'Smart email responses' },
  { icon: MessageSquare, label: 'SMS', labelEn: 'SMS Agent', desc: 'رسائل نصية تلقائية', descEn: 'Automated text messages' },
  { icon: ShoppingCart, label: 'شوبيفاي', labelEn: 'Shopify Agent', desc: 'دعم متجرك الإلكتروني', descEn: 'E-store support' },
  { icon: Send, label: 'تيليجرام', labelEn: 'Telegram', desc: 'بوت تيليجرام ذكي', descEn: 'Smart Telegram bot' },
  { icon: Presentation, label: 'عروض تقديمية', labelEn: 'Presentation Agent', desc: 'مقدم عروض بالذكاء الاصطناعي', descEn: 'AI-powered presenter' },
  { icon: Monitor, label: 'مستقل', labelEn: 'Standalone Agent', desc: 'صفحة وكيل مستقلة', descEn: 'Standalone agent page' },
  { icon: Smartphone, label: 'تطبيق موبايل', labelEn: 'Agent App', desc: 'تطبيق وكيل مخصص', descEn: 'Dedicated agent app' },
  { icon: Monitor, label: 'كيوسك', labelEn: 'Kiosk Agent', desc: 'شاشات تفاعلية', descEn: 'Interactive kiosk screens' },
  { icon: Code, label: 'ووردبريس', labelEn: 'WordPress', desc: 'إضافة ووردبريس', descEn: 'WordPress plugin' },
];

const powerfulTools = [
  { icon: Calendar, title: 'جدولة في Google Calendar', titleEn: 'Set Appointment in Google Calendar', desc: 'جدولة الأحداث والمواعيد في تقويم Google', descEn: 'Schedule events and appointments in your Google Calendar' },
  { icon: Workflow, title: 'تشغيل سير العمل', titleEn: 'Trigger Workflow', desc: 'اسمح لوكيلك ببدء سير عمل محدد مسبقاً', descEn: 'Allow your agent to start predefined workflows' },
  { icon: Video, title: 'مشاركة الفيديو', titleEn: 'Share Video', desc: 'اسمح لوكيلك بتشغيل مقاطع فيديو ذات صلة', descEn: 'Allow your agent to play relevant videos' },
  { icon: Link, title: 'عرض قائمة العناصر', titleEn: 'Show List of Items', desc: 'اسمح لوكيلك بمشاركة قائمة روابط مفيدة', descEn: 'Allow your agent to share a list of helpful links' },
  { icon: Code, title: 'إرسال طلب API', titleEn: 'Send API Request', desc: 'اسمح لوكيلك بالتفاعل مع APIs خارجية', descEn: 'Allow your agent to interact with external APIs' },
  { icon: MessageSquare, title: 'إرسال رسالة عبر Slack', titleEn: 'Send Message via Slack', desc: 'اسمح لوكيلك بإرسال رسائل Slack', descEn: 'Allow your agent to send Slack DMs or messages' },
  { icon: Search, title: 'البحث في الموقع', titleEn: 'Find in Website', desc: 'اسمح لوكيلك بالبحث في موقع ومشاركة المحتوى', descEn: 'Allow your agent to search a website and share content' },
  { icon: Mail, title: 'إرسال بريد إلكتروني', titleEn: 'Send Email', desc: 'اسمح لوكيلك بإنشاء وإرسال رسائل بريد إلكتروني', descEn: 'Allow your agent to compose and send emails' },
];

const testimonials = [
  {
    name: 'أحمد الراشد',
    nameEn: 'Ahmed Al-Rashid',
    role: 'مدير تقنية المعلومات',
    roleEn: 'IT Director',
    company: 'شركة الابتكار الرقمي',
    companyEn: 'Digital Innovation Co.',
    text: 'وكيل الذكاء الاصطناعي غيّر قواعد اللعبة لعملنا. وفّر لنا وقتاً هائلاً في خدمة العملاء وزاد رضا العملاء بنسبة 85%.',
    textEn: 'The AI Agent has been a game-changer for our business, saving us incredible time in customer service and increasing satisfaction by 85%.',
    avatar: '👨‍💼',
  },
  {
    name: 'سارة المنصوري',
    nameEn: 'Sarah Al-Mansoori',
    role: 'مديرة التسويق',
    roleEn: 'Marketing Director',
    company: 'مجموعة النجاح التجارية',
    companyEn: 'Success Business Group',
    text: 'الوكيل الذكي يعمل 24/7 دون توقف. استطعنا تحويل 70% من الاستفسارات الروتينية إلى ردود تلقائية دقيقة ومخصصة.',
    textEn: 'The smart agent works 24/7 non-stop. We converted 70% of routine inquiries into precise, personalized automatic responses.',
    avatar: '👩‍💼',
  },
  {
    name: 'محمد العلي',
    nameEn: 'Mohammed Al-Ali',
    role: 'صاحب متجر إلكتروني',
    roleEn: 'E-commerce Owner',
    company: 'متجر الإبداع',
    companyEn: 'Creativity Store',
    text: 'وجدت أن أداة بناء الوكلاء سهلة وبديهية. بنيت وكيل مبيعات في دقائق وبدأ يولد عملاء محتملين فوراً. أداة لا غنى عنها!',
    textEn: 'The agent builder is intuitive and easy. I built a sales agent in minutes and it started generating leads immediately. Indispensable!',
    avatar: '👨‍💻',
  },
];

const faqItems = [
  { q: 'ما هي وكلاء الذكاء الاصطناعي؟', qEn: 'What are AI Agents?', a: 'وكلاء الذكاء الاصطناعي هم أدوات آلية قوية لخدمة العملاء توفر مساعدة فورية، ترد على استفسارات المستخدمين، وتوجه العملاء خلال العمليات مثل ملء النماذج واستكشاف الأخطاء. تعمل على مدار الساعة وتحسن رضا العملاء وتقلل أوقات الاستجابة.', aEn: 'AI Agents are powerful automated customer service tools that provide real-time assistance, answer user queries, and guide customers through processes. They offer 24/7 availability, enhance customer satisfaction, and reduce response times.' },
  { q: 'كيف يعمل الوكيل مع النماذج؟', qEn: 'How do AI Agents work with forms?', a: 'يمكن للوكلاء التكامل مع نماذج متعددة، وتوجيه المستخدمين خلال عملية ملء النماذج من خلال تقديم مساعدة فورية والإجابة على الأسئلة وتنسيق الردود تلقائياً.', aEn: 'AI Agents can integrate with multiple forms, guiding users through the form-filling process by providing real-time assistance, answering questions, and formatting responses automatically.' },
  { q: 'كيف يمكنني تخصيص الوكيل لعلامتي التجارية؟', qEn: 'How can I customize an AI Agent for my brand?', a: 'يمكنك تخصيص وكيلك بالكامل بما في ذلك السلوك والمظهر وأسلوب التفاعل ليتوافق مع هوية علامتك التجارية. يدعم النظام الصور المخصصة والألوان والأسماء.', aEn: 'You can fully customize your AI Agent including behavior, appearance, and interaction style to match your brand identity. Supports custom images, colors, and names.' },
  { q: 'كيف أدرّب وكيلي الذكي؟', qEn: 'How do I train my AI Agent?', a: 'تدريب وكيلك سهل ومرن. يمكنك تدريبه باستخدام طرق متنوعة مثل زحف URL، رفع المستندات، إدخال نصي مباشر، وأسئلة وأجوبة مخصصة. يمكنك أيضاً التحدث مع وكيلك مباشرة لتجربة تدريب تفاعلية.', aEn: 'Training is simple and flexible. Use URL crawling, document uploads, direct text input, and custom Q&As. You can also talk directly with your agent for interactive training.' },
  { q: 'ما الإجراءات التي يمكن للوكيل تنفيذها؟', qEn: 'What actions can AI Agents perform?', a: 'يمكن للوكلاء تنفيذ إجراءات ديناميكية بناءً على نية المستخدم، مثل إرسال النماذج، تشغيل سير العمل، جدولة المواعيد، إرسال الرسائل، وتقديم معلومات محددة ذات صلة بالمهمة.', aEn: 'AI Agents can perform dynamic actions based on user intent, such as form submission, workflow triggers, appointment scheduling, sending messages, and providing task-relevant information.' },
  { q: 'هل الوكلاء متاحون بلغات متعددة؟', qEn: 'Are AI Agents available in multiple languages?', a: 'نعم، يدعم وكلاء الذكاء الاصطناعي لغات متعددة بما في ذلك العربية والإنجليزية، مما يسمح للمستخدمين من خلفيات مختلفة بالتفاعل بلغتهم المفضلة.', aEn: 'Yes, AI Agents support multiple languages including Arabic and English, allowing users from different backgrounds to interact in their preferred language.' },
  { q: 'كيف يضمن الوكيل دقة البيانات؟', qEn: 'How do AI Agents ensure data accuracy?', a: 'يحسن الوكلاء دقة البيانات من خلال التحقق من المدخلات في الوقت الفعلي وتنسيق ردود المستخدمين وفقاً للهيكل المطلوب. هذا يقلل الأخطاء اليدوية ويعزز تناسق البيانات.', aEn: 'AI Agents improve data accuracy by validating inputs in real time and formatting user responses according to required structures, reducing errors and enhancing consistency.' },
  { q: 'هل يمكنني مراقبة تفاعلات وكيلي؟', qEn: 'Can I monitor my AI Agent interactions?', a: 'نعم، جميع التفاعلات والإجراءات التي يتخذها الوكيل مرئية في لوحة المحادثات، حيث يمكنك مراجعة بيانات المحادثة وتتبع النتائج لضمان الشفافية الكاملة.', aEn: 'Yes, all interactions are visible in the Conversations dashboard where you can review data and track results for complete transparency.' },
  { q: 'ما مدى أمان البيانات التي يتعامل معها الوكيل؟', qEn: 'How secure is the data handled by AI Agents?', a: 'يلتزم وكلاء الذكاء الاصطناعي بمعايير الأمان الصناعية، ويضمن تشفير جميع البيانات المجمعة والمعالجة وتأمينها بالكامل.', aEn: 'AI Agents adhere to industry-standard security protocols, ensuring all collected and processed data is encrypted and fully secured.' },
  { q: 'هل يمكن للوكلاء التوسع مع نمو عملي؟', qEn: 'Can AI Agents scale as my business grows?', a: 'بالتأكيد. تم تصميم وكلاء الذكاء الاصطناعي للتوسع مع عملك، والتعامل مع أعباء العمل المتزايدة والاحتياجات المتطورة دون المساومة على الأداء أو الكفاءة.', aEn: 'Absolutely. AI Agents are designed to scale with your business, handling increasing workloads and evolving needs without compromising performance.' },
];

const AIAgentsPlatform = () => {
  const { isRTL } = useLanguage();

  // Lead gate
  const [isLeadSubmitted, setIsLeadSubmitted] = useState(() => localStorage.getItem('agent_platform_lead_submitted') === 'true');
  const [leadForm, setLeadForm] = useState({ fullName: '', phone: '', email: '', companyName: '' });
  const [isSubmittingLead, setIsSubmittingLead] = useState(false);

  // Agent builder wizard
  const [wizardStep, setWizardStep] = useState(1);
  const [agentConfig, setAgentConfig] = useState({ name: '', role: '', channel: '', knowledge: '', tone: 'professional' });

  // Try agent chat
  const [tryAgent, setTryAgent] = useState<typeof agentTemplates[0] | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [userInput, setUserInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [copied, setCopied] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Active channel demo
  const [activeChannel, setActiveChannel] = useState(0);

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadForm.fullName || !leadForm.phone || !leadForm.email || !leadForm.companyName) {
      toast({ title: isRTL ? 'خطأ' : 'Error', description: isRTL ? 'جميع الحقول مطلوبة' : 'All fields are required', variant: 'destructive' });
      return;
    }
    setIsSubmittingLead(true);
    try {
      const { error } = await supabase.from('agent_platform_leads' as any).insert({
        full_name: leadForm.fullName, phone: leadForm.phone, email: leadForm.email, company_name: leadForm.companyName,
      });
      if (error) throw error;
      localStorage.setItem('agent_platform_lead_submitted', 'true');
      setIsLeadSubmitted(true);
      toast({ title: isRTL ? 'تم التسجيل بنجاح!' : 'Registered successfully!' });
    } catch {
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
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}` },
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
                if (last?.role === 'assistant') return prev.map((m, i) => i === prev.length - 1 ? { ...m, content: assistantContent } : m);
                return [...prev, { role: 'assistant', content: assistantContent }];
              });
            }
          } catch {}
        }
      }
    } catch (err: any) {
      if (err.name !== 'AbortError') setChatMessages(prev => [...prev, { role: 'assistant', content: 'حدث خطأ، يرجى المحاولة مرة أخرى.' }]);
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
              {isRTL ? 'مستقبل خدمة العملاء' : 'The Future of Customer Service'}
            </Badge>
            <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary via-purple-500 to-pink-500 bg-clip-text text-transparent">
              {isRTL ? 'ابنِ ودرّب وكيل ذكاء اصطناعي خاص بك' : 'Build and Train Your Own AI Agent'}
            </h1>
            <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
              {isRTL
                ? 'أنشئ وكلاء ذكاء اصطناعي قادرين على الرد على العملاء، جمع البيانات، تشغيل الأتمتة، وتنفيذ الإجراءات عبر 15+ قناة مختلفة'
                : 'Create AI agents that respond to customers, collect data, run automations, and execute actions across 15+ channels'}
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Button size="lg" className="bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-700 text-lg px-8" onClick={() => document.getElementById('agent-builder')?.scrollIntoView({ behavior: 'smooth' })}>
                <Rocket className="h-5 w-5 mr-2" />
                {isRTL ? 'أنشئ وكيلك الآن — مجاناً!' : 'Create Your AI Agent — Free!'}
              </Button>
              <Button size="lg" variant="outline" className="text-lg px-8" onClick={() => document.getElementById('demo-channels')?.scrollIntoView({ behavior: 'smooth' })}>
                <Play className="h-5 w-5 mr-2" />
                {isRTL ? 'شاهد العروض التوضيحية' : 'Demo AI Agents'}
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Demo Channels Section */}
      <section id="demo-channels" className="py-20 bg-gradient-to-b from-background to-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <Badge className="mb-4 bg-green-500/10 text-green-600 border-green-500/20">Demo</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">{isRTL ? 'شاهد وكلاء الذكاء الاصطناعي أثناء العمل' : 'Demo AI Agents in Action'}</h2>
            <p className="text-muted-foreground text-lg">{isRTL ? 'حسّن رضا المستخدمين على كل قناة' : 'Improve user satisfaction on every channel'}</p>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-8 gap-3 mb-8">
            {deploymentChannels.slice(0, 8).map((ch, i) => (
              <button key={i} onClick={() => setActiveChannel(i)}
                className={`flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all text-center ${activeChannel === i ? 'border-primary bg-primary/5 shadow-lg' : 'border-border hover:border-primary/30'}`}>
                <ch.icon className={`h-6 w-6 ${activeChannel === i ? 'text-primary' : 'text-muted-foreground'}`} />
                <span className="text-xs font-medium">{isRTL ? ch.label : ch.labelEn}</span>
              </button>
            ))}
          </div>

          <motion.div key={activeChannel} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
            <Card className="max-w-2xl mx-auto overflow-hidden border-primary/20 shadow-2xl">
              <div className="bg-gradient-to-r from-primary to-purple-600 p-4 text-white flex items-center gap-3">
                {React.createElement(deploymentChannels[activeChannel].icon, { className: 'h-6 w-6' })}
                <div>
                  <p className="font-bold">{isRTL ? deploymentChannels[activeChannel].label : deploymentChannels[activeChannel].labelEn}</p>
                  <p className="text-xs opacity-80">{isRTL ? deploymentChannels[activeChannel].desc : deploymentChannels[activeChannel].descEn}</p>
                </div>
              </div>
              <div className="p-6 space-y-4">
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                    <Bot className="h-4 w-4 text-primary" />
                  </div>
                  <div className="bg-muted rounded-2xl rounded-tl-none px-4 py-3 text-sm max-w-[80%]">
                    {isRTL ? `مرحباً! 👋 أنا وكيل الذكاء الاصطناعي الخاص بك على ${deploymentChannels[activeChannel].label}. كيف يمكنني مساعدتك اليوم؟` : `Hi! 👋 I'm your AI Agent on ${deploymentChannels[activeChannel].labelEn}. How can I help you today?`}
                  </div>
                </div>
                <div className="flex gap-3 justify-end">
                  <div className="bg-primary text-primary-foreground rounded-2xl rounded-tr-none px-4 py-3 text-sm max-w-[80%]">
                    {isRTL ? 'أريد حجز موعد استشارة' : 'I would like to schedule a consultation'}
                  </div>
                  <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                    <User className="h-4 w-4" />
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                    <Bot className="h-4 w-4 text-primary" />
                  </div>
                  <div className="bg-muted rounded-2xl rounded-tl-none px-4 py-3 text-sm max-w-[80%]">
                    <p className="mb-2">{isRTL ? 'بالتأكيد! 😊 ما هو الوقت المناسب لك؟' : 'Absolutely! 😊 When would you like to book?'}</p>
                    <div className="flex gap-2 flex-wrap">
                      <Badge variant="outline" className="cursor-pointer hover:bg-primary/10">02:00 PM</Badge>
                      <Badge variant="outline" className="cursor-pointer hover:bg-primary/10">02:30 PM</Badge>
                      <Badge variant="outline" className="cursor-pointer hover:bg-primary/10">03:00 PM</Badge>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>

          {/* More channels grid */}
          <div className="mt-12 grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-7 gap-3">
            {deploymentChannels.slice(8).map((ch, i) => (
              <Card key={i} className="text-center p-4 hover:shadow-lg transition-all hover:scale-105 border-primary/10 hover:border-primary/30 cursor-pointer">
                <ch.icon className="h-8 w-8 mx-auto mb-2 text-primary" />
                <p className="text-xs font-medium">{isRTL ? ch.label : ch.labelEn}</p>
              </Card>
            ))}
          </div>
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
                <CardDescription>{isRTL ? 'أدخل بياناتك للوصول إلى أداة بناء الوكلاء والقوالب الجاهزة' : 'Enter your info to access the agent builder and templates'}</CardDescription>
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
                    {isRTL ? 'ابدأ الآن — مجاناً!' : 'Get Started — Free!'}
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
                <Badge className="mb-4 bg-purple-500/10 text-purple-600 border-purple-500/20">{isRTL ? 'قوالب جاهزة' : 'Templates'}</Badge>
                <h2 className="text-3xl font-bold mb-4">{isRTL ? '15+ قالب وكيل ذكاء اصطناعي جاهز' : '15+ Pre-built AI Agent Templates'}</h2>
                <p className="text-muted-foreground text-lg">{isRTL ? 'سواء كنت توظف موظفين أو تقدم دعم عملاء أو تجمع ملاحظات — وكلاؤنا جاهزون لمساعدتك' : 'Whether hiring, providing support, or collecting feedback — our agents are ready to help'}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                {agentTemplates.map((agent, i) => (
                  <motion.div key={agent.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }} viewport={{ once: true }}>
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

          {/* Powerful Tools Section */}
          <section className="py-20 bg-gradient-to-b from-muted/30 to-background">
            <div className="container mx-auto px-4">
              <div className="text-center mb-12">
                <Badge className="mb-4 bg-orange-500/10 text-orange-600 border-orange-500/20"><Zap className="h-3 w-3 mr-1" />{isRTL ? 'أدوات قوية' : 'Powerful Tools'}</Badge>
                <h2 className="text-3xl md:text-4xl font-bold mb-4">{isRTL ? 'عزّز وكلاءك بأدوات قوية' : 'Boost Your AI Agents with Powerful Tools'}</h2>
                <p className="text-muted-foreground text-lg">{isRTL ? 'أتمت المهام بسهولة — مثل الجدولة، الرسائل، البحث، والمزيد — بنقرات قليلة' : 'Effortlessly automate tasks — scheduling, messaging, searching, and more — in just a few clicks'}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {powerfulTools.map((tool, i) => (
                  <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} viewport={{ once: true }}>
                    <Card className="h-full p-6 hover:shadow-xl transition-all hover:scale-[1.02] border-primary/10 hover:border-primary/30 group">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/10 to-purple-500/10 flex items-center justify-center mb-4 group-hover:from-primary/20 group-hover:to-purple-500/20 transition-colors">
                        <tool.icon className="h-6 w-6 text-primary" />
                      </div>
                      <h3 className="font-bold mb-2">{isRTL ? tool.title : tool.titleEn}</h3>
                      <p className="text-sm text-muted-foreground">{isRTL ? tool.desc : tool.descEn}</p>
                    </Card>
                  </motion.div>
                ))}
              </div>
              <div className="text-center mt-10">
                <Button size="lg" className="bg-gradient-to-r from-primary to-purple-600" onClick={() => document.getElementById('agent-builder')?.scrollIntoView({ behavior: 'smooth' })}>
                  <Rocket className="h-5 w-5 mr-2" />
                  {isRTL ? 'أنشئ وكيلك الآن' : 'Create Your AI Agent Today'}
                </Button>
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
                        {deploymentChannels.slice(0, 9).map(ch => (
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
                      <Textarea value={agentConfig.knowledge} onChange={e => setAgentConfig(p => ({ ...p, knowledge: e.target.value }))} placeholder={isRTL ? 'أدخل المعلومات التي تريد تدريب الوكيل عليها...\n\nيمكنك إضافة:\n• أسئلة شائعة\n• معلومات عن شركتك\n• روابط URL لموقعك\n• محتوى من مستندات' : 'Enter knowledge for training...\n\nYou can add:\n• FAQs\n• Company info\n• Website URLs\n• Document content'} rows={8} />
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
                        if (selectedTemplate) handleTryAgent(selectedTemplate);
                        else toast({ title: isRTL ? 'اختر دور الوكيل أولاً' : 'Select agent role first', variant: 'destructive' });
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

          {/* Human Escalation Section */}
          <section className="py-20">
            <div className="container mx-auto px-4">
              <div className="grid md:grid-cols-2 gap-12 items-center max-w-5xl mx-auto">
                <div>
                  <Badge className="mb-4 bg-blue-500/10 text-blue-600 border-blue-500/20"><Smartphone className="h-3 w-3 mr-1" />{isRTL ? 'تطبيق موبايل' : 'Mobile App'}</Badge>
                  <h2 className="text-3xl font-bold mb-4">{isRTL ? 'تطبيق موبايل للتدخل البشري' : 'Mobile App for Human Escalation'}</h2>
                  <p className="text-lg text-muted-foreground mb-6">
                    {isRTL
                      ? 'تدخل عند الحاجة وساعد عملاءك — كل ذلك من هاتفك. يتيح لك التطبيق مراقبة المحادثات والتدخل فوراً عندما يحتاج العميل لمساعدة بشرية.'
                      : 'Jump in when needed and assist your customers — all from your phone. Monitor conversations and intervene instantly when human help is needed.'}
                  </p>
                  <div className="space-y-3">
                    {[
                      isRTL ? 'إشعارات فورية عند طلب تدخل بشري' : 'Instant notifications for human escalation',
                      isRTL ? 'مراقبة جميع المحادثات في الوقت الفعلي' : 'Monitor all conversations in real-time',
                      isRTL ? 'تبديل سلس بين الوكيل والبشري' : 'Seamless handoff between AI and human',
                      isRTL ? 'تقارير ولوحة تحكم شاملة' : 'Comprehensive reports and dashboard',
                    ].map((item, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
                        <span className="text-sm">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <Card className="p-8 bg-gradient-to-br from-primary/5 to-purple-500/5 border-primary/20">
                  <div className="text-center">
                    <div className="w-20 h-20 bg-gradient-to-br from-primary to-purple-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl">
                      <Bot className="h-10 w-10 text-white" />
                    </div>
                    <h3 className="font-bold text-xl mb-2">{isRTL ? 'تطبيق وكيل الذكاء الاصطناعي' : 'AI Agent App'}</h3>
                    <p className="text-sm text-muted-foreground mb-6">{isRTL ? 'حمّل الآن!' : 'Download Now!'}</p>
                    <div className="flex justify-center gap-3">
                      <Button variant="outline" size="sm"><Smartphone className="h-4 w-4 mr-1" /> App Store</Button>
                      <Button variant="outline" size="sm"><Smartphone className="h-4 w-4 mr-1" /> Google Play</Button>
                    </div>
                  </div>
                </Card>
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

          {/* Testimonials Section */}
          <section className="py-20">
            <div className="container mx-auto px-4">
              <div className="text-center mb-12">
                <Badge className="mb-4 bg-yellow-500/10 text-yellow-600 border-yellow-500/20"><Star className="h-3 w-3 mr-1" />{isRTL ? 'آراء العملاء' : 'Testimonials'}</Badge>
                <h2 className="text-3xl font-bold mb-4">{isRTL ? 'أعمال حقيقية. نتائج حقيقية.' : 'Real Businesses. Real Results.'}</h2>
              </div>
              <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
                {testimonials.map((t, i) => (
                  <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.15 }} viewport={{ once: true }}>
                    <Card className="h-full p-6 hover:shadow-xl transition-shadow border-primary/10">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary/20 to-purple-500/20 flex items-center justify-center text-2xl">
                          {t.avatar}
                        </div>
                        <div>
                          <p className="font-bold text-sm">{isRTL ? t.name : t.nameEn}</p>
                          <p className="text-xs text-muted-foreground">{isRTL ? t.role : t.roleEn}</p>
                        </div>
                      </div>
                      <Quote className="h-6 w-6 text-primary/20 mb-2" />
                      <p className="text-sm leading-relaxed text-muted-foreground">{isRTL ? t.text : t.textEn}</p>
                      <div className="mt-4 flex items-center gap-1">
                        {[...Array(5)].map((_, si) => <Star key={si} className="h-4 w-4 fill-yellow-400 text-yellow-400" />)}
                      </div>
                      <p className="text-xs text-muted-foreground mt-2">{isRTL ? t.company : t.companyEn}</p>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* FAQ Section */}
          <section className="py-20 bg-muted/30">
            <div className="container mx-auto px-4 max-w-3xl">
              <div className="text-center mb-12">
                <h2 className="text-3xl font-bold mb-4">{isRTL ? 'الأسئلة الشائعة' : 'FAQ'}</h2>
              </div>
              <Accordion type="single" collapsible className="w-full space-y-2">
                {faqItems.map((faq, i) => (
                  <AccordionItem key={i} value={`faq-${i}`} className="border rounded-xl px-4 bg-card">
                    <AccordionTrigger className="text-sm font-medium hover:no-underline py-4">
                      {isRTL ? faq.q : faq.qEn}
                    </AccordionTrigger>
                    <AccordionContent className="text-sm text-muted-foreground pb-4 leading-relaxed">
                      {isRTL ? faq.a : faq.aEn}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </section>

          {/* CTA */}
          <section className="py-20">
            <div className="container mx-auto px-4">
              <Card className="bg-gradient-to-br from-primary/10 to-purple-500/10 border-primary/20 p-12 text-center">
                <h2 className="text-3xl font-bold mb-4">{isRTL ? 'هل تريد وكيل ذكاء اصطناعي مخصص لعملك؟' : 'Want a Custom AI Agent for Your Business?'}</h2>
                <p className="text-muted-foreground text-lg mb-8 max-w-2xl mx-auto">{isRTL ? 'تواصل معنا لبناء وكيل ذكي مصمم خصيصاً لاحتياجات عملك' : 'Contact us to build a custom AI agent for your business needs'}</p>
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
                  <div className="bg-muted rounded-2xl px-4 py-3"><Loader2 className="h-4 w-4 animate-spin" /></div>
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
