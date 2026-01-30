import React from 'react';
import { Link } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowRight, Bot, MessageSquare, Zap, Shield, Cpu, Network, TrendingUp, Sparkles, Search, Code, Monitor, Mic, Link2, Brain, Star, CheckCircle, Users, BarChart3, Clock, Globe, Send, Instagram, Facebook } from 'lucide-react';

const AIAgents = () => {
  const agentTypes = [
    {
      icon: <MessageSquare className="w-8 h-8" />,
      title: "وكلاء المحادثة",
      description: "وكلاء ذكيون للتفاعل مع العملاء وتقديم الدعم الفوري",
      features: ["فهم اللغة الطبيعية", "ردود ذكية ومخصصة", "تعلم من التفاعلات", "دعم متعدد اللغات"]
    },
    {
      icon: <Zap className="w-8 h-8" />,
      title: "وكلاء الأتمتة",
      description: "تنفيذ المهام والعمليات بشكل تلقائي وذكي",
      features: ["معالجة البيانات", "تنفيذ المهام المتكررة", "اتخاذ قرارات ذكية", "تكامل مع الأنظمة"]
    },
    {
      icon: <Cpu className="w-8 h-8" />,
      title: "وكلاء التحليل",
      description: "تحليل البيانات واستخراج الرؤى القيمة",
      features: ["تحليل البيانات الضخمة", "التنبؤ بالاتجاهات", "تقارير ذكية", "رؤى قابلة للتنفيذ"]
    }
  ];

  const capabilities = [
    {
      title: "التعلم التكيفي",
      description: "وكلاء ذكيون يتعلمون ويتحسنون من كل تفاعل",
      icon: "🧠"
    },
    {
      title: "الاستجابة الفورية",
      description: "ردود فورية ودقيقة على مدار الساعة",
      icon: "⚡"
    },
    {
      title: "التكامل السلس",
      description: "يندمج بسهولة مع أنظمتك الحالية",
      icon: "🔗"
    },
    {
      title: "الأمان المتقدم",
      description: "حماية عالية المستوى للبيانات والمعلومات",
      icon: "🔒"
    }
  ];

  const useCases = [
    {
      title: "خدمة العملاء",
      description: "وكلاء ذكيون للرد على استفسارات العملاء وحل مشاكلهم بكفاءة عالية",
      benefits: ["تقليل وقت الانتظار", "دعم 24/7", "حلول مخصصة"]
    },
    {
      title: "المبيعات والتسويق", 
      description: "أتمتة عمليات المبيعات وتخصيص التجربة التسويقية لكل عميل",
      benefits: ["زيادة المبيعات", "استهداف دقيق", "متابعة تلقائية"]
    },
    {
      title: "إدارة الموارد البشرية",
      description: "تبسيط عمليات التوظيف والتدريب وإدارة الموظفين",
      benefits: ["توظيف أسرع", "تقييم موضوعي", "تدريب مخصص"]
    },
    {
      title: "التحليل المالي",
      description: "مراقبة الأداء المالي وتحليل المخاطر واتخاذ قرارات استثمارية",
      benefits: ["تحليل دقيق", "إنذار مبكر", "توصيات ذكية"]
    }
  ];

  const trends = [
    {
      icon: <Search className="w-8 h-8" />,
      title: "Agentic RAG",
      subtitle: "استرجاع معزز بالذكاء مع التخطيط",
      description: "وكيل ذكي يستطيع استرجاع المعلومات من الإنترنت أو قواعد البيانات، ثم يفكر ويولّد محتوى دقيقًا بناءً على ما وجد.",
      features: ["استخدام ذاكرة (Memory) وتخطيط (Planning)", "فهم السياق واتخاذ القرار الأفضل"],
      examples: [
        { name: "Glean AI", desc: "وكيل يبحث داخل مستنداتك الداخلية ويجيب بدقة" },
        { name: "Perplexity AI", desc: "يجمع إجابات من الويب ويقدمها بأسلوب منطقي" },
        { name: "Harvey AI", desc: "يستخدمه المحامون لتحليل القضايا والوثائق القانونية" }
      ]
    },
    {
      icon: <Link2 className="w-8 h-8" />,
      title: "AI Agent Protocols",
      subtitle: "بروتوكولات التواصل بين الوكلاء",
      description: "لكي تتحدث الوكلاء مع بعضها، لا بد من لغة موحدة تتيح التواصل بين وكلاء من شركات مختلفة.",
      features: ["A2A (Agent-to-Agent) للتواصل بين الوكلاء", "IBM ACP و OpenAI SLIM لتوحيد الاتصال"],
      examples: [
        { name: "مثال تطبيقي", desc: "وكيل التسويق يتحدث مع وكيل البرمجة ووكيل الأبحاث ليبنوا حملة ذكية متكاملة" }
      ]
    },
    {
      icon: <Brain className="w-8 h-8" />,
      title: "DeepResearch Agents",
      subtitle: "وكلاء الأبحاث العميقة",
      description: "فئة من الوكلاء مصممة لإجراء أبحاث عميقة بشكل تعاوني. يقوم عدة وكلاء بدور فريق بحث متكامل.",
      features: ["البحث في الإنترنت", "تحليل النتائج", "كتابة التقارير بأسلوب أكاديمي"],
      examples: [
        { name: "مثال عملي", desc: "شركة ناشئة تعد تقرير عن السوق في ساعتين بدل أسبوعين" }
      ]
    },
    {
      icon: <Code className="w-8 h-8" />,
      title: "Coding Agents",
      subtitle: "وكلاء البرمجة",
      description: "وكلاء متخصصون في البرمجة يكتبون الأكواد، يصلحون الأخطاء، ويقترحون تحسينات، بل يبنون تطبيقات كاملة من الصفر.",
      features: ["كتابة أكواد نظيفة", "إصلاح الأخطاء تلقائياً", "بناء تطبيقات كاملة"],
      examples: [
        { name: "Devin", desc: "أول وكيل برمجة متكامل ينفّذ مشاريع حقيقية (من Cognition Labs)" },
        { name: "GitHub Copilot Workspace", desc: "بيئة تطوير ذكية تنفذ المهام عبر فهم الأوامر النصية" }
      ]
    },
    {
      icon: <Monitor className="w-8 h-8" />,
      title: "CUA Agents",
      subtitle: "وكلاء استخدام الحاسوب",
      description: "وكلاء قادرون على استخدام الحاسوب كما يفعل الإنسان. يفتحون البرامج، ينقرون بالماوس، ويملؤون النماذج.",
      features: ["فتح وتشغيل البرامج", "التفاعل مع الواجهات", "ملء النماذج والأنظمة"],
      examples: [
        { name: "مثال", desc: "وكيل يدخل نظام الموارد البشرية ويحدث بيانات الموظفين" },
        { name: "Desktop Sandbox", desc: "وكيل يتعامل مع ملفات Excel وWord وPowerPoint مباشرة" }
      ]
    },
    {
      icon: <Mic className="w-8 h-8" />,
      title: "Voice Agents",
      subtitle: "وكلاء الصوت",
      description: "وكلاء يتحدثون بلغة البشر، يجمعون بين التعرّف على الصوت (STT) والنطق الطبيعي (TTS) ليتحدثوا معك بشكل بشري.",
      features: ["فهم الكلام الطبيعي", "نطق طبيعي متقدم", "تفاعل صوتي ذكي"],
      examples: [
        { name: "ChatGPT Voice", desc: "من OpenAI للتفاعل الصوتي" },
        { name: "Pi AI Voice", desc: "من Inflection للمحادثات الطبيعية" },
        { name: "Mercedes MBUX", desc: "وكلاء السيارات الذكية" }
      ]
    }
  ];

  // MoltBot information
  const moltbotFeatures = [
    {
      icon: <MessageSquare className="w-6 h-6" />,
      title: "الرد التلقائي على الرسائل",
      description: "رد فوري وذكي على رسائل العملاء الخاصة"
    },
    {
      icon: <Send className="w-6 h-6" />,
      title: "الرد على التعليقات",
      description: "ردود تلقائية ومخصصة على تعليقات المنشورات"
    },
    {
      icon: <Users className="w-6 h-6" />,
      title: "جمع بيانات العملاء",
      description: "بناء قاعدة بيانات العملاء المحتملين (Leads)"
    },
    {
      icon: <BarChart3 className="w-6 h-6" />,
      title: "التحليل والتقارير",
      description: "إحصائيات شاملة عن المحادثات والأداء"
    }
  ];

  const moltbotWorkflow = [
    {
      step: 1,
      title: "الربط بالمنصات",
      description: "ربط صفحة فيسبوك أو حساب إنستغرام بالمنصة وإعطاء الصلاحيات اللازمة"
    },
    {
      step: 2,
      title: "إعداد سيناريوهات المحادثة",
      description: "أسئلة وأجوبة جاهزة (FAQ)، كلمات مفتاحية، وتدفق محادثة ذكي"
    },
    {
      step: 3,
      title: "الذكاء الاصطناعي والتخصيص",
      description: "فهم نية المستخدم وتخصيص الردود حسب نوع العميل ووقت الرسالة"
    },
    {
      step: 4,
      title: "التحليل والتقارير",
      description: "متابعة عدد المحادثات ومعدل الاستجابة وأداء الحملات"
    }
  ];

  const moltbotUseCases = [
    "حملات Comment to DM",
    "الرد على رسائل واتساب",
    "تسجيل الطلاب في الدورات",
    "استقبال طلبات الشراء",
    "دعم العملاء الفوري"
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-secondary/10 via-background to-primary/5" />
        <div className="relative container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <Badge className="mb-6 text-sm px-4 py-2">
              <Bot className="w-4 h-4 ml-2" />
              AI Agents
            </Badge>
            <h1 className="text-4xl md:text-6xl font-bold mb-6 gradient-text leading-tight">
              وكلاء الذكاء الاصطناعي
            </h1>
            <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
              مساعدون أذكياء يعملون نيابة عنك لتحقيق أقصى كفاءة في عملياتك التجارية
            </p>
            <Button className="ai-button-primary text-lg px-8 py-4">
              اكتشف الوكلاء الأذكياء
              <ArrowRight className="w-5 h-5 mr-2" />
            </Button>
          </div>
        </div>
      </section>

      {/* Tabs Section */}
      <section className="py-8">
        <div className="container mx-auto px-4">
          <Tabs defaultValue="overview" className="w-full">
            <TabsList className="grid w-full max-w-2xl mx-auto grid-cols-3 mb-12">
              <TabsTrigger value="overview" className="text-base">
                <Sparkles className="w-4 h-4 ml-2" />
                نظرة عامة
              </TabsTrigger>
              <TabsTrigger value="moltbot" className="text-base">
                <Bot className="w-4 h-4 ml-2" />
                MoltBot
              </TabsTrigger>
              <TabsTrigger value="trends" className="text-base">
                <TrendingUp className="w-4 h-4 ml-2" />
                اتجاهات حديثة
              </TabsTrigger>
            </TabsList>

            {/* Overview Tab Content */}
            <TabsContent value="overview" className="space-y-0">
              {/* What are AI Agents Section */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                ما هم وكلاء الذكاء الاصطناعي؟
              </h2>
              <div className="w-20 h-1 bg-gradient-ai mx-auto rounded-full" />
            </div>
            
            <Card className="ai-card p-8 mb-8">
              <div className="grid md:grid-cols-2 gap-8 items-center">
                <div>
                  <div className="w-16 h-16 bg-gradient-secondary rounded-2xl flex items-center justify-center mb-6">
                    <Bot className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold mb-4">مساعدون ذكيون متقدمون</h3>
                  <p className="text-muted-foreground leading-relaxed mb-4">
                    وكلاء الذكاء الاصطناعي هم برامج ذكية مصممة لتنفيذ مهام محددة نيابة عن المستخدمين، 
                    باستخدام تقنيات التعلم الآلي والذكاء الاصطناعي المتقدمة.
                  </p>
                  <p className="text-muted-foreground leading-relaxed">
                    يمكنهم اتخاذ قرارات مستقلة، والتعلم من التفاعلات، والتكيف مع البيئات المتغيرة 
                    لتحقيق أهداف محددة بكفاءة عالية.
                  </p>
                </div>
                <div>
                  <div className="w-16 h-16 bg-gradient-ai rounded-2xl flex items-center justify-center mb-6">
                    <Network className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold mb-4">قدرات متطورة</h3>
                  <p className="text-muted-foreground leading-relaxed mb-4">
                    يتميز وكلاء الذكاء الاصطناعي بقدرتهم على فهم السياق، والتفاعل بشكل طبيعي، 
                    ومعالجة كميات هائلة من البيانات في الوقت الفعلي.
                  </p>
                  <p className="text-muted-foreground leading-relaxed">
                    كما يمكنهم العمل بشكل مستمر دون توقف، مما يضمن خدمة عالية الجودة على مدار الساعة.
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Agent Types Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                أنواع وكلاء الذكاء الاصطناعي
              </h2>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                مجموعة متنوعة من الوكلاء الأذكياء لتلبية احتياجاتك المختلفة
              </p>
            </div>
            
            <div className="grid lg:grid-cols-3 gap-8">
              {agentTypes.map((type, index) => (
                <Card key={index} className="ai-card p-8 hover-lift">
                  <div className="w-16 h-16 bg-gradient-ai rounded-2xl flex items-center justify-center mb-6">
                    {type.icon}
                  </div>
                  <h3 className="text-xl font-semibold mb-4">{type.title}</h3>
                  <p className="text-muted-foreground mb-6 leading-relaxed">{type.description}</p>
                  <div className="space-y-3">
                    <h4 className="font-semibold">القدرات الرئيسية:</h4>
                    <ul className="space-y-2">
                      {type.features.map((feature, featureIndex) => (
                        <li key={featureIndex} className="flex items-center">
                          <div className="w-2 h-2 bg-primary rounded-full ml-3" />
                          <span className="text-sm text-muted-foreground">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities Section */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                قدرات متميزة
              </h2>
              <p className="text-xl text-muted-foreground">
                ما يجعل وكلاءنا الأذكياء استثنائيين
              </p>
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {capabilities.map((capability, index) => (
                <Card key={index} className="ai-card p-6 text-center hover-lift">
                  <div className="text-4xl mb-4">{capability.icon}</div>
                  <h3 className="text-lg font-semibold mb-3">{capability.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {capability.description}
                  </p>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Use Cases Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                حالات الاستخدام العملية
              </h2>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                كيف يمكن لوكلاء الذكاء الاصطناعي تحسين أعمالك في مختلف المجالات
              </p>
            </div>
            
            <div className="grid lg:grid-cols-2 gap-8">
              {useCases.map((useCase, index) => (
                <Card key={index} className="ai-card p-8 hover-lift">
                  <h3 className="text-2xl font-bold mb-4">{useCase.title}</h3>
                  <p className="text-muted-foreground mb-6 leading-relaxed">
                    {useCase.description}
                  </p>
                  <div className="space-y-3">
                    <h4 className="font-semibold text-lg">الفوائد الرئيسية:</h4>
                    <div className="flex flex-wrap gap-2">
                      {useCase.benefits.map((benefit, benefitIndex) => (
                        <Badge key={benefitIndex} variant="secondary" className="px-3 py-1">
                          {benefit}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>
            </TabsContent>

            {/* MoltBot Tab Content */}
            <TabsContent value="moltbot" className="space-y-16">
              {/* MoltBot Hero */}
              <section>
                <div className="max-w-6xl mx-auto">
                  <Card className="ai-card p-8 md:p-12 bg-gradient-to-br from-blue-500/10 via-purple-500/10 to-pink-500/10">
                    <div className="grid lg:grid-cols-2 gap-8 items-center">
                      <div>
                        <Badge className="mb-4 bg-blue-500 text-white">
                          <Bot className="w-4 h-4 ml-2" />
                          بوت المحادثة الذكي
                        </Badge>
                        <h2 className="text-3xl md:text-4xl font-bold mb-4">
                          MoltBot
                        </h2>
                        <p className="text-xl text-muted-foreground mb-6 leading-relaxed">
                          بوت ذكي (Chatbot) مخصص لمنصات التواصل الاجتماعي، يركّز على أتمتة التفاعل مع العملاء وتحسين تجربة التواصل عبر الرسائل والتعليقات على فيسبوك وإنستغرام
                        </p>
                        <div className="flex flex-wrap gap-3">
                          <Badge variant="outline" className="text-base px-4 py-2">
                            <Facebook className="w-4 h-4 ml-2" />
                            فيسبوك
                          </Badge>
                          <Badge variant="outline" className="text-base px-4 py-2">
                            <Instagram className="w-4 h-4 ml-2" />
                            إنستغرام
                          </Badge>
                          <Badge variant="outline" className="text-base px-4 py-2">
                            <MessageSquare className="w-4 h-4 ml-2" />
                            واتساب
                          </Badge>
                        </div>
                      </div>
                      <div className="flex justify-center">
                        <div className="w-48 h-48 md:w-64 md:h-64 bg-gradient-to-br from-blue-500 to-purple-600 rounded-3xl flex items-center justify-center shadow-2xl">
                          <Bot className="w-24 h-24 md:w-32 md:h-32 text-white" />
                        </div>
                      </div>
                    </div>
                  </Card>
                </div>
              </section>

              {/* MoltBot Features */}
              <section>
                <div className="max-w-6xl mx-auto">
                  <div className="text-center mb-12">
                    <h2 className="text-3xl font-bold mb-4">ماذا يفعل MoltBot؟</h2>
                    <p className="text-muted-foreground text-lg">
                      منصة تعتمد على الذكاء الاصطناعي والأتمتة لإنشاء بوتات محادثة متقدمة
                    </p>
                  </div>
                  
                  <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {moltbotFeatures.map((feature, index) => (
                      <Card key={index} className="ai-card p-6 text-center hover-lift">
                        <div className="w-14 h-14 bg-gradient-ai rounded-xl flex items-center justify-center mx-auto mb-4">
                          {feature.icon}
                        </div>
                        <h3 className="font-semibold mb-2">{feature.title}</h3>
                        <p className="text-sm text-muted-foreground">{feature.description}</p>
                      </Card>
                    ))}
                  </div>
                </div>
              </section>

              {/* How MoltBot Works */}
              <section className="bg-muted/30 py-16 -mx-4 px-4">
                <div className="max-w-6xl mx-auto">
                  <div className="text-center mb-12">
                    <h2 className="text-3xl font-bold mb-4">كيف يعمل MoltBot؟</h2>
                    <p className="text-muted-foreground text-lg">4 مراحل أساسية للأتمتة الكاملة</p>
                  </div>
                  
                  <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {moltbotWorkflow.map((item, index) => (
                      <div key={index} className="relative">
                        <Card className="ai-card p-6 h-full">
                          <div className="w-10 h-10 bg-primary text-white rounded-full flex items-center justify-center font-bold text-lg mb-4">
                            {item.step}
                          </div>
                          <h3 className="font-semibold mb-2">{item.title}</h3>
                          <p className="text-sm text-muted-foreground">{item.description}</p>
                        </Card>
                        {index < moltbotWorkflow.length - 1 && (
                          <div className="hidden lg:block absolute top-1/2 -left-3 transform -translate-y-1/2">
                            <ArrowRight className="w-6 h-6 text-primary" />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* MoltBot Advantages */}
              <section>
                <div className="max-w-6xl mx-auto">
                  <div className="grid lg:grid-cols-2 gap-8">
                    {/* Advantages Card */}
                    <Card className="ai-card p-8">
                      <h3 className="text-2xl font-bold mb-6 flex items-center gap-3">
                        <Star className="w-6 h-6 text-yellow-500" />
                        ما يميز MoltBot؟
                      </h3>
                      <div className="space-y-4">
                        {[
                          { text: "أتمتة كاملة 24/7", icon: <Clock className="w-5 h-5" /> },
                          { text: "تقليل الضغط على فريق الدعم", icon: <Users className="w-5 h-5" /> },
                          { text: "زيادة سرعة الرد", icon: <Zap className="w-5 h-5" /> },
                          { text: "تحسين معدل التحويل (Conversion)", icon: <TrendingUp className="w-5 h-5" /> },
                          { text: "قابل للتكامل مع أدوات تسويقية أخرى", icon: <Link2 className="w-5 h-5" /> }
                        ].map((item, index) => (
                          <div key={index} className="flex items-center gap-3 p-3 bg-green-500/10 rounded-lg">
                            <div className="text-green-500">{item.icon}</div>
                            <span>{item.text}</span>
                          </div>
                        ))}
                      </div>
                    </Card>

                    {/* Use Cases Card */}
                    <Card className="ai-card p-8">
                      <h3 className="text-2xl font-bold mb-6 flex items-center gap-3">
                        <Globe className="w-6 h-6 text-blue-500" />
                        استخداماته العملية
                      </h3>
                      <div className="space-y-3">
                        {moltbotUseCases.map((useCase, index) => (
                          <div key={index} className="flex items-center gap-3 p-3 bg-blue-500/10 rounded-lg">
                            <CheckCircle className="w-5 h-5 text-blue-500" />
                            <span>{useCase}</span>
                          </div>
                        ))}
                      </div>
                      
                      <div className="mt-8 p-4 bg-muted/50 rounded-lg">
                        <p className="text-sm text-muted-foreground mb-2">
                          <strong>هل MoltBot بديل للموظف؟</strong>
                        </p>
                        <p className="text-sm text-muted-foreground">
                          ❌ لا - ✅ هو مساعد ذكي يتولى 70-80% من الأسئلة المتكررة ويترك الحالات المعقدة للبشر
                        </p>
                      </div>
                    </Card>
                  </div>
                </div>
              </section>
            </TabsContent>

            {/* Trends Tab Content */}
            <TabsContent value="trends" className="space-y-16">
              {/* Trends Grid */}
              <section>
                <div className="max-w-6xl mx-auto">
                  <div className="text-center mb-12">
                    <h2 className="text-3xl md:text-4xl font-bold mb-4">
                      اتجاهات وكلاء الذكاء الاصطناعي 2025
                    </h2>
                    <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                      أحدث التطورات والتقنيات في عالم وكلاء الذكاء الاصطناعي
                    </p>
                  </div>
                  
                  <div className="grid lg:grid-cols-2 gap-8 mb-16">
                    {trends.map((trend, index) => (
                      <Card key={index} className="ai-card p-8 hover-lift">
                        <div className="flex items-start gap-4 mb-6">
                          <div className="w-14 h-14 bg-gradient-ai rounded-xl flex items-center justify-center flex-shrink-0">
                            {trend.icon}
                          </div>
                          <div>
                            <h3 className="text-2xl font-bold mb-1">{trend.title}</h3>
                            <p className="text-sm text-muted-foreground">{trend.subtitle}</p>
                          </div>
                        </div>
                        
                        <p className="text-muted-foreground mb-6 leading-relaxed">
                          {trend.description}
                        </p>
                        
                        <div className="space-y-4 mb-6">
                          <h4 className="font-semibold">المميزات الرئيسية:</h4>
                          <ul className="space-y-2">
                            {trend.features.map((feature, featureIndex) => (
                              <li key={featureIndex} className="flex items-start">
                                <div className="w-2 h-2 bg-primary rounded-full ml-3 mt-2 flex-shrink-0" />
                                <span className="text-sm text-muted-foreground">{feature}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                        
                        <div className="space-y-3">
                          <h4 className="font-semibold">أمثلة تطبيقية:</h4>
                          {trend.examples.map((example, exampleIndex) => (
                            <div key={exampleIndex} className="bg-muted/50 p-4 rounded-lg">
                              <p className="font-medium text-sm mb-1">{example.name}</p>
                              <p className="text-xs text-muted-foreground">{example.desc}</p>
                            </div>
                          ))}
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              </section>

              {/* Integration Section */}
              <section className="bg-muted/30 py-16 -mx-4 px-4">
                <div className="max-w-4xl mx-auto">
                  <Card className="ai-card p-8">
                    <div className="text-center mb-8">
                      <div className="w-16 h-16 bg-gradient-secondary rounded-2xl flex items-center justify-center mx-auto mb-6">
                        <Network className="w-8 h-8 text-white" />
                      </div>
                      <h2 className="text-3xl font-bold mb-4">التكامل العظيم: النظام المتعاون</h2>
                      <p className="text-muted-foreground leading-relaxed">
                        في 2025 لن تعمل هذه الأنواع منفصلة، بل كمنظومة واحدة متكاملة
                      </p>
                    </div>
                    
                    <div className="space-y-4 mb-8">
                      <div className="flex items-center gap-3 p-4 bg-background rounded-lg">
                        <Mic className="w-6 h-6 text-primary flex-shrink-0" />
                        <p className="text-sm">وكيل صوتي يتحدث معك</p>
                      </div>
                      <div className="flex items-center gap-3 p-4 bg-background rounded-lg">
                        <Search className="w-6 h-6 text-primary flex-shrink-0" />
                        <p className="text-sm">يوكل البحث إلى DeepResearch الذي يستخدم Agentic RAG</p>
                      </div>
                      <div className="flex items-center gap-3 p-4 bg-background rounded-lg">
                        <Code className="w-6 h-6 text-primary flex-shrink-0" />
                        <p className="text-sm">يطلب من Coding Agent بناء النموذج</p>
                      </div>
                      <div className="flex items-center gap-3 p-4 bg-background rounded-lg">
                        <Monitor className="w-6 h-6 text-primary flex-shrink-0" />
                        <p className="text-sm">ينفذه عبر CUA على جهازك</p>
                      </div>
                    </div>
                    
                    <div className="bg-gradient-to-br from-primary/10 to-secondary/10 p-6 rounded-lg">
                      <p className="text-center font-semibold">
                        🎯 شبكة من الوكلاء المتعاونين تعمل معاً كفريق بشري متكامل
                      </p>
                    </div>
                  </Card>
                </div>
              </section>

              {/* Impact Section */}
              <section>
                <div className="max-w-6xl mx-auto">
                  <div className="text-center mb-12">
                    <h2 className="text-3xl md:text-4xl font-bold mb-4">
                      تأثير ذلك على حياتنا
                    </h2>
                    <p className="text-xl text-muted-foreground">
                      كيف ستغير وكلاء الذكاء الاصطناعي طريقة عملنا وحياتنا
                    </p>
                  </div>
                  
                  <div className="grid md:grid-cols-3 gap-6">
                    <Card className="ai-card p-6">
                      <div className="text-3xl mb-4">📚</div>
                      <h3 className="text-xl font-bold mb-3">في التعليم</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                        المعلم سيحظى بوكيل يساعده في تحضير الدروس، تصحيح الواجبات، وتحليل أداء الطلاب.
                      </p>
                      <Badge variant="secondary">تعليم أذكى</Badge>
                    </Card>
                    
                    <Card className="ai-card p-6">
                      <div className="text-3xl mb-4">💼</div>
                      <h3 className="text-xl font-bold mb-3">في الأعمال</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                        الموظفون سيشرفون على وكلاء ينفذون المهام اليومية مثل إرسال التقارير وتحليل البيانات.
                      </p>
                      <Badge variant="secondary">إنتاجية أعلى</Badge>
                    </Card>
                    
                    <Card className="ai-card p-6">
                      <div className="text-3xl mb-4">🏛️</div>
                      <h3 className="text-xl font-bold mb-3">في الحكومة</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                        وكيل ذكي يمكنه أتمتة المعاملات الحكومية والرد على الاستفسارات ومتابعة الطلبات.
                      </p>
                      <Badge variant="secondary">خدمات أسرع</Badge>
                    </Card>
                  </div>
                </div>
              </section>

              {/* Context Engineering Section */}
              <section className="bg-muted/30 py-16 -mx-4 px-4">
                <div className="max-w-4xl mx-auto">
                  <Card className="ai-card p-8">
                    <div className="flex items-start gap-4 mb-6">
                      <div className="w-14 h-14 bg-gradient-ai rounded-xl flex items-center justify-center flex-shrink-0">
                        <Brain className="w-8 h-8" />
                      </div>
                      <div>
                        <h2 className="text-2xl md:text-3xl font-bold mb-2">
                          هندسة السياق (Context Engineering)
                        </h2>
                        <p className="text-muted-foreground">
                          المهارة الجديدة لبناء وكلاء ذكاء اصطناعي فعّالين
                        </p>
                      </div>
                    </div>
                    
                    <div className="space-y-6">
                      <div>
                        <h3 className="text-lg font-semibold mb-3">الفرق الأساسي</h3>
                        <div className="space-y-2">
                          <div className="flex items-center gap-3 p-3 bg-background rounded-lg">
                            <span className="font-semibold text-sm">هندسة الأوامر:</span>
                            <span className="text-sm text-muted-foreground">ما تقوله للنموذج</span>
                          </div>
                          <div className="flex items-center gap-3 p-3 bg-primary/10 rounded-lg">
                            <span className="font-semibold text-sm">هندسة السياق:</span>
                            <span className="text-sm text-muted-foreground">ما يراه النموذج</span>
                          </div>
                        </div>
                      </div>
                      
                      <div>
                        <h3 className="text-lg font-semibold mb-3">استراتيجيات هندسة السياق</h3>
                        <ul className="space-y-3">
                          <li className="flex items-start gap-3">
                            <div className="w-6 h-6 bg-primary/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                              <span className="text-xs font-bold">1</span>
                            </div>
                            <div>
                              <p className="font-medium text-sm mb-1">اختيار المفيد فقط</p>
                              <p className="text-xs text-muted-foreground">عرض المعلومات ذات الصلة المباشرة فقط</p>
                            </div>
                          </li>
                          <li className="flex items-start gap-3">
                            <div className="w-6 h-6 bg-primary/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                              <span className="text-xs font-bold">2</span>
                            </div>
                            <div>
                              <p className="font-medium text-sm mb-1">تلخيص ما أصبح قديماً</p>
                              <p className="text-xs text-muted-foreground">الاحتفاظ بخلاصة ذكية بدلاً من التاريخ الكامل</p>
                            </div>
                          </li>
                          <li className="flex items-start gap-3">
                            <div className="w-6 h-6 bg-primary/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                              <span className="text-xs font-bold">3</span>
                            </div>
                            <div>
                              <p className="font-medium text-sm mb-1">جلب البيانات عند الحاجة</p>
                              <p className="text-xs text-muted-foreground">استدعاء المعلومة وقت استخدامها فقط</p>
                            </div>
                          </li>
                          <li className="flex items-start gap-3">
                            <div className="w-6 h-6 bg-primary/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                              <span className="text-xs font-bold">4</span>
                            </div>
                            <div>
                              <p className="font-medium text-sm mb-1">تدوين منظم للملاحظات</p>
                              <p className="text-xs text-muted-foreground">إنشاء ذاكرة خارجية للوكيل</p>
                            </div>
                          </li>
                          <li className="flex items-start gap-3">
                            <div className="w-6 h-6 bg-primary/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                              <span className="text-xs font-bold">5</span>
                            </div>
                            <div>
                              <p className="font-medium text-sm mb-1">تفويض المهام</p>
                              <p className="text-xs text-muted-foreground">تقسيم العمل على وكلاء فرعيين متخصصين</p>
                            </div>
                          </li>
                        </ul>
                      </div>
                      
                      <div className="bg-gradient-to-br from-secondary/10 to-primary/5 p-6 rounded-lg">
                        <p className="text-sm leading-relaxed">
                          💡 <strong>الخلاصة:</strong> المستقبل لا يعتمد فقط على بناء نماذج أكبر، بل على بناء نماذج أذكى في إدارة السياق. تعامل مع السياق كموارد محدودة وعالية القيمة تستحق التخطيط والهندسة.
                        </p>
                      </div>
                    </div>
                  </Card>
                </div>
              </section>
            </TabsContent>
          </Tabs>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <div className="ai-card p-12 bg-gradient-to-br from-secondary/10 to-primary/5">
              <div className="w-20 h-20 bg-gradient-ai rounded-3xl flex items-center justify-center mx-auto mb-8">
                <Shield className="w-10 h-10 text-white" />
              </div>
              <h2 className="text-3xl md:text-4xl font-bold mb-6">
                جاهز لبناء وكيلك الذكي؟
              </h2>
              <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
                ابدأ في بناء وكلاء ذكيين مخصصين لاحتياجاتك وشاهد الفرق في كفاءة أعمالك
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button className="ai-button-primary text-lg px-8 py-4">
                  ابدأ مشروعك الآن
                  <ArrowRight className="w-5 h-5 mr-2" />
                </Button>
                <Link to="/contact">
                  <Button variant="outline" className="text-lg px-8 py-4 w-full sm:w-auto">
                    جدولة مكالمة استشارية
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AIAgents;