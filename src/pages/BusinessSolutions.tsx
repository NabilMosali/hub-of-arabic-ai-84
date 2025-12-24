import React from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';
import { 
  ArrowRight, Building2, Zap, Shield, Headphones, 
  BarChart3, Bot, Workflow, Users, CheckCircle, 
  MessageSquare, Cog, TrendingUp, Globe, Star
} from 'lucide-react';

const BusinessSolutions = () => {
  const { isRTL } = useLanguage();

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