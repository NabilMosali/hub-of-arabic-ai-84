import React, { useState } from 'react';
import ChatbotDemo from '@/components/business/ChatbotDemo';
import { supabase } from '@/integrations/supabase/client';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { 
  ArrowRight, Building2, Zap, Shield, Headphones, 
  BarChart3, Bot, Workflow, Users, CheckCircle, 
  MessageSquare, Cog, TrendingUp, Globe, Star,
  Sparkles, Send, Clock, Phone, Mail, Play, Rocket,
  MessageCircle, Target, UserCheck, BarChart, Gift
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';

const BusinessSolutions = () => {
  const { isRTL } = useLanguage();
  const [showTrialModal, setShowTrialModal] = useState(false);
  const [trialForm, setTrialForm] = useState({
    businessName: '',
    businessType: '',
    email: '',
    phone: '',
    description: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleTrialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      // Save to database
      const { error } = await supabase
        .from('free_trial_requests')
        .insert({
          business_name: trialForm.businessName,
          business_type: trialForm.businessType,
          email: trialForm.email,
          phone: trialForm.phone,
          description: trialForm.description
        });

      if (error) throw error;

      // Send email notifications
      try {
        await supabase.functions.invoke('notify-trial-request', {
          body: {
            businessName: trialForm.businessName,
            businessType: trialForm.businessType,
            email: trialForm.email,
            phone: trialForm.phone,
            description: trialForm.description
          }
        });
      } catch (emailError) {
        console.error('Error sending email notification:', emailError);
        // Don't fail the submission if email fails
      }

      toast({
        title: isRTL ? 'تم إرسال طلبك بنجاح!' : 'Request submitted successfully!',
        description: isRTL 
          ? 'سنتواصل معك خلال 24 ساعة لتفعيل التجربة المجانية'
          : 'We will contact you within 24 hours to activate your free trial'
      });
      setShowTrialModal(false);
      setTrialForm({ businessName: '', businessType: '', email: '', phone: '', description: '' });
    } catch (error) {
      console.error('Error submitting trial request:', error);
      toast({
        title: isRTL ? 'حدث خطأ' : 'Error occurred',
        description: isRTL 
          ? 'لم نتمكن من إرسال طلبك. يرجى المحاولة مرة أخرى.'
          : 'Could not submit your request. Please try again.',
        variant: 'destructive'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const chatbotFeatures = [
    {
      icon: MessageCircle,
      title: isRTL ? 'ردود ذكية 24/7' : 'Smart 24/7 Responses',
      description: isRTL 
        ? 'الرد على استفسارات العملاء بشكل آلي وذكي على مدار الساعة'
        : 'Automatically respond to customer inquiries around the clock'
    },
    {
      icon: Target,
      title: isRTL ? 'جمع العملاء المحتملين' : 'Lead Generation',
      description: isRTL 
        ? 'جمع بيانات العملاء المحتملين وتأهيلهم تلقائياً'
        : 'Collect and qualify potential customer data automatically'
    },
    {
      icon: UserCheck,
      title: isRTL ? 'دعم متعدد اللغات' : 'Multilingual Support',
      description: isRTL 
        ? 'دعم كامل للعربية والإنجليزية مع فهم السياق'
        : 'Full Arabic and English support with context understanding'
    },
    {
      icon: BarChart,
      title: isRTL ? 'تحليلات متقدمة' : 'Advanced Analytics',
      description: isRTL 
        ? 'تقارير مفصلة عن أداء المحادثات ورضا العملاء'
        : 'Detailed reports on conversation performance and customer satisfaction'
    },
    {
      icon: Phone,
      title: isRTL ? 'تكامل WhatsApp' : 'WhatsApp Integration',
      description: isRTL 
        ? 'ربط الشات بوت مع واتساب للأعمال بسهولة'
        : 'Easily connect chatbot with WhatsApp Business'
    },
    {
      icon: Cog,
      title: isRTL ? 'تخصيص كامل' : 'Full Customization',
      description: isRTL 
        ? 'تخصيص الشات بوت ليتناسب مع هوية علامتك التجارية'
        : 'Customize the chatbot to match your brand identity'
    }
  ];

  // Free trial features for all users
  const freeTrialFeatures = isRTL 
    ? [
        '1 صفحة فيسبوك',
        '1 حساب انستغرام',
        '50 تعليق تلقائي / شهر',
        '20 رد خاص',
        '5 منشورات مجدولة',
        'تقارير أساسية',
        'دعم فني كامل'
      ]
    : [
        '1 Facebook Page',
        '1 Instagram Account',
        '50 Auto Comments / month',
        '20 Private Replies',
        '5 Scheduled Posts',
        'Basic Reports',
        'Full Technical Support'
      ];

  const commentGrowthFeatures = [
    {
      icon: MessageCircle,
      title: isRTL ? 'قوالب التعليقات التلقائية' : 'Auto Comment Templates',
      description: isRTL 
        ? 'إنشاء وإدارة قوالب ردود جاهزة للتفاعل السريع'
        : 'Create and manage ready response templates for quick interaction'
    },
    {
      icon: Send,
      title: isRTL ? 'ردود عامة وخاصة' : 'Public & Private Replies',
      description: isRTL 
        ? 'رد تلقائي على التعليقات بشكل عام أو عبر الرسائل الخاصة'
        : 'Auto-reply to comments publicly or via private messages'
    },
    {
      icon: Target,
      title: isRTL ? 'فلترة بالكلمات المفتاحية' : 'Keyword Filtering',
      description: isRTL 
        ? 'تحديد كلمات مفتاحية لتفعيل الردود التلقائية'
        : 'Set keywords to trigger automatic responses'
    },
    {
      icon: BarChart3,
      title: isRTL ? 'إدارة الحملات' : 'Campaign Management',
      description: isRTL 
        ? 'إنشاء وإدارة حملات متعددة مع تقارير مفصلة'
        : 'Create and manage multiple campaigns with detailed reports'
    },
    {
      icon: Cog,
      title: isRTL ? 'تحكم لكل منشور' : 'Per-Post Control',
      description: isRTL 
        ? 'تفعيل/إيقاف الردود التلقائية لكل منشور'
        : 'Enable/disable auto-replies per post'
    },
    {
      icon: TrendingUp,
      title: isRTL ? 'تصدير التقارير CSV' : 'CSV Report Export',
      description: isRTL 
        ? 'تصدير تقارير مفصلة بصيغة CSV للتحليل'
        : 'Export detailed reports in CSV format for analysis'
    }
  ];

  const socialPostingFeatures = [
    {
      icon: Clock,
      title: isRTL ? 'جدولة المنشورات' : 'Post Scheduling',
      description: isRTL 
        ? 'جدولة المنشورات مع دعم المناطق الزمنية المختلفة'
        : 'Schedule posts with timezone support'
    },
    {
      icon: Workflow,
      title: isRTL ? 'إعادة النشر التلقائي' : 'Auto Reposting',
      description: isRTL 
        ? 'إعادة نشر المحتوى الناجح تلقائياً'
        : 'Automatically repost successful content'
    },
    {
      icon: Globe,
      title: isRTL ? 'نشر جماعي CSV' : 'Bulk CSV Scheduler',
      description: isRTL 
        ? 'جدولة منشورات متعددة عبر ملف CSV'
        : 'Schedule multiple posts via CSV file'
    },
    {
      icon: Zap,
      title: isRTL ? 'نشر تلقائي RSS' : 'RSS Auto-posting',
      description: isRTL 
        ? 'نشر تلقائي من مصادر RSS المفضلة'
        : 'Auto-post from favorite RSS sources'
    },
    {
      icon: Play,
      title: isRTL ? 'مشاركة فيديوهات YouTube' : 'YouTube Video Sharing',
      description: isRTL 
        ? 'مشاركة فيديوهات يوتيوب تلقائياً'
        : 'Automatically share YouTube videos'
    },
    {
      icon: Users,
      title: isRTL ? 'إدارة متعددة الحسابات' : 'Multi-Account Management',
      description: isRTL 
        ? 'إدارة جميع حساباتك من لوحة تحكم واحدة'
        : 'Manage all your accounts from one dashboard'
    }
  ];
  const solutions = [
    {
      icon: Bot,
      title: isRTL ? 'وكلاء الذكاء الاصطناعي' : 'AI Agents',
      titleEn: 'AI Agents',
      description: isRTL 
        ? 'وكلاء ذكاء اصطناعي مخصصين يعملون على مدار الساعة لخدمة عملائك وإدارة المهام المتكررة'
        : 'Custom AI agents that work 24/7 to serve your customers and manage repetitive tasks',
      features: isRTL 
        ? ['دعم العملاء الآلي', 'معالجة الطلبات', 'جدولة المواعيد', 'إدارة الاستفسارات']
        : ['Automated customer support', 'Order processing', 'Appointment scheduling', 'Inquiry management'],
      color: 'from-blue-500 to-cyan-500'
    },
    {
      icon: Workflow,
      title: isRTL ? 'أتمتة العمليات' : 'Process Automation',
      titleEn: 'Process Automation',
      description: isRTL 
        ? 'أتمتة سير العمل والعمليات الروتينية لزيادة الكفاءة وتقليل الأخطاء البشرية'
        : 'Automate workflows and routine processes to increase efficiency and reduce human errors',
      features: isRTL 
        ? ['أتمتة البريد الإلكتروني', 'تكامل الأنظمة', 'معالجة البيانات', 'التقارير الآلية']
        : ['Email automation', 'System integration', 'Data processing', 'Automated reporting'],
      color: 'from-purple-500 to-pink-500'
    },
    {
      icon: BarChart3,
      title: isRTL ? 'تحليل البيانات الذكي' : 'Smart Data Analytics',
      titleEn: 'Smart Data Analytics',
      description: isRTL 
        ? 'تحليل البيانات باستخدام الذكاء الاصطناعي للحصول على رؤى قابلة للتنفيذ واتخاذ قرارات أفضل'
        : 'AI-powered data analysis to get actionable insights and make better decisions',
      features: isRTL 
        ? ['لوحات معلومات تفاعلية', 'تنبؤات ذكية', 'تحليل السلوك', 'تقارير مخصصة']
        : ['Interactive dashboards', 'Smart predictions', 'Behavior analysis', 'Custom reports'],
      color: 'from-green-500 to-emerald-500'
    },
    {
      icon: MessageSquare,
      title: isRTL ? 'روبوتات المحادثة' : 'AI Chatbots',
      titleEn: 'AI Chatbots',
      description: isRTL 
        ? 'روبوتات محادثة ذكية متعددة اللغات لموقعك وتطبيقاتك مع فهم السياق والنية'
        : 'Smart multilingual chatbots for your website and apps with context and intent understanding',
      features: isRTL 
        ? ['دعم العربية والإنجليزية', 'تكامل WhatsApp', 'تدريب مخصص', 'تحليلات المحادثات']
        : ['Arabic & English support', 'WhatsApp integration', 'Custom training', 'Conversation analytics'],
      color: 'from-orange-500 to-red-500'
    },
    {
      icon: Cog,
      title: isRTL ? 'حلول مخصصة' : 'Custom Solutions',
      titleEn: 'Custom Solutions',
      description: isRTL 
        ? 'تطوير حلول ذكاء اصطناعي مخصصة تناسب احتياجات عملك المحددة'
        : 'Develop custom AI solutions tailored to your specific business needs',
      features: isRTL 
        ? ['تحليل المتطلبات', 'تصميم مخصص', 'تطوير وتنفيذ', 'دعم ما بعد الإطلاق']
        : ['Requirements analysis', 'Custom design', 'Development & deployment', 'Post-launch support'],
      color: 'from-indigo-500 to-violet-500'
    },
    {
      icon: TrendingUp,
      title: isRTL ? 'استشارات الذكاء الاصطناعي' : 'AI Consulting',
      titleEn: 'AI Consulting',
      description: isRTL 
        ? 'استشارات متخصصة لمساعدتك في تبني وتطبيق تقنيات الذكاء الاصطناعي في مؤسستك'
        : 'Specialized consulting to help you adopt and implement AI technologies in your organization',
      features: isRTL 
        ? ['تقييم الجاهزية', 'خارطة طريق التحول', 'تدريب الفريق', 'متابعة التنفيذ']
        : ['Readiness assessment', 'Transformation roadmap', 'Team training', 'Implementation follow-up'],
      color: 'from-yellow-500 to-amber-500'
    }
  ];

  const analyzerTools = [
    {
      icon: Globe,
      title: isRTL ? 'محلل ظهور الموقع في AI' : 'AI Visibility Analyzer',
      description: isRTL 
        ? 'تحليل شامل لموقعك في محركات البحث وأنظمة الذكاء الاصطناعي - SEO, AEO, GEO, E-E-A-T'
        : 'Comprehensive website analysis for search engines and AI systems',
      link: '/website-analyzer',
      badge: isRTL ? 'أداة مجانية' : 'Free Tool',
      color: 'from-emerald-500 to-teal-500',
      features: isRTL ? ['تحليل SEO', 'تحليل AEO', 'تحليل GEO', 'معايير E-E-A-T'] : ['SEO Analysis', 'AEO Analysis', 'GEO Analysis', 'E-E-A-T Standards']
    },
    {
      icon: BarChart3,
      title: isRTL ? 'محلل السوشيال ميديا الذكي' : 'Social Media Intelligence',
      description: isRTL 
        ? 'تحليل احترافي لأداء حسابات السوشيال ميديا - التفاعل، الجمهور، المحتوى، المنافسة'
        : 'Professional social media performance analysis - engagement, audience, content, competition',
      link: '/social-media-analyzer',
      badge: isRTL ? 'جديد 🔥' : 'New 🔥',
      color: 'from-pink-500 to-rose-500',
      features: isRTL ? ['تحليل التفاعل', 'تحليل الجمهور', 'تحليل المحتوى', 'تحليل المنافسين'] : ['Engagement Analysis', 'Audience Analysis', 'Content Analysis', 'Competitor Analysis']
    },
    {
      icon: Target,
      title: isRTL ? 'AI Media Buyer - مخطط الحملات' : 'AI Media Buyer',
      description: isRTL 
        ? 'تخطيط حملات إعلانية احترافية بالذكاء الاصطناعي - تحليل الجمهور، توزيع الميزانية، محاكاة الأداء'
        : 'AI-powered ad campaign planning - audience analysis, budget allocation, performance simulation',
      link: '/media-buyer',
      badge: isRTL ? 'جديد 🔥' : 'New 🔥',
      color: 'from-orange-500 to-yellow-500',
      features: isRTL ? ['تحليل الجمهور', 'توزيع الميزانية', 'محاكاة الأداء', 'استراتيجيات إبداعية'] : ['Audience Analysis', 'Budget Allocation', 'Performance Simulation', 'Creative Strategy']
    }
  ];

  const benefits = [
    {
      icon: Zap,
      title: isRTL ? 'زيادة الإنتاجية' : 'Increase Productivity',
      description: isRTL ? 'تقليل الوقت والجهد في المهام المتكررة بنسبة تصل إلى 80%' : 'Reduce time and effort on repetitive tasks by up to 80%'
    },
    {
      icon: Shield,
      title: isRTL ? 'تقليل الأخطاء' : 'Reduce Errors',
      description: isRTL ? 'دقة عالية في معالجة البيانات والعمليات الآلية' : 'High accuracy in data processing and automated operations'
    },
    {
      icon: Headphones,
      title: isRTL ? 'خدمة 24/7' : '24/7 Service',
      description: isRTL ? 'تواجد مستمر لخدمة عملائك في أي وقت' : 'Continuous presence to serve your customers anytime'
    },
    {
      icon: Globe,
      title: isRTL ? 'دعم متعدد اللغات' : 'Multilingual Support',
      description: isRTL ? 'حلول تدعم العربية والإنجليزية بشكل كامل' : 'Solutions fully supporting Arabic and English'
    }
  ];

  const stats = [
    { value: '50+', label: isRTL ? 'مشروع منجز' : 'Projects Completed' },
    { value: '95%', label: isRTL ? 'رضا العملاء' : 'Client Satisfaction' },
    { value: '80%', label: isRTL ? 'توفير الوقت' : 'Time Saved' },
    { value: '24/7', label: isRTL ? 'دعم فني' : 'Technical Support' }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-purple-500/10 to-blue-500/20" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent" />
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <Badge className="mb-6 px-4 py-2 bg-primary/10 text-primary border-primary/20" variant="outline">
              <Building2 className="h-4 w-4 mr-2" />
              {isRTL ? 'حلول للمؤسسات والشركات' : 'Enterprise & Business Solutions'}
            </Badge>
            
            <h1 className="text-4xl md:text-6xl font-bold mb-6 gradient-text">
              {isRTL ? 'حلول الذكاء الاصطناعي للأعمال' : 'AI Solutions for Business'}
            </h1>
            
            <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto">
              {isRTL 
                ? 'نساعد المؤسسات والشركات على تبني تقنيات الذكاء الاصطناعي لتحسين الكفاءة وزيادة الإنتاجية وتقديم تجربة أفضل للعملاء'
                : 'We help organizations adopt AI technologies to improve efficiency, increase productivity, and deliver better customer experiences'}
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/contact">
                <Button size="lg" className="ai-button-primary px-8">
                  {isRTL ? 'احجز استشارة مجانية' : 'Book Free Consultation'}
                  <ArrowRight className="h-5 w-5 ml-2 rtl:mr-2 rtl:ml-0" />
                </Button>
              </Link>
              <Link to="/services">
                <Button size="lg" variant="outline" className="px-8">
                  {isRTL ? 'تعرف على خدماتنا' : 'Explore Our Services'}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-muted/50 border-y">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-4xl font-bold gradient-text mb-2">{stat.value}</div>
                <div className="text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI Business Chatbot Section */}
      <section id="ai-chatbot" className="py-20 bg-gradient-to-br from-primary/10 via-purple-500/5 to-blue-500/10 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('/grid-pattern.svg')] opacity-5" />
        <div className="container mx-auto px-4 relative z-10">
          {/* Header */}
          <div className="text-center mb-16">
            <Badge className="mb-6 px-4 py-2 bg-gradient-to-r from-primary to-purple-600 text-white border-0">
              <Bot className="h-4 w-4 mr-2" />
              {isRTL ? 'خدمة جديدة' : 'New Service'}
              <Gift className="h-4 w-4 ml-2" />
            </Badge>
            
            <h2 className="text-3xl md:text-5xl font-bold mb-4 gradient-text">
              {isRTL ? 'AI Business Chatbot' : 'AI Business Chatbot'}
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-6">
              {isRTL 
                ? 'شات بوت ذكي مدعوم بالذكاء الاصطناعي لخدمة عملائك، جمع البيانات، ودعم المبيعات على مدار الساعة'
                : 'AI-powered smart chatbot to serve your customers, collect data, and support sales 24/7'}
            </p>
            
            <div className="flex items-center justify-center gap-4 flex-wrap mb-6">
              <Badge variant="outline" className="px-4 py-2 text-green-600 border-green-500 bg-green-50 dark:bg-green-950">
                <Clock className="h-4 w-4 mr-2" />
                {isRTL ? 'تجربة مجانية 60 يوم' : '60-Day Free Trial'}
              </Badge>
              <Badge variant="outline" className="px-4 py-2">
                <Sparkles className="h-4 w-4 mr-2" />
                {isRTL ? 'لا يحتاج برمجة' : 'No Coding Required'}
              </Badge>
            </div>
            
            {/* Dashboard Access Buttons */}
            <div className="flex flex-wrap justify-center gap-4">
              <Link to="/chatbot-dashboard">
                <Button size="lg" className="ai-button-primary px-8 gap-2">
                  <BarChart3 className="h-5 w-5" />
                  {isRTL ? 'لوحة تحكم الشات بوت' : 'Chatbot Dashboard'}
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
              <Link to="/automation-dashboard">
                <Button size="lg" variant="outline" className="px-8 gap-2 border-primary text-primary hover:bg-primary hover:text-white">
                  <Workflow className="h-5 w-5" />
                  {isRTL ? 'لوحة تحكم الأتمتة' : 'Automation Dashboard'}
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
            </div>
          </div>

          {/* Interactive Demo */}
          <div className="mb-16">
            <h3 className="text-2xl font-bold text-center mb-4">
              {isRTL ? 'جرّب الشات بوت الآن!' : 'Try the Chatbot Now!'}
            </h3>
            <p className="text-muted-foreground text-center mb-8 max-w-2xl mx-auto">
              {isRTL 
                ? 'تحدث مع المساعد الذكي مباشرة واختبر قوة الشات بوت بنفسك'
                : 'Chat with our smart assistant directly and experience the chatbot power yourself'}
            </p>
            <ChatbotDemo />
          </div>

          {/* Features Grid */}
          <div className="mb-16">
            <h3 className="text-2xl font-bold text-center mb-8">
              {isRTL ? 'مميزات الشات بوت' : 'Chatbot Features'}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {chatbotFeatures.map((feature, index) => (
                <Card key={index} className="p-6 hover:shadow-lg transition-all hover:border-primary/30 group">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <feature.icon className="h-6 w-6 text-white" />
                  </div>
                  <h4 className="font-semibold text-lg mb-2">{feature.title}</h4>
                  <p className="text-muted-foreground text-sm">{feature.description}</p>
                </Card>
              ))}
            </div>
          </div>

          {/* Comment Growth Tools Section */}
          <div className="mb-16">
            <div className="text-center mb-12">
              <Badge className="mb-4 px-4 py-2 bg-green-500/10 text-green-600 border-green-500/20">
                <MessageCircle className="h-4 w-4 mr-2" />
                {isRTL ? 'أدوات نمو التعليقات' : 'Comment Growth Tools'}
              </Badge>
              <h3 className="text-2xl md:text-3xl font-bold mb-4">
                {isRTL ? 'حوّل التفاعل إلى عملاء محتملين تلقائياً' : 'Turn Engagement into Leads Automatically'}
              </h3>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                {isRTL 
                  ? 'دع نظامنا يتكفل بالرد، التفاعل، وتصنيف العملاء... 24/7 بدون تدخل منك، وبدون مخالفة سياسات فيسبوك'
                  : 'Let our system handle replies, engagement, and lead classification... 24/7 without your intervention, and without violating Facebook policies'}
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {commentGrowthFeatures.map((feature, index) => (
                <Card key={index} className="p-6 hover:shadow-lg transition-all border-2 hover:border-green-500/30">
                  <div className="w-12 h-12 rounded-xl bg-green-500/10 flex items-center justify-center mb-4">
                    <feature.icon className="h-6 w-6 text-green-600" />
                  </div>
                  <h4 className="font-semibold text-lg mb-2">{feature.title}</h4>
                  <p className="text-muted-foreground text-sm">{feature.description}</p>
                </Card>
              ))}
            </div>
          </div>

          {/* Social Posting Section */}
          <div className="mb-16">
            <div className="text-center mb-12">
              <Badge className="mb-4 px-4 py-2 bg-blue-500/10 text-blue-600 border-blue-500/20">
                <Send className="h-4 w-4 mr-2" />
                {isRTL ? 'النشر الاجتماعي' : 'Social Posting'}
              </Badge>
              <h3 className="text-2xl md:text-3xl font-bold mb-4">
                {isRTL ? 'انشر مرة واحدة... ودع النظام يتكفل بالباقي' : 'Post Once... Let the System Handle the Rest'}
              </h3>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                {isRTL 
                  ? 'جدولة، إعادة نشر، حملات جماعية، وRSS - كل شيء من لوحة تحكم واحدة'
                  : 'Scheduling, reposting, bulk campaigns, and RSS - all from one dashboard'}
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {socialPostingFeatures.map((feature, index) => (
                <Card key={index} className="p-6 hover:shadow-lg transition-all border-2 hover:border-blue-500/30">
                  <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center mb-4">
                    <feature.icon className="h-6 w-6 text-blue-600" />
                  </div>
                  <h4 className="font-semibold text-lg mb-2">{feature.title}</h4>
                  <p className="text-muted-foreground text-sm">{feature.description}</p>
                </Card>
              ))}
            </div>
          </div>

          {/* Free Trial CTA */}
          <div className="text-center">
            <Card className="max-w-4xl mx-auto p-8 bg-gradient-to-r from-green-500/10 via-primary/10 to-blue-500/10 border-2 border-primary/20">
              <div className="flex items-center justify-center gap-2 mb-4">
                <Gift className="h-8 w-8 text-green-600" />
                <h3 className="text-2xl md:text-3xl font-bold gradient-text">
                  {isRTL ? 'مجاناً 100%' : '100% FREE'}
                </h3>
                <Sparkles className="h-8 w-8 text-primary" />
              </div>
              <p className="text-xl text-muted-foreground mb-6">
                {isRTL 
                  ? 'جميع الخدمات متاحة مجاناً للتجربة • لا تحتاج بطاقة ائتمان'
                  : 'All services available for free trial • No credit card required'}
              </p>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                {freeTrialFeatures.slice(0, 4).map((feature, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-sm bg-background/50 rounded-lg p-3">
                    <CheckCircle className="h-5 w-5 text-green-500 shrink-0" />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
              
              <Button 
                size="lg" 
                className="ai-button-primary px-12 text-lg"
                onClick={() => setShowTrialModal(true)}
              >
                <Rocket className="h-5 w-5 mr-2" />
                {isRTL ? 'ابدأ التجربة المجانية الآن' : 'Start Free Trial Now'}
                <ArrowRight className="h-5 w-5 ml-2" />
              </Button>
              
              <p className="text-sm text-muted-foreground mt-4">
                {isRTL 
                  ? '✓ إعداد سريع خلال دقائق • ✓ دعم فني كامل • ✓ متوافق مع سياسات Meta'
                  : '✓ Quick setup in minutes • ✓ Full technical support • ✓ Meta policy compliant'}
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Trial Modal */}
      <Dialog open={showTrialModal} onOpenChange={setShowTrialModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Bot className="h-6 w-6 text-primary" />
              {isRTL ? 'طلب التجربة المجانية' : 'Request Free Trial'}
            </DialogTitle>
            <DialogDescription>
              {isRTL 
                ? 'أدخل بياناتك وسنتواصل معك لتفعيل التجربة المجانية لمدة 60 يوم'
                : 'Enter your details and we will contact you to activate your 60-day free trial'}
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleTrialSubmit} className="space-y-4">
            <div>
              <Label>{isRTL ? 'اسم الشركة / المشروع' : 'Business Name'}</Label>
              <Input 
                value={trialForm.businessName}
                onChange={(e) => setTrialForm({...trialForm, businessName: e.target.value})}
                placeholder={isRTL ? 'مثال: شركة النجاح' : 'e.g., Success Company'}
                required
              />
            </div>
            
            <div>
              <Label>{isRTL ? 'نوع النشاط' : 'Business Type'}</Label>
              <Input 
                value={trialForm.businessType}
                onChange={(e) => setTrialForm({...trialForm, businessType: e.target.value})}
                placeholder={isRTL ? 'مثال: متجر إلكتروني، عيادة، مطعم' : 'e.g., E-commerce, Clinic, Restaurant'}
                required
              />
            </div>
            
            <div>
              <Label>{isRTL ? 'البريد الإلكتروني' : 'Email'}</Label>
              <Input 
                type="email"
                value={trialForm.email}
                onChange={(e) => setTrialForm({...trialForm, email: e.target.value})}
                placeholder="email@example.com"
                required
              />
            </div>
            
            <div>
              <Label>{isRTL ? 'رقم الهاتف / WhatsApp' : 'Phone / WhatsApp'}</Label>
              <Input 
                value={trialForm.phone}
                onChange={(e) => setTrialForm({...trialForm, phone: e.target.value})}
                placeholder="+966 XXX XXX XXXX"
                required
              />
            </div>
            
            <div>
              <Label>{isRTL ? 'وصف مختصر (اختياري)' : 'Brief Description (optional)'}</Label>
              <Textarea 
                value={trialForm.description}
                onChange={(e) => setTrialForm({...trialForm, description: e.target.value})}
                placeholder={isRTL ? 'أخبرنا المزيد عن احتياجاتك...' : 'Tell us more about your needs...'}
                rows={3}
              />
            </div>
            
            <Button type="submit" className="w-full ai-button-primary" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <span className="animate-spin mr-2">⏳</span>
                  {isRTL ? 'جاري الإرسال...' : 'Submitting...'}
                </>
              ) : (
                <>
                  <Send className="h-4 w-4 mr-2" />
                  {isRTL ? 'إرسال الطلب' : 'Submit Request'}
                </>
              )}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Solutions Grid */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              {isRTL ? 'حلولنا المتكاملة' : 'Our Comprehensive Solutions'}
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              {isRTL 
                ? 'مجموعة متكاملة من حلول الذكاء الاصطناعي المصممة خصيصاً لاحتياجات الأعمال'
                : 'A comprehensive suite of AI solutions designed specifically for business needs'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {solutions.map((solution, index) => (
              <Card 
                key={index} 
                className="group hover:shadow-xl transition-all duration-300 overflow-hidden border-2 hover:border-primary/30"
              >
                <div className={`h-2 bg-gradient-to-r ${solution.color}`} />
                <CardHeader>
                  <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${solution.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <solution.icon className="h-7 w-7 text-white" />
                  </div>
                  <CardTitle className="text-xl group-hover:text-primary transition-colors">
                    {solution.title}
                  </CardTitle>
                  <CardDescription className="text-base">
                    {solution.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {solution.features.map((feature, idx) => (
                      <li key={idx} className="flex items-center gap-2 text-sm text-muted-foreground">
                        <CheckCircle className="h-4 w-4 text-green-500 shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Analyzer Tools CTAs */}
          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
            {analyzerTools.map((tool, index) => (
              <Card key={index} className="border-2 border-primary/20 overflow-hidden hover:border-primary/40 transition-colors">
                <div className={`h-2 bg-gradient-to-r ${tool.color}`} />
                <CardContent className="p-6">
                  <div className="flex items-start gap-4 mb-4">
                    <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${tool.color} flex items-center justify-center shrink-0`}>
                      <tool.icon className="h-7 w-7 text-white" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-lg font-bold">{tool.title}</h3>
                        <Badge className="bg-primary/10 text-primary text-xs">{tool.badge}</Badge>
                      </div>
                      <p className="text-muted-foreground text-sm">{tool.description}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {tool.features.map((f, i) => (
                      <Badge key={i} variant="outline" className="text-xs">{f}</Badge>
                    ))}
                  </div>
                  <Link to={tool.link}>
                    <Button className="w-full ai-button-primary">
                      {isRTL ? 'جرّب الأداة مجاناً' : 'Try It Free'}
                      <ArrowRight className="h-4 w-4 mr-2" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 bg-gradient-to-br from-primary/5 to-purple-500/5">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              {isRTL ? 'لماذا AI HUB؟' : 'Why AI HUB?'}
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              {isRTL 
                ? 'نقدم حلولاً متكاملة تجمع بين الخبرة التقنية وفهم السوق العربي'
                : 'We provide comprehensive solutions combining technical expertise and understanding of the Arab market'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {benefits.map((benefit, index) => (
              <Card key={index} className="text-center p-6 hover:shadow-lg transition-shadow">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <benefit.icon className="h-8 w-8 text-primary" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{benefit.title}</h3>
                <p className="text-muted-foreground text-sm">{benefit.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              {isRTL ? 'آراء عملائنا' : 'Client Testimonials'}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              {
                quote: isRTL 
                  ? 'حلول AI HUB ساعدتنا على أتمتة 70% من عمليات خدمة العملاء وتقليل وقت الاستجابة بشكل كبير'
                  : 'AI HUB solutions helped us automate 70% of customer service operations and significantly reduce response time',
                author: isRTL ? 'أحمد محمد' : 'Ahmed Mohammed',
                role: isRTL ? 'مدير العمليات - شركة تقنية' : 'Operations Manager - Tech Company'
              },
              {
                quote: isRTL 
                  ? 'الفريق المتميز والدعم المستمر جعل عملية التحول الرقمي سلسة وفعالة'
                  : 'The excellent team and continuous support made the digital transformation process smooth and effective',
                author: isRTL ? 'سارة أحمد' : 'Sara Ahmed',
                role: isRTL ? 'الرئيس التنفيذي - متجر إلكتروني' : 'CEO - E-commerce Store'
              },
              {
                quote: isRTL 
                  ? 'تحليلات البيانات الذكية ساعدتنا على اتخاذ قرارات أفضل وزيادة المبيعات'
                  : 'Smart data analytics helped us make better decisions and increase sales',
                author: isRTL ? 'خالد العمري' : 'Khalid Al-Amri',
                role: isRTL ? 'مدير التسويق - شركة تجزئة' : 'Marketing Manager - Retail Company'
              }
            ].map((testimonial, index) => (
              <Card key={index} className="p-6">
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 text-yellow-500 fill-yellow-500" />
                  ))}
                </div>
                <p className="text-muted-foreground mb-4 italic">"{testimonial.quote}"</p>
                <div>
                  <div className="font-semibold">{testimonial.author}</div>
                  <div className="text-sm text-muted-foreground">{testimonial.role}</div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-primary to-purple-600 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            {isRTL ? 'جاهز لتحويل أعمالك؟' : 'Ready to Transform Your Business?'}
          </h2>
          <p className="text-lg opacity-90 mb-8 max-w-2xl mx-auto">
            {isRTL 
              ? 'احجز استشارة مجانية مع خبرائنا لمناقشة كيف يمكن للذكاء الاصطناعي مساعدة مؤسستك'
              : 'Book a free consultation with our experts to discuss how AI can help your organization'}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/contact">
              <Button size="lg" variant="secondary" className="px-8">
                {isRTL ? 'احجز استشارة مجانية' : 'Book Free Consultation'}
                <ArrowRight className="h-5 w-5 ml-2 rtl:mr-2 rtl:ml-0" />
              </Button>
            </Link>
            <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10 px-8">
              <MessageSquare className="h-5 w-5 mr-2" />
              {isRTL ? 'تواصل عبر WhatsApp' : 'Contact via WhatsApp'}
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default BusinessSolutions;