import React from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowRight, Bot, MessageSquare, Zap, Shield, Cpu, Network } from 'lucide-react';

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
                <Button variant="outline" className="text-lg px-8 py-4">
                  جدولة مكالمة استشارية
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AIAgents;