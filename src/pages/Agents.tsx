import React from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Bot, Code, Workflow, Zap, Clock, Star, Download, ExternalLink, BookOpen, Play } from 'lucide-react';

const Agents = () => {
  const { t } = useLanguage();

  const tutorials = [
    {
      id: 1,
      title: {
        ar: 'بناء أول عميل ذكي لك باستخدام Python',
        en: 'Build Your First AI Agent Using Python'
      },
      description: {
        ar: 'تعلم كيفية إنشاء عميل ذكي بسيط يمكنه التفاعل مع APIs والقيام بمهام أساسية.',
        en: 'Learn how to create a simple AI agent that can interact with APIs and perform basic tasks.'
      },
      level: 'مبتدئ',
      duration: '45 دقيقة',
      tools: ['Python', 'OpenAI API', 'Langchain'],
      rating: 4.8,
      category: 'تطوير'
    },
    {
      id: 2,
      title: {
        ar: 'إنشاء عميل دعم عملاء تلقائي',
        en: 'Creating an Automated Customer Support Agent'
      },
      description: {
        ar: 'دليل شامل لبناء عميل ذكي للرد على استفسارات العملاء تلقائياً.',
        en: 'Comprehensive guide to building an intelligent agent for automatically responding to customer inquiries.'
      },
      level: 'متوسط',
      duration: '2 ساعة',
      tools: ['Node.js', 'OpenAI', 'Discord API'],
      rating: 4.9,
      category: 'تطبيقات عملية'
    },
    {
      id: 3,
      title: {
        ar: 'تطوير عميل تحليل البيانات المتقدم',
        en: 'Developing Advanced Data Analysis Agent'
      },
      description: {
        ar: 'بناء عميل ذكي قادر على تحليل البيانات وإنتاج تقارير تلقائية.',
        en: 'Building an intelligent agent capable of data analysis and generating automatic reports.'
      },
      level: 'متقدم',
      duration: '3 ساعات',
      tools: ['Python', 'Pandas', 'GPT-4', 'Streamlit'],
      rating: 4.7,
      category: 'تحليل البيانات'
    }
  ];

  const tools = [
    {
      id: 1,
      name: 'AutoGPT',
      description: {
        ar: 'منصة مفتوحة المصدر لبناء وتشغيل عملاء ذكيين مستقلين قادرين على أداء مهام معقدة.',
        en: 'Open-source platform for building and running autonomous AI agents capable of performing complex tasks.'
      },
      type: 'مفتوح المصدر',
      category: 'إطار عمل',
      features: ['تنفيذ تلقائي', 'ذاكرة طويلة المدى', 'تكامل مع الإنترنت'],
      rating: 4.6,
      downloads: '50K+',
      url: '#'
    },
    {
      id: 2,
      name: 'LangChain',
      description: {
        ar: 'مكتبة Python قوية لبناء تطبيقات العملاء الذكيين مع دعم متقدم للذاكرة والأدوات.',
        en: 'Powerful Python library for building AI agent applications with advanced memory and tool support.'
      },
      type: 'مكتبة',
      category: 'تطوير',
      features: ['سلاسل معقدة', 'ذاكرة متقدمة', 'أدوات متنوعة'],
      rating: 4.8,
      downloads: '100K+',
      url: '#'
    },
    {
      id: 3,
      name: 'Crew AI',
      description: {
        ar: 'منصة لبناء فرق من العملاء الذكيين التي تعمل معاً لحل المشاكل المعقدة.',
        en: 'Platform for building teams of AI agents that work together to solve complex problems.'
      },
      type: 'تجاري',
      category: 'منصة',
      features: ['عملاء متعددين', 'تعاون ذكي', 'إدارة المهام'],
      rating: 4.5,
      downloads: '25K+',
      url: '#'
    }
  ];

  const templates = [
    {
      id: 1,
      name: 'عميل التجارة الإلكترونية',
      description: 'قالب جاهز لعميل ذكي يساعد في إدارة متجر إلكتروني',
      language: 'Python',
      features: ['إدارة المخزون', 'دعم العملاء', 'تحليل المبيعات'],
      downloads: 1200
    },
    {
      id: 2,
      name: 'عميل إدارة المحتوى',
      description: 'عميل ذكي لإنشاء وإدارة المحتوى التسويقي تلقائياً',
      language: 'JavaScript',
      features: ['إنتاج المحتوى', 'جدولة النشر', 'تحليل الأداء'],
      downloads: 850
    },
    {
      id: 3,
      name: 'عميل تحليل البيانات',
      description: 'قالب لبناء عميل تحليل البيانات والتنبؤات',
      language: 'Python',
      features: ['تحليل البيانات', 'تصور البيانات', 'التنبؤات'],
      downloads: 650
    }
  ];

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'مبتدئ':
        return 'bg-green-500';
      case 'متوسط':
        return 'bg-yellow-500';
      case 'متقدم':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'مفتوح المصدر':
        return 'text-green-600';
      case 'مجاني':
        return 'text-blue-600';
      case 'تجاري':
        return 'text-purple-600';
      default:
        return 'text-gray-600';
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="py-24 bg-gradient-to-br from-blue-500/20 to-cyan-500/20">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-4xl md:text-6xl font-bold gradient-text mb-6">
              قسم تطوير العملاء الذكيين
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-8">
              تعلم كيفية بناء وتطوير العملاء الذكيين والأتمتة باستخدام أحدث التقنيات
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <Tabs defaultValue="tutorials" className="w-full">
            <TabsList className="grid w-full grid-cols-3 mb-12">
              <TabsTrigger value="tutorials" className="flex items-center gap-2">
                <BookOpen className="h-4 w-4" />
                دروس تعليمية
              </TabsTrigger>
              <TabsTrigger value="tools" className="flex items-center gap-2">
                <Workflow className="h-4 w-4" />
                أدوات وأطر العمل
              </TabsTrigger>
              <TabsTrigger value="templates" className="flex items-center gap-2">
                <Code className="h-4 w-4" />
                قوالب جاهزة
              </TabsTrigger>
            </TabsList>

            {/* Tutorials Tab */}
            <TabsContent value="tutorials">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {tutorials.map((tutorial) => (
                  <Card key={tutorial.id} className="ai-card group cursor-pointer">
                    <CardHeader>
                      <div className="flex items-center justify-between mb-4">
                        <Badge className={getLevelColor(tutorial.level)}>
                          {tutorial.level}
                        </Badge>
                        <div className="flex items-center gap-1">
                          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                          <span className="text-sm font-medium">{tutorial.rating}</span>
                        </div>
                      </div>
                      <CardTitle className="group-hover:text-primary transition-colors">
                        {tutorial.title.ar}
                      </CardTitle>
                      <CardDescription className="text-base">
                        {tutorial.description.ar}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {/* Duration and Category */}
                        <div className="flex items-center justify-between text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            <span>{tutorial.duration}</span>
                          </div>
                          <Badge variant="secondary">{tutorial.category}</Badge>
                        </div>

                        {/* Tools */}
                        <div>
                          <p className="text-sm font-medium mb-2">الأدوات المستخدمة:</p>
                          <div className="flex flex-wrap gap-1">
                            {tutorial.tools.map((tool, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {tool}
                              </Badge>
                            ))}
                          </div>
                        </div>

                        {/* Action Button */}
                        <Button className="w-full ai-button-primary">
                          <Play className="h-4 w-4 mr-2" />
                          ابدأ التعلم
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            {/* Tools Tab */}
            <TabsContent value="tools">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {tools.map((tool) => (
                  <Card key={tool.id} className="ai-card group cursor-pointer">
                    <CardHeader>
                      <div className="flex items-center justify-between mb-2">
                        <CardTitle className="group-hover:text-primary transition-colors">
                          {tool.name}
                        </CardTitle>
                        <Badge variant="secondary">{tool.category}</Badge>
                      </div>
                      <CardDescription>
                        {tool.description.ar}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {/* Type and Rating */}
                        <div className="flex items-center justify-between">
                          <span className={`text-sm font-medium ${getTypeColor(tool.type)}`}>
                            {tool.type}
                          </span>
                          <div className="flex items-center gap-1">
                            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                            <span className="text-sm font-medium">{tool.rating}</span>
                          </div>
                        </div>

                        {/* Features */}
                        <div>
                          <p className="text-sm font-medium mb-2">المميزات:</p>
                          <div className="space-y-1">
                            {tool.features.map((feature, index) => (
                              <div key={index} className="text-xs text-muted-foreground flex items-center gap-1">
                                <Zap className="h-3 w-3" />
                                <span>{feature}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Downloads */}
                        <div className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-1">
                            <Download className="h-4 w-4" />
                            <span>{tool.downloads} تحميل</span>
                          </div>
                          <Button variant="ghost" size="sm">
                            <ExternalLink className="h-4 w-4" />
                          </Button>
                        </div>

                        {/* Action Button */}
                        <Button className="w-full ai-button-primary">
                          عرض التفاصيل
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            {/* Templates Tab */}
            <TabsContent value="templates">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {templates.map((template) => (
                  <Card key={template.id} className="ai-card group cursor-pointer">
                    <CardHeader>
                      <div className="flex items-center justify-between mb-2">
                        <CardTitle className="group-hover:text-primary transition-colors">
                          {template.name}
                        </CardTitle>
                        <Badge variant="secondary">{template.language}</Badge>
                      </div>
                      <CardDescription>
                        {template.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {/* Features */}
                        <div>
                          <p className="text-sm font-medium mb-2">المميزات:</p>
                          <div className="flex flex-wrap gap-1">
                            {template.features.map((feature, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {feature}
                              </Badge>
                            ))}
                          </div>
                        </div>

                        {/* Downloads */}
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <Download className="h-4 w-4" />
                          <span>{template.downloads} تحميل</span>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-2">
                          <Button className="flex-1 ai-button-primary">
                            <Download className="h-4 w-4 mr-2" />
                            تحميل
                          </Button>
                          <Button variant="outline" size="icon">
                            <ExternalLink className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gradient-to-br from-primary/10 to-primary/5">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            ابدأ رحلتك في تطوير العملاء الذكيين
          </h2>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            انضم إلى مجتمع المطورين العرب وتعلم كيفية بناء العملاء الذكيين الثوريين
          </p>
          <Button size="lg" className="ai-button-primary">
            <Bot className="h-5 w-5 mr-2" />
            ابدأ الآن مجاناً
          </Button>
        </div>
      </section>
    </div>
  );
};

export default Agents;