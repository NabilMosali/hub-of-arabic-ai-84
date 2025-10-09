import React from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowRight, Zap, Brain, Cog, Clock, Target, TrendingUp } from 'lucide-react';

const Automation = () => {
  const benefits = [
    {
      icon: <Clock className="w-6 h-6" />,
      title: "توفير الوقت",
      description: "تقليل الوقت المستغرق في المهام الروتينية بنسبة تصل إلى 80%"
    },
    {
      icon: <Target className="w-6 h-6" />,
      title: "دقة عالية", 
      description: "تقليل الأخطاء البشرية وضمان الدقة في تنفيذ العمليات"
    },
    {
      icon: <TrendingUp className="w-6 h-6" />,
      title: "زيادة الإنتاجية",
      description: "تحقيق 80% من النتائج باستخدام 20% فقط من الجهود"
    }
  ];

  const tools = [
    {
      name: "Zapier",
      description: "أداة أتمتة شهيرة لربط أكثر من 7000 تطبيق مختلف بدون الحاجة لكتابة أكواد",
      image: "https://images.ctfassets.net/lzny33ho1g45/5n2P3M5bAD2FkDJNRKlOVl/2fa7cbc4c5fcfef7c5e9a4c4c2c5c6d3/zapier-logo.png",
      features: [
        "أكثر من 7000 تكامل مع التطبيقات الشهيرة",
        "سهولة الإعداد والاستخدام بدون برمجة",
        "قوالب جاهزة للاستخدام الفوري",
        "دعم فني ممتاز ومجتمع نشط",
        "أتمتة متعددة الخطوات"
      ],
      category: "أتمتة الأعمال"
    },
    {
      name: "Make (Integromat)",
      description: "منصة قوية لأتمتة سير العمل وربط التطبيقات بواجهة مرئية متقدمة",
      image: "https://www.make.com/en/help/api/images/logo/make-logo.png",
      features: [
        "واجهة مرئية سهلة الاستخدام",
        "تكاملات واسعة مع أكثر من 1500 تطبيق",
        "معالجة البيانات المتقدمة والتحويلات",
        "تشغيل متوازي للعمليات المعقدة",
        "تحليلات وتقارير مفصلة"
      ],
      category: "ربط التطبيقات"
    },
    {
      name: "n8n",
      description: "منصة أتمتة مرئية مفتوحة المصدر تتيح إنشاء سير العمل باستخدام واجهة سحب وإفلات",
      image: "https://n8n.io/favicon.svg",
      features: [
        "مفتوح المصدر ومجاني للاستخدام",
        "التكامل مع مئات الأدوات والخدمات",
        "إمكانية تضمين كود JavaScript مخصص",
        "دعم الذكاء الاصطناعي مع OpenAI و HuggingFace",
        "استضافة ذاتية أو سحابية"
      ],
      category: "أتمتة العمليات"
    },
    {
      name: "IFTTT",
      description: "خدمة أتمتة بسيطة تربط بين التطبيقات والأجهزة المختلفة بقواعد If-This-Then-That",
      image: "https://assets.ifttt.com/images/channels/2107379463/icons/monochrome_large.png",
      features: [
        "سهولة الاستخدام للمبتدئين",
        "التكامل مع الأجهزة الذكية والتطبيقات",
        "قوالب جاهزة (Applets) للاستخدام الفوري",
        "دعم الأتمتة المنزلية الذكية",
        "تطبيق موبايل سهل الاستخدام"
      ],
      category: "أتمتة بسيطة"
    },
    {
      name: "Power Automate",
      description: "حل أتمتة من Microsoft لربط التطبيقات والخدمات وأتمتة سير العمل",
      image: "https://powerautomate.microsoft.com/images/application-logos/svg/power-automate.svg",
      features: [
        "تكامل عميق مع منتجات Microsoft 365",
        "أتمتة العمليات الروبوتية (RPA)",
        "قوالب جاهزة للسيناريوهات الشائعة",
        "موافقات وعمليات الأعمال",
        "أمان وامتثال على مستوى المؤسسات"
      ],
      category: "أتمتة المؤسسات"
    },
    {
      name: "UiPath",
      description: "منصة رائدة في مجال أتمتة العمليات الروبوتية (RPA) للمؤسسات الكبيرة",
      image: "https://www.uipath.com/hs-fs/hubfs/UiPath-Logo.png",
      features: [
        "أتمتة العمليات الروبوتية المتقدمة",
        "دعم الذكاء الاصطناعي والتعلم الآلي",
        "قابلية التوسع للمؤسسات الكبيرة",
        "أتمتة المهام المعقدة والمتكررة",
        "تحليلات وتقارير شاملة"
      ],
      category: "RPA للمؤسسات"
    },
    {
      name: "Automation Anywhere",
      description: "منصة RPA ذكية تجمع بين الأتمتة الروبوتية والذكاء الاصطناعي",
      image: "https://www.automationanywhere.com/sites/default/files/images/site-logo.svg",
      features: [
        "أتمتة ذكية مدعومة بالذكاء الاصطناعي",
        "معالجة المستندات الذكية (IDP)",
        "أتمتة سحابية آمنة",
        "تكامل مع أنظمة المؤسسات",
        "ROI سريع للشركات"
      ],
      category: "أتمتة ذكية"
    },
    {
      name: "Workato",
      description: "منصة أتمتة متقدمة للمؤسسات مع دعم قوي للتكامل والأمان",
      image: "https://www.workato.com/wp-content/themes/workato/images/workato-logo.svg",
      features: [
        "تكاملات على مستوى المؤسسات",
        "أتمتة معقدة متعددة الخطوات",
        "أمان وامتثال متقدم",
        "دعم API قوي ومرن",
        "قابلية توسع عالية"
      ],
      category: "أتمتة المؤسسات"
    },
    {
      name: "Tray.io",
      description: "منصة أتمتة مرئية متقدمة للشركات التي تحتاج إلى تكاملات معقدة",
      image: "https://tray.io/favicon.ico",
      features: [
        "واجهة سحب وإفلات متقدمة",
        "تكاملات غير محدودة",
        "معالجة بيانات قوية",
        "أتمتة على مستوى المؤسسات",
        "دعم فني متميز"
      ],
      category: "تكامل المؤسسات"
    },
    {
      name: "Integromat (Make)",
      description: "أداة أتمتة مرئية قوية مع قدرات متقدمة لمعالجة البيانات",
      image: "https://www.integromat.com/integromat-share-image.png",
      features: [
        "تصميم سير العمل المرئي",
        "معالجة بيانات متقدمة",
        "سيناريوهات معقدة متعددة المسارات",
        "تسعير مرن حسب العمليات",
        "مجتمع نشط ودعم قوي"
      ],
      category: "أتمتة متقدمة"
    },
    {
      name: "ActivePieces",
      description: "منصة أتمتة مفتوحة المصدر بديلة لـ Zapier مع واجهة حديثة وسهلة",
      image: "https://www.activepieces.com/favicon.ico",
      features: [
        "مفتوح المصدر ومجاني",
        "واجهة حديثة وجذابة",
        "استضافة ذاتية أو سحابية",
        "تكاملات متنوعة",
        "سهولة في الإعداد والاستخدام"
      ],
      category: "أتمتة مفتوحة المصدر"
    },
    {
      name: "Pabbly Connect",
      description: "بديل ميسور التكلفة لـ Zapier بدون حدود على عدد المهام",
      image: "https://www.pabbly.com/wp-content/uploads/2019/04/Pabbly-Logo.png",
      features: [
        "مهام غير محدودة",
        "تسعير ثابت ميسور",
        "تكاملات متعددة",
        "أتمتة متعددة الخطوات",
        "دعم فني سريع"
      ],
      category: "أتمتة اقتصادية"
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-secondary/5" />
        <div className="relative container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <Badge className="mb-6 text-sm px-4 py-2">
              <Zap className="w-4 h-4 ml-2" />
              AI Automation
            </Badge>
            <h1 className="text-4xl md:text-6xl font-bold mb-6 gradient-text leading-tight">
              الأتمتة الذكية
            </h1>
            <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
              تحويل مستقبل الأعمال بتقنيات الذكاء الاصطناعي والأتمتة المتقدمة
            </p>
            <Button className="ai-button-primary text-lg px-8 py-4">
              ابدأ الآن
              <ArrowRight className="w-5 h-5 mr-2" />
            </Button>
          </div>
        </div>
      </section>

      {/* What is AI Automation Section */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                ما هو AI Automation؟
              </h2>
              <div className="w-20 h-1 bg-gradient-ai mx-auto rounded-full" />
            </div>
            
            <Card className="ai-card p-8 mb-8">
              <div className="grid md:grid-cols-2 gap-8 items-center">
                <div>
                  <div className="w-16 h-16 bg-gradient-ai rounded-2xl flex items-center justify-center mb-6">
                    <Brain className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold mb-4">تحول جذري في عالم الأعمال</h3>
                  <p className="text-muted-foreground leading-relaxed mb-4">
                    في السنوات الأخيرة، شهدنا تحولاً جذرياً في طريقة تنفيذ الأعمال والعمليات داخل المؤسسات، 
                    بفضل تطور تقنيات الذكاء الاصطناعي والأتمتة.
                  </p>
                  <p className="text-muted-foreground leading-relaxed">
                    أصبح مفهوم "AI Automation" أحد المحركات الأساسية لعصر الإنتاجية الجديدة، 
                    حيث يتم دمج خوارزميات الذكاء الاصطناعي مع آليات الأتمتة الذكية.
                  </p>
                </div>
                <div>
                  <div className="w-16 h-16 bg-gradient-secondary rounded-2xl flex items-center justify-center mb-6">
                    <Cog className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold mb-4">المزج بين الذكاء والأتمتة</h3>
                  <p className="text-muted-foreground leading-relaxed mb-4">
                    يقوم AI Automation بالمزج بين الذكاء الاصطناعي والأتمتة لتحقيق عمليات ذكية ذاتية التكيف.
                  </p>
                  <p className="text-muted-foreground leading-relaxed">
                    لا يقتصر الأمر على تنفيذ تعليمات برمجية محددة مسبقاً، بل يتضمن قدرة النظام على 
                    التعلم والتحسين المستمر بناءً على البيانات والمعطيات الجديدة.
                  </p>
                </div>
              </div>
            </Card>

            <Card className="ai-card p-8">
              <h3 className="text-2xl font-bold mb-6 text-center">الفرق عن الأتمتة التقليدية</h3>
              <div className="grid md:grid-cols-2 gap-8">
                <div className="p-6 rounded-xl bg-destructive/5 border border-destructive/20">
                  <h4 className="text-xl font-semibold mb-3 text-destructive">الأتمتة التقليدية</h4>
                  <ul className="space-y-2 text-muted-foreground">
                    <li>• تتبع منطقاً صلباً ومحدداً مسبقاً</li>
                    <li>• لا تتكيف مع التغييرات</li>
                    <li>• تحتاج برمجة مسبقة لكل سيناريو</li>
                    <li>• محدودة المرونة</li>
                  </ul>
                </div>
                <div className="p-6 rounded-xl bg-primary/5 border border-primary/20">
                  <h4 className="text-xl font-semibold mb-3 text-primary">الأتمتة الذكية (AI)</h4>
                  <ul className="space-y-2 text-muted-foreground">
                    <li>• تعتمد على المرونة والتعلم</li>
                    <li>• تتكيف مع السيناريوهات المختلفة</li>
                    <li>• تتعلم من البيانات الجديدة</li>
                    <li>• تحسن أداءها بمرور الوقت</li>
                  </ul>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                فوائد الأتمتة الذكية
              </h2>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                اكسر الروتين اليومي وتخلص من إضاعة الوقت في تكرار نفس المهام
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

      {/* Tools Section */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                أدوات الأتمتة الذكية
              </h2>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                أفضل الأدوات التي تُمكّن المنظمات من بناء أنظمة ذكية وسلسة
              </p>
            </div>
            
            <div className="grid lg:grid-cols-3 md:grid-cols-2 gap-8">
              {tools.map((tool, index) => (
                <Card key={index} className="ai-card overflow-hidden hover-lift">
                  <div className="h-48 bg-gradient-to-br from-primary/5 to-secondary/5 flex items-center justify-center p-6">
                    <img 
                      src={tool.image} 
                      alt={tool.name}
                      className="max-h-20 max-w-[80%] object-contain"
                      onError={(e) => {
                        e.currentTarget.src = 'https://via.placeholder.com/200x80/667eea/ffffff?text=' + encodeURIComponent(tool.name);
                      }}
                    />
                  </div>
                  <div className="p-8">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-xl font-bold">{tool.name}</h3>
                      <Badge variant="secondary" className="text-xs">{tool.category}</Badge>
                    </div>
                    <p className="text-muted-foreground mb-6 leading-relaxed text-sm">
                      {tool.description}
                    </p>
                    <div className="space-y-3">
                      <h4 className="font-semibold">المميزات الرئيسية:</h4>
                      <ul className="space-y-2">
                        {tool.features.map((feature, featureIndex) => (
                          <li key={featureIndex} className="flex items-start">
                            <div className="w-2 h-2 bg-primary rounded-full mt-2 ml-3 flex-shrink-0" />
                            <span className="text-muted-foreground text-sm leading-relaxed">
                              {feature}
                            </span>
                          </li>
                        ))}
                      </ul>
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
            <div className="ai-card p-12 bg-gradient-to-br from-primary/10 to-secondary/5">
              <h2 className="text-3xl md:text-4xl font-bold mb-6">
                ابدأ رحلتك في الأتمتة الذكية
              </h2>
              <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
                استفد من 20% من جهودك لتحقيق 80% من النتائج، واترك الباقي للأتمتة الذكية
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button className="ai-button-primary text-lg px-8 py-4">
                  احجز استشارة مجانية
                  <ArrowRight className="w-5 h-5 mr-2" />
                </Button>
                <Button variant="outline" className="text-lg px-8 py-4">
                  تعرف على المزيد
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Automation;