import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowRight, Zap, Brain, Cog, Clock, Target, TrendingUp, Search, ExternalLink, Users, Star } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import { Loader2 } from 'lucide-react';
import N8NLessonsSection from '@/components/automation/N8NLessonsSection';

interface AutomationTemplate {
  id: string;
  name: string;
  name_ar: string;
  description: string;
  description_ar: string;
  category: string;
  image: string;
  n8n_url: string;
  author: string;
  nodes_count: number;
  popularity: number;
  tags: string[];
}

const Automation = () => {
  const { isRTL } = useLanguage();
  const [templates, setTemplates] = useState<AutomationTemplate[]>([]);
  const [filteredTemplates, setFilteredTemplates] = useState<AutomationTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const benefits = [
    {
      icon: <Clock className="w-6 h-6" />,
      title: isRTL ? "توفير الوقت" : "Save Time",
      description: isRTL ? "تقليل الوقت المستغرق في المهام الروتينية بنسبة تصل إلى 80%" : "Reduce time spent on routine tasks by up to 80%"
    },
    {
      icon: <Target className="w-6 h-6" />,
      title: isRTL ? "دقة عالية" : "High Accuracy", 
      description: isRTL ? "تقليل الأخطاء البشرية وضمان الدقة في تنفيذ العمليات" : "Reduce human errors and ensure accuracy"
    },
    {
      icon: <TrendingUp className="w-6 h-6" />,
      title: isRTL ? "زيادة الإنتاجية" : "Boost Productivity",
      description: isRTL ? "تحقيق 80% من النتائج باستخدام 20% فقط من الجهود" : "Achieve 80% results with 20% effort"
    }
  ];

  const categories = [
    { value: '', label: isRTL ? 'الكل' : 'All' },
    { value: 'AI', label: isRTL ? 'الذكاء الاصطناعي' : 'AI' },
    { value: 'Sales', label: isRTL ? 'المبيعات' : 'Sales' },
    { value: 'Marketing', label: isRTL ? 'التسويق' : 'Marketing' },
    { value: 'IT Ops', label: isRTL ? 'عمليات تقنية المعلومات' : 'IT Ops' },
    { value: 'Support', label: isRTL ? 'الدعم الفني' : 'Support' }
  ];

  useEffect(() => {
    fetchTemplates();
  }, []);

  useEffect(() => {
    filterTemplates();
  }, [templates, selectedCategory, searchQuery]);

  const fetchTemplates = async () => {
    try {
      const { data, error } = await supabase
        .from('automation_templates')
        .select('*')
        .eq('published', true)
        .order('popularity', { ascending: false });

      if (error) throw error;
      setTemplates(data || []);
    } catch (error) {
      console.error('Error fetching templates:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterTemplates = () => {
    let filtered = templates;

    // Filter by category
    if (selectedCategory) {
      filtered = filtered.filter(t => t.category === selectedCategory);
    }

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(t => 
        t.name.toLowerCase().includes(query) ||
        t.name_ar.includes(query) ||
        t.description.toLowerCase().includes(query) ||
        t.description_ar.includes(query) ||
        t.tags.some(tag => tag.toLowerCase().includes(query))
      );
    }

    setFilteredTemplates(filtered);
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-secondary/5" />
        <div className="relative container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <Badge className="mb-6 text-sm px-4 py-2">
              <Zap className="w-4 h-4 ml-2" />
              {isRTL ? 'أتمتة ذكية' : 'Smart Automation'}
            </Badge>
            <h1 className="text-4xl md:text-6xl font-bold mb-6 gradient-text leading-tight">
              {isRTL ? 'قوالب الأتمتة الذكية من n8n' : 'n8n Smart Automation Templates'}
            </h1>
            <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
              {isRTL 
                ? 'اكتشف أكثر من 50 قالب جاهز للاستخدام من n8n لأتمتة أعملك وزيادة إنتاجيتك' 
                : 'Discover 50+ ready-to-use n8n templates to automate your work and boost productivity'}
            </p>
            
            {/* Quick Navigation Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-4 mb-6">
              <Button 
                className="ai-button-primary shadow-elegant"
                onClick={() => document.getElementById('about-section')?.scrollIntoView({ behavior: 'smooth' })}
              >
                <Brain className={`w-5 h-5 ${isRTL ? 'ml-2' : 'mr-2'}`} />
                {isRTL ? 'ما هو AI Automation؟' : 'What is AI Automation?'}
              </Button>
              <Button 
                variant="outline"
                className="ai-button-outline hover:scale-105 transition-all"
                onClick={() => document.getElementById('templates-section')?.scrollIntoView({ behavior: 'smooth' })}
              >
                <Cog className={`w-5 h-5 ${isRTL ? 'ml-2' : 'mr-2'}`} />
                {isRTL ? 'قوالب الأتمتة' : 'Automation Templates'}
              </Button>
            </div>

            <div className="flex items-center justify-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-primary" />
                <span>{templates.length} {isRTL ? 'قالب متاح' : 'templates'}</span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                <span>{isRTL ? 'مجتمع عالمي' : 'Global community'}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* What is AI Automation Section */}
      <section id="about-section" className="py-16 bg-muted/30 scroll-mt-20">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                {isRTL ? 'ما هو AI Automation؟' : 'What is AI Automation?'}
              </h2>
              <div className="w-20 h-1 bg-gradient-ai mx-auto rounded-full" />
            </div>
            
            <Card className="ai-card p-8 mb-8">
              <div className="grid md:grid-cols-2 gap-8 items-center">
                <div>
                  <div className="w-16 h-16 bg-gradient-ai rounded-2xl flex items-center justify-center mb-6">
                    <Brain className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold mb-4">
                    {isRTL ? 'تحول جذري في عالم الأعمال' : 'Revolutionary Business Transformation'}
                  </h3>
                  <p className="text-muted-foreground leading-relaxed mb-4">
                    {isRTL 
                      ? 'في السنوات الأخيرة، شهدنا تحولاً جذرياً في طريقة تنفيذ الأعمال والعمليات داخل المؤسسات، بفضل تطور تقنيات الذكاء الاصطناعي والأتمتة.'
                      : 'Recent years have witnessed a revolutionary transformation in how businesses execute operations, thanks to AI and automation technologies.'}
                  </p>
                  <p className="text-muted-foreground leading-relaxed">
                    {isRTL
                      ? 'أصبح مفهوم "AI Automation" أحد المحركات الأساسية لعصر الإنتاجية الجديدة، حيث يتم دمج خوارزميات الذكاء الاصطناعي مع آليات الأتمتة الذكية.'
                      : 'AI Automation has become a fundamental driver of the new productivity era, merging AI algorithms with smart automation mechanisms.'}
                  </p>
                </div>
                <div>
                  <div className="w-16 h-16 bg-gradient-secondary rounded-2xl flex items-center justify-center mb-6">
                    <Cog className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold mb-4">
                    {isRTL ? 'المزج بين الذكاء والأتمتة' : 'Combining Intelligence & Automation'}
                  </h3>
                  <p className="text-muted-foreground leading-relaxed mb-4">
                    {isRTL
                      ? 'يقوم AI Automation بالمزج بين الذكاء الاصطناعي والأتمتة لتحقيق عمليات ذكية ذاتية التكيف.'
                      : 'AI Automation combines artificial intelligence with automation to achieve intelligent, self-adapting processes.'}
                  </p>
                  <p className="text-muted-foreground leading-relaxed">
                    {isRTL
                      ? 'لا يقتصر الأمر على تنفيذ تعليمات برمجية محددة مسبقاً، بل يتضمن قدرة النظام على التعلم والتحسين المستمر بناءً على البيانات والمعطيات الجديدة.'
                      : "It's not just about executing pre-defined instructions, but includes the system's ability to learn and continuously improve based on new data."}
                  </p>
                </div>
              </div>
            </Card>

            {/* الفرق بين الأتمتة التقليدية والذكية */}
            <div className="grid md:grid-cols-2 gap-6 mb-8">
              <Card className="p-6 bg-muted/50">
                <h3 className="text-xl font-bold mb-4 text-center">
                  {isRTL ? 'الأتمتة التقليدية' : 'Traditional Automation'}
                </h3>
                <ul className="space-y-3">
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-muted-foreground mt-2" />
                    <span className="text-muted-foreground">
                      {isRTL ? 'تتبع منطقاً صلباً ومحدداً مسبقاً' : 'Follows rigid predefined logic'}
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-muted-foreground mt-2" />
                    <span className="text-muted-foreground">
                      {isRTL ? 'لا تتكيف مع التغييرات' : 'Does not adapt to changes'}
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-muted-foreground mt-2" />
                    <span className="text-muted-foreground">
                      {isRTL ? 'تحتاج برمجة مسبقة لكل سيناريو' : 'Requires pre-programming for each scenario'}
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-muted-foreground mt-2" />
                    <span className="text-muted-foreground">
                      {isRTL ? 'محدودة المرونة' : 'Limited flexibility'}
                    </span>
                  </li>
                </ul>
              </Card>

              <Card className="p-6 bg-gradient-to-br from-primary/10 to-secondary/5">
                <h3 className="text-xl font-bold mb-4 text-center">
                  {isRTL ? 'الأتمتة الذكية (AI)' : 'Smart Automation (AI)'}
                </h3>
                <ul className="space-y-3">
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2" />
                    <span className="font-medium">
                      {isRTL ? 'تعتمد على المرونة والتعلم' : 'Based on flexibility and learning'}
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2" />
                    <span className="font-medium">
                      {isRTL ? 'تتكيف مع السيناريوهات المختلفة' : 'Adapts to different scenarios'}
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2" />
                    <span className="font-medium">
                      {isRTL ? 'تتعلم من البيانات الجديدة' : 'Learns from new data'}
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2" />
                    <span className="font-medium">
                      {isRTL ? 'تحسن أداءها بمرور الوقت' : 'Improves performance over time'}
                    </span>
                  </li>
                </ul>
              </Card>
            </div>
          </div>
        </div>
      </section>

      <N8NLessonsSection />

      {/* Benefits Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                {isRTL ? 'فوائد الأتمتة الذكية' : 'Benefits of Smart Automation'}
              </h2>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                {isRTL 
                  ? 'اكسر الروتين اليومي وتخلص من إضاعة الوقت في تكرار نفس المهام'
                  : 'Break the daily routine and stop wasting time on repetitive tasks'}
              </p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8">
              {benefits.map((benefit, index) => (
                <Card key={index} className="ai-card p-8 text-center hover-lift">
                  <div className="w-16 h-16 bg-gradient-ai rounded-2xl flex items-center justify-center mx-auto mb-6">
                    {benefit.icon}
                  </div>
                  <h3 className="text-xl font-semibold mb-4">{benefit.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{benefit.description}</p>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Automation Tools Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                {isRTL ? 'أدوات الأتمتة الذكية' : 'Smart Automation Tools'}
              </h2>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                {isRTL 
                  ? 'أفضل الأدوات التي تُمكّن المنظمات من بناء أنظمة ذكية وسلسة'
                  : 'Best tools that enable organizations to build intelligent and seamless systems'}
              </p>
            </div>

            <div className="grid lg:grid-cols-3 md:grid-cols-2 gap-6">
              {[
                {
                  name: 'Zapier',
                  name_ar: 'Zapier',
                  description: 'أداة أتمتة شهيرة لربط أكثر من 7000 تطبيق مختلف بدون الحاجة لكتابة أكواد',
                  description_en: 'Popular automation tool connecting 7000+ apps without coding',
                  category: 'أتمتة الأعمال',
                  category_en: 'Business Automation',
                  url: 'https://zapier.com',
                  features: [
                    'أكثر من 7000 تكامل',
                    'بدون برمجة',
                    'قوالب جاهزة',
                    'دعم فني ممتاز',
                    'أتمتة متعددة الخطوات'
                  ],
                  features_en: [
                    '7000+ integrations',
                    'No-code platform',
                    'Ready templates',
                    'Excellent support',
                    'Multi-step automation'
                  ]
                },
                {
                  name: 'Make (Integromat)',
                  name_ar: 'Make (Integromat)',
                  description: 'منصة قوية لأتمتة سير العمل وربط التطبيقات بواجهة مرئية متقدمة',
                  description_en: 'Powerful platform for workflow automation with advanced visual interface',
                  category: 'ربط التطبيقات',
                  category_en: 'App Integration',
                  url: 'https://www.make.com',
                  features: [
                    'واجهة مرئية سهلة',
                    'أكثر من 1500 تطبيق',
                    'معالجة بيانات متقدمة',
                    'تشغيل متوازي',
                    'تحليلات مفصلة'
                  ],
                  features_en: [
                    'Easy visual interface',
                    '1500+ apps',
                    'Advanced data processing',
                    'Parallel execution',
                    'Detailed analytics'
                  ]
                },
                {
                  name: 'n8n',
                  name_ar: 'n8n',
                  description: 'منصة أتمتة مرئية مفتوحة المصدر تتيح إنشاء سير العمل باستخدام واجهة سحب وإفلات',
                  description_en: 'Open-source visual automation platform with drag-and-drop interface',
                  category: 'أتمتة العمليات',
                  category_en: 'Process Automation',
                  url: 'https://n8n.io',
                  features: [
                    'مفتوح المصدر',
                    'مئات التكاملات',
                    'كود JavaScript مخصص',
                    'دعم الذكاء الاصطناعي',
                    'استضافة ذاتية أو سحابية'
                  ],
                  features_en: [
                    'Open source',
                    'Hundreds of integrations',
                    'Custom JavaScript',
                    'AI support',
                    'Self-hosted or cloud'
                  ]
                },
                {
                  name: 'IFTTT',
                  name_ar: 'IFTTT',
                  description: 'خدمة أتمتة بسيطة تربط بين التطبيقات والأجهزة المختلفة بقواعد If-This-Then-That',
                  description_en: 'Simple automation service connecting apps and devices with If-This-Then-That rules',
                  category: 'أتمتة بسيطة',
                  category_en: 'Simple Automation',
                  url: 'https://ifttt.com',
                  features: [
                    'سهل للمبتدئين',
                    'الأجهزة الذكية',
                    'قوالب جاهزة (Applets)',
                    'أتمتة منزلية ذكية',
                    'تطبيق موبايل'
                  ],
                  features_en: [
                    'Beginner friendly',
                    'Smart devices',
                    'Ready Applets',
                    'Smart home automation',
                    'Mobile app'
                  ]
                },
                {
                  name: 'Power Automate',
                  name_ar: 'Power Automate',
                  description: 'حل أتمتة من Microsoft لربط التطبيقات والخدمات وأتمتة سير العمل',
                  description_en: 'Microsoft automation solution for connecting apps and automating workflows',
                  category: 'أتمتة المؤسسات',
                  category_en: 'Enterprise Automation',
                  url: 'https://powerautomate.microsoft.com',
                  features: [
                    'تكامل Microsoft 365',
                    'أتمتة روبوتية (RPA)',
                    'قوالب جاهزة',
                    'موافقات وعمليات',
                    'أمان المؤسسات'
                  ],
                  features_en: [
                    'Microsoft 365 integration',
                    'Robotic automation (RPA)',
                    'Ready templates',
                    'Approvals & processes',
                    'Enterprise security'
                  ]
                },
                {
                  name: 'ActivePieces',
                  name_ar: 'ActivePieces',
                  description: 'منصة أتمتة مفتوحة المصدر بديلة لـ Zapier مع واجهة حديثة وسهلة',
                  description_en: 'Open-source automation platform alternative to Zapier with modern interface',
                  category: 'أتمتة مفتوحة المصدر',
                  category_en: 'Open Source Automation',
                  url: 'https://www.activepieces.com',
                  features: [
                    'مفتوح المصدر',
                    'واجهة حديثة',
                    'استضافة ذاتية/سحابية',
                    'تكاملات متنوعة',
                    'إعداد سهل'
                  ],
                  features_en: [
                    'Open source',
                    'Modern interface',
                    'Self/cloud hosted',
                    'Various integrations',
                    'Easy setup'
                  ]
                }
              ].map((tool, index) => (
                <Card key={index} className="ai-card p-6 hover-lift">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-xl font-bold mb-2">{isRTL ? tool.name_ar : tool.name}</h3>
                      <Badge variant="secondary" className="text-xs">
                        {isRTL ? tool.category : tool.category_en}
                      </Badge>
                    </div>
                    <Zap className="w-8 h-8 text-primary" />
                  </div>
                  
                  <p className="text-muted-foreground text-sm mb-4 leading-relaxed">
                    {isRTL ? tool.description : tool.description_en}
                  </p>

                  <div className="space-y-2 mb-4">
                    <p className="text-sm font-semibold">
                      {isRTL ? 'المميزات الرئيسية:' : 'Key Features:'}
                    </p>
                    <ul className="space-y-1">
                      {(isRTL ? tool.features : tool.features_en).slice(0, 3).map((feature, idx) => (
                        <li key={idx} className="flex items-center gap-2 text-sm text-muted-foreground">
                          <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Button 
                    variant="outline" 
                    className="w-full group"
                    asChild
                  >
                    <a href={tool.url} target="_blank" rel="noopener noreferrer">
                      {isRTL ? 'زيارة الموقع' : 'Visit Website'}
                      <ExternalLink className={`w-4 h-4 ${isRTL ? 'mr-2' : 'ml-2'} group-hover:translate-x-1 transition-transform`} />
                    </a>
                  </Button>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Templates Section */}
      <section id="templates-section" className="py-16 bg-muted/30 scroll-mt-20">
        <div className="container mx-auto px-4">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                {isRTL ? 'قوالب الأتمتة من n8n' : 'n8n Automation Templates'}
              </h2>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
                {isRTL 
                  ? 'استكشف مجموعة واسعة من قوالب الأتمتة الجاهزة للاستخدام'
                  : 'Explore a wide range of ready-to-use automation templates'}
              </p>

              {/* Search and Filter */}
              <div className="flex flex-col md:flex-row gap-4 justify-center items-center mb-8">
                <div className="relative w-full md:w-96">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <Input
                    type="text"
                    placeholder={isRTL ? 'ابحث عن قالب...' : 'Search templates...'}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 py-6"
                  />
                </div>
              </div>

              {/* Category Filter */}
              <div className="flex flex-wrap gap-3 justify-center">
                {categories.map((category) => (
                  <Button
                    key={category.value}
                    variant={selectedCategory === category.value ? "default" : "outline"}
                    className={selectedCategory === category.value 
                      ? "ai-button-primary shadow-elegant" 
                      : "ai-button-outline hover:scale-105 transition-all"}
                    onClick={() => setSelectedCategory(category.value)}
                  >
                    {category.label}
                  </Button>
                ))}
              </div>

              <p className="text-muted-foreground mt-6">
                {isRTL 
                  ? `عرض ${filteredTemplates.length} من ${templates.length} قالب`
                  : `Showing ${filteredTemplates.length} of ${templates.length} templates`}
              </p>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : filteredTemplates.length === 0 ? (
              <div className="text-center py-20">
                <Zap className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                <p className="text-xl text-muted-foreground">
                  {isRTL ? 'لا توجد قوالب متطابقة' : 'No matching templates found'}
                </p>
              </div>
            ) : (
              <div className="grid lg:grid-cols-3 md:grid-cols-2 gap-6">
                {filteredTemplates.map((template) => (
                  <Card key={template.id} className="ai-card overflow-hidden hover-lift group">
                    <div className="aspect-video relative overflow-hidden">
                      <img 
                        src={template.image} 
                        alt={isRTL ? template.name_ar : template.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/40 to-transparent"></div>
                      <div className="absolute top-4 right-4">
                        <Badge className="bg-primary/90 backdrop-blur-sm shadow-lg">
                          {template.category}
                        </Badge>
                      </div>
                      <div className="absolute bottom-4 left-4 right-4">
                        <div className="flex items-center gap-2 text-white text-sm">
                          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                          <span>{template.popularity}</span>
                          <span className="mx-2">•</span>
                          <Users className="h-4 w-4" />
                          <span>{template.nodes_count} {isRTL ? 'عقدة' : 'nodes'}</span>
                        </div>
                      </div>
                    </div>
                    
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg font-bold line-clamp-2 group-hover:text-primary transition-colors">
                        {isRTL ? template.name_ar : template.name}
                      </CardTitle>
                    </CardHeader>
                    
                    <CardContent>
                      <p className="text-muted-foreground text-sm line-clamp-3 mb-4 leading-relaxed">
                        {isRTL ? template.description_ar : template.description}
                      </p>
                      
                      <div className="flex items-center justify-between mb-4 pb-4 border-b border-border/50">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Users className="h-4 w-4 text-primary" />
                          <span>{template.author}</span>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2 mb-4">
                        {template.tags.slice(0, 3).map((tag, idx) => (
                          <Badge key={idx} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>

                      <Button 
                        className="w-full ai-button-primary group" 
                        asChild
                      >
                        <a href={template.n8n_url} target="_blank" rel="noopener noreferrer">
                          {isRTL ? 'استخدم القالب' : 'Use Template'}
                          <ExternalLink className={`h-4 w-4 ${isRTL ? 'mr-2' : 'ml-2'} group-hover:translate-x-1 transition-transform`} />
                        </a>
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <div className="ai-card p-12 bg-gradient-to-br from-primary/10 to-secondary/5">
              <h2 className="text-3xl md:text-4xl font-bold mb-6">
                {isRTL ? 'هل أنت مستعد لبدء رحلتك مع الأتمتة؟' : 'Ready to Start Your Automation Journey?'}
              </h2>
              <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
                {isRTL
                  ? 'انضم إلى آلاف المستخدمين الذين يستخدمون n8n لأتمتة أعمالهم وزيادة إنتاجيتهم'
                  : 'Join thousands of users who use n8n to automate their work and boost productivity'}
              </p>
              <Button 
                className="ai-button-primary text-lg px-8 py-6"
                asChild
              >
                <a href="https://n8n.io" target="_blank" rel="noopener noreferrer">
                  {isRTL ? 'ابدأ مع n8n' : 'Get Started with n8n'}
                  <ArrowRight className={`w-5 h-5 ${isRTL ? 'mr-2' : 'ml-2'}`} />
                </a>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Automation;