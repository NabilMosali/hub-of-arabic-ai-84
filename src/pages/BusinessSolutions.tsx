import React, { useState } from 'react';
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

  const handleTrialSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: isRTL ? 'تم إرسال طلبك بنجاح!' : 'Request submitted successfully!',
      description: isRTL 
        ? 'سنتواصل معك خلال 24 ساعة لتفعيل التجربة المجانية'
        : 'We will contact you within 24 hours to activate your free trial'
    });
    setShowTrialModal(false);
    setTrialForm({ businessName: '', businessType: '', email: '', phone: '', description: '' });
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

  const pricingPlans = [
    {
      name: isRTL ? 'المبتدئ' : 'Starter',
      price: '$15',
      period: isRTL ? '/ شهرياً' : '/ month',
      description: isRTL ? 'مثالي للمشاريع الصغيرة' : 'Perfect for small businesses',
      features: isRTL 
        ? ['500 محادثة شهرياً', 'ردود أساسية', 'دعم البريد الإلكتروني', 'تقارير أساسية']
        : ['500 conversations/month', 'Basic responses', 'Email support', 'Basic reports'],
      color: 'from-blue-500 to-cyan-500',
      popular: false
    },
    {
      name: isRTL ? 'الأعمال' : 'Business',
      price: '$35',
      period: isRTL ? '/ شهرياً' : '/ month',
      description: isRTL ? 'للشركات المتوسطة' : 'For medium businesses',
      features: isRTL 
        ? ['2000 محادثة شهرياً', 'جمع العملاء المحتملين', 'تكامل WhatsApp', 'دعم فني مباشر', 'تحليلات متقدمة']
        : ['2000 conversations/month', 'Lead generation', 'WhatsApp integration', 'Direct support', 'Advanced analytics'],
      color: 'from-purple-500 to-pink-500',
      popular: true
    },
    {
      name: isRTL ? 'المؤسسات' : 'Pro',
      price: '$60',
      period: isRTL ? '/ شهرياً' : '/ month',
      description: isRTL ? 'للمؤسسات الكبيرة' : 'For large enterprises',
      features: isRTL 
        ? ['محادثات غير محدودة', 'تخصيص كامل', 'تكامل API', 'مدير حساب مخصص', 'تقارير مخصصة', 'تدريب الفريق']
        : ['Unlimited conversations', 'Full customization', 'API integration', 'Dedicated account manager', 'Custom reports', 'Team training'],
      color: 'from-orange-500 to-red-500',
      popular: false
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
            
            <div className="flex items-center justify-center gap-4 flex-wrap">
              <Badge variant="outline" className="px-4 py-2 text-green-600 border-green-500 bg-green-50 dark:bg-green-950">
                <Clock className="h-4 w-4 mr-2" />
                {isRTL ? 'تجربة مجانية 60 يوم' : '60-Day Free Trial'}
              </Badge>
              <Badge variant="outline" className="px-4 py-2">
                <Sparkles className="h-4 w-4 mr-2" />
                {isRTL ? 'لا يحتاج برمجة' : 'No Coding Required'}
              </Badge>
            </div>
          </div>

          {/* Demo Preview */}
          <div className="max-w-4xl mx-auto mb-16">
            <Card className="overflow-hidden border-2 border-primary/20 shadow-2xl">
              <div className="bg-gradient-to-r from-primary to-purple-600 p-4 text-white">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                    <Bot className="h-6 w-6" />
                  </div>
                  <div>
                    <h4 className="font-semibold">{isRTL ? 'مساعد AI HUB الذكي' : 'AI HUB Smart Assistant'}</h4>
                    <p className="text-sm opacity-80">{isRTL ? 'متصل الآن' : 'Online now'}</p>
                  </div>
                </div>
              </div>
              <CardContent className="p-6 bg-muted/30">
                <div className="space-y-4">
                  {/* Bot Message */}
                  <div className="flex gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0">
                      <Bot className="h-4 w-4 text-white" />
                    </div>
                    <div className="bg-background rounded-2xl rounded-tl-none p-4 max-w-[80%] shadow-sm">
                      <p className="text-sm">
                        {isRTL 
                          ? 'مرحباً بك في AI HUB! 👋 كيف يمكنني مساعدتك اليوم؟ يمكنني الإجابة عن أسئلتك، مساعدتك في اختيار الخدمة المناسبة، أو حجز موعد استشارة.'
                          : 'Welcome to AI HUB! 👋 How can I help you today? I can answer your questions, help you choose the right service, or book a consultation.'}
                      </p>
                    </div>
                  </div>
                  
                  {/* User Message */}
                  <div className="flex gap-3 justify-end">
                    <div className="bg-primary text-primary-foreground rounded-2xl rounded-tr-none p-4 max-w-[80%]">
                      <p className="text-sm">
                        {isRTL ? 'أريد معرفة المزيد عن خدمات الشات بوت' : 'I want to know more about chatbot services'}
                      </p>
                    </div>
                  </div>
                  
                  {/* Bot Response */}
                  <div className="flex gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0">
                      <Bot className="h-4 w-4 text-white" />
                    </div>
                    <div className="bg-background rounded-2xl rounded-tl-none p-4 max-w-[80%] shadow-sm">
                      <p className="text-sm mb-3">
                        {isRTL 
                          ? 'ممتاز! 🎯 نقدم شات بوت ذكي مخصص لعملك يمكنه:'
                          : 'Excellent! 🎯 We offer a smart chatbot customized for your business that can:'}
                      </p>
                      <ul className="text-sm space-y-1 text-muted-foreground">
                        <li>• {isRTL ? 'الرد على العملاء 24/7' : 'Respond to customers 24/7'}</li>
                        <li>• {isRTL ? 'جمع بيانات العملاء المحتملين' : 'Collect potential customer data'}</li>
                        <li>• {isRTL ? 'حجز المواعيد تلقائياً' : 'Book appointments automatically'}</li>
                        <li>• {isRTL ? 'الإجابة عن الأسئلة الشائعة' : 'Answer frequently asked questions'}</li>
                      </ul>
                    </div>
                  </div>
                </div>
                
                {/* Input Area */}
                <div className="mt-6 flex gap-2">
                  <Input 
                    placeholder={isRTL ? 'اكتب رسالتك...' : 'Type your message...'} 
                    className="flex-1"
                    disabled
                  />
                  <Button size="icon" className="bg-primary">
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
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

          {/* Pricing Plans */}
          <div className="mb-16">
            <h3 className="text-2xl font-bold text-center mb-4">
              {isRTL ? 'باقات الأسعار' : 'Pricing Plans'}
            </h3>
            <p className="text-muted-foreground text-center mb-8 max-w-2xl mx-auto">
              {isRTL 
                ? 'اختر الباقة المناسبة لحجم عملك واحتياجاتك'
                : 'Choose the plan that fits your business size and needs'}
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
              {pricingPlans.map((plan, index) => (
                <Card 
                  key={index} 
                  className={`relative overflow-hidden transition-all hover:shadow-xl ${
                    plan.popular ? 'border-2 border-primary scale-105 shadow-lg' : 'hover:border-primary/30'
                  }`}
                >
                  {plan.popular && (
                    <div className="absolute top-0 right-0 bg-primary text-primary-foreground px-4 py-1 text-sm font-medium rounded-bl-lg">
                      {isRTL ? 'الأكثر طلباً' : 'Most Popular'}
                    </div>
                  )}
                  <div className={`h-2 bg-gradient-to-r ${plan.color}`} />
                  <CardHeader className="text-center pb-2">
                    <CardTitle className="text-xl">{plan.name}</CardTitle>
                    <CardDescription>{plan.description}</CardDescription>
                    <div className="mt-4">
                      <span className="text-4xl font-bold gradient-text">{plan.price}</span>
                      <span className="text-muted-foreground">{plan.period}</span>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-3 mb-6">
                      {plan.features.map((feature, idx) => (
                        <li key={idx} className="flex items-center gap-2 text-sm">
                          <CheckCircle className="h-4 w-4 text-green-500 shrink-0" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                    <Button 
                      className={`w-full ${plan.popular ? 'ai-button-primary' : ''}`}
                      variant={plan.popular ? 'default' : 'outline'}
                      onClick={() => setShowTrialModal(true)}
                    >
                      {isRTL ? 'ابدأ التجربة المجانية' : 'Start Free Trial'}
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* CTA */}
          <div className="text-center">
            <Card className="max-w-3xl mx-auto p-8 bg-gradient-to-r from-primary/10 to-purple-500/10 border-primary/20">
              <div className="flex items-center justify-center gap-2 mb-4">
                <Rocket className="h-8 w-8 text-primary" />
                <h3 className="text-2xl font-bold">
                  {isRTL ? 'جرب الآن مجاناً لمدة 60 يوم!' : 'Try Now Free for 60 Days!'}
                </h3>
              </div>
              <p className="text-muted-foreground mb-6">
                {isRTL 
                  ? 'لا تحتاج بطاقة ائتمان • إعداد سريع خلال دقائق • دعم فني كامل'
                  : 'No credit card required • Quick setup in minutes • Full technical support'}
              </p>
              <Button 
                size="lg" 
                className="ai-button-primary px-8"
                onClick={() => setShowTrialModal(true)}
              >
                <Gift className="h-5 w-5 mr-2" />
                {isRTL ? 'ابدأ التجربة المجانية' : 'Start Free Trial'}
                <ArrowRight className="h-5 w-5 ml-2" />
              </Button>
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
            
            <Button type="submit" className="w-full ai-button-primary">
              <Send className="h-4 w-4 mr-2" />
              {isRTL ? 'إرسال الطلب' : 'Submit Request'}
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