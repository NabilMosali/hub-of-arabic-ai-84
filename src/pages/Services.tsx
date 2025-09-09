import React from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { ArrowRight, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

const Services = () => {
  const { t, isRTL } = useLanguage();

  const services = [
    {
      id: 'strategy',
      title: 'تطوير استراتيجية للذكاء الاصطناعي',
      icon: '📋',
      description: 'يساعد المركز العربي للذكاء الاصطناعي AI HUB الشركات في وضع استراتيجيات شاملة للذكاء الاصطناعي، متضمنة تحديد الأهداف الرئيسية، وتحليل السوق، وتقييم البنية التحتية التقنية. نقدم استشارات متخصصة لتحديد الفرص التكنولوجية وتقديم خارطة طريق لتحقيق النجاح. نهدف إلى تعزيز الكفاءة التنافسية للشركات وتمكينها من الاستفادة القصوى من إمكانيات الذكاء الاصطناعي.',
      features: [
        'تحديد الأهداف الرئيسية للذكاء الاصطناعي',
        'تحليل السوق والمنافسين',
        'تقييم البنية التحتية التقنية',
        'وضع خارطة طريق للتنفيذ',
        'تحديد الفرص التكنولوجية'
      ]
    },
    {
      id: 'data-analysis',
      title: 'تحليل وتجميع البيانات وتحضيرها',
      icon: '📊',
      description: 'يوفر المركز العربي للذكاء الاصطناعي AI HUB خدمات متقدمة لتحليل وتجميع وتحضير البيانات لضمان جاهزيتها لتطبيقات الذكاء الاصطناعي. تشمل خدماتنا تنظيف البيانات، تحويلها، وتحليلها لاستخراج الأنماط والمعلومات القيمة. نهدف إلى تحسين دقة وكفاءة نماذج الذكاء الاصطناعي من خلال توفير بيانات نظيفة ومهيأة بشكل صحيح.',
      features: [
        'تنظيف وتحويل البيانات',
        'استخراج الأنماط والمعلومات القيمة',
        'ضمان جودة البيانات',
        'تحضير البيانات لنماذج الذكاء الاصطناعي',
        'تحليل البيانات المتقدم'
      ]
    },
    {
      id: 'ai-models',
      title: 'اختيار وتنفيذ نماذج الذكاء الاصطناعي',
      icon: '🤖',
      description: 'يساعد المركز العربي للذكاء الاصطناعي AI HUB الشركات في اختيار النماذج الأكثر ملاءمة لتحقيق أهدافها، ونقوم بتنفيذها لضمان الأداء الأمثل. تشمل خدماتنا تقييم النماذج المختلفة، اختبارها، وتحسينها لتحقيق أفضل النتائج. نسعى لتوفير حلول مخصصة تلبي احتياجات العملاء بدقة وفعالية.',
      features: [
        'تقييم واختيار النماذج المناسبة',
        'تحسين أداء النماذج',
        'اختبار وتطوير النماذج',
        'تخصيص الحلول حسب الاحتياجات',
        'ضمان الأداء الأمثل'
      ]
    },
    {
      id: 'risk-assessment',
      title: 'تقييم المخاطر ومراقبة نماذج الذكاء الاصطناعي',
      icon: '🛡️',
      description: 'يوفر المركز العربي للذكاء الاصطناعي AI HUB خدمات شاملة لتقييم المخاطر المرتبطة بنماذج الذكاء الاصطناعي ومراقبة أدائها. نستخدم تقنيات متقدمة لتحليل المخاطر المحتملة وضمان التزام النماذج بالمعايير الأخلاقية والتنظيمية. نهدف إلى تحسين الثقة والأمان في استخدام الذكاء الاصطناعي عبر إجراءات مراقبة دقيقة ومستدامة.',
      features: [
        'تحليل المخاطر المحتملة',
        'مراقبة أداء النماذج',
        'ضمان الالتزام بالمعايير الأخلاقية',
        'تطبيق إجراءات الأمان',
        'المراقبة المستمرة والتحسين'
      ]
    },
    {
      id: 'team-building',
      title: 'بناء فريق من خبراء الذكاء الاصطناعي',
      icon: '👥',
      description: 'يقدم المركز العربي للذكاء الاصطناعي AI HUB استشارات لتكوين فرق متخصصة من خبراء الذكاء الاصطناعي، تشمل تقييم المهارات المطلوبة، توفير التدريب اللازم، وتقديم الدعم الفني. نساعد الشركات في بناء فرق قادرة على تطوير وتنفيذ حلول مبتكرة، مما يساهم في تحقيق النمو والتطور المستدام.',
      features: [
        'تقييم المهارات المطلوبة',
        'توفير التدريب المتخصص',
        'تقديم الدعم الفني',
        'بناء فرق متخصصة',
        'ضمان النمو المستدام'
      ]
    },
    {
      id: 'nlp',
      title: 'خدمات معالجة اللغة الطبيعية (NLP)',
      icon: '💬',
      description: 'يوفر المركز العربي للذكاء الاصطناعي AI HUB حلولاً متقدمة في مجال معالجة اللغة الطبيعية (NLP) لتحليل وفهم البيانات اللغوية. تشمل خدماتنا تطوير تطبيقات تعتمد على NLP لتحسين التفاعل مع العملاء، تحليل النصوص، واستخراج المعلومات. نهدف إلى تحسين تجربة المستخدم وزيادة الكفاءة التشغيلية عبر تقنيات اللغة الطبيعية.',
      features: [
        'تطوير تطبيقات معالجة اللغة',
        'تحليل النصوص المتقدم',
        'استخراج المعلومات الذكي',
        'تحسين التفاعل مع العملاء',
        'دعم اللغة العربية المتخصص'
      ]
    },
    {
      id: 'chatbots',
      title: 'تطوير المحادثة الآلية',
      icon: '🤖',
      description: 'يقدم المركز العربي للذكاء الاصطناعي AI HUB خدمات تطوير أنظمة المحادثة الآلية لتحسين تجربة العملاء وتعزيز الكفاءة التشغيلية. تشمل خدماتنا تصميم وتنفيذ حلول تعتمد على الذكاء الاصطناعي لتقديم دعم فوري وتفاعلي للعملاء. نسعى لإنشاء تجارب محادثة طبيعية وفعالة تلبي احتياجات العملاء بمرونة ودقة.',
      features: [
        'تصميم روبوتات المحادثة الذكية',
        'دعم العملاء التفاعلي',
        'تجارب محادثة طبيعية',
        'الدعم الفوري للعملاء',
        'التكامل مع الأنظمة الموجودة'
      ]
    },
    {
      id: 'ai-ethics',
      title: 'خدمات أخلاقيات الذكاء الاصطناعي وحوكمته',
      icon: '⚖️',
      description: 'يوفر المركز العربي للذكاء الاصطناعي AI HUB استشارات لضمان التزام نماذج الذكاء الاصطناعي بالمعايير الأخلاقية والسياسات الحوكمة. نساعد الشركات في تطوير سياسات وإجراءات لضمان الاستخدام المسؤول والآمن للذكاء الاصطناعي.',
      features: [
        'تطوير سياسات الأخلاقيات',
        'ضمان الاستخدام المسؤول',
        'تطبيق معايير الحوكمة',
        'إجراءات الامتثال',
        'الاستشارات الأخلاقية المتخصصة'
      ]
    }
  ];

  return (
    <div className="min-h-screen pt-20">
      {/* Hero Section */}
      <section className="py-16 bg-gradient-to-br from-primary/5 to-secondary/5">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="heading-xl mb-6">
              {isRTL ? 'خدمات مركز الذكاء الاصطناعي الاستشارية' : 'AI Center Consulting Services'}
            </h1>
            <p className="text-muted-foreground text-lg leading-relaxed mb-8">
              {isRTL 
                ? 'يقدم المركز العربي للذكاء الاصطناعي AI HUB خدمات استشارية في تقنية الذكاء الاصطناعي على تحسين أداء شركتكم ومؤسساتكم وتعزيز قابليتها للتوسع وقدرتها التنافسية عن طريق تمكين أحدث تقنيات الذكاء الاصطناعي، بدءًا من وضع الاستراتيجيات وصولًا إلى تنفيذ الحلول باحترافية فائقة.'
                : 'AI HUB provides AI technology consulting services to improve your company\'s performance and enhance its scalability and competitiveness through the latest AI technologies, from strategy development to professional solution implementation.'
              }
            </p>
            <Link to="/contact">
              <Button className="ai-button-primary text-lg px-8 py-4 group">
                {isRTL ? 'احصل على استشارة مجانية' : 'Get Free Consultation'}
                <ArrowRight className="w-5 h-5 ml-2 rtl:mr-2 rtl:ml-0 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform duration-200" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="space-y-16">
            {services.map((service, index) => (
              <div 
                key={service.id}
                className={`max-w-6xl mx-auto ${index % 2 === 0 ? '' : 'bg-muted/30 rounded-3xl p-8'}`}
              >
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                  <div className={`${index % 2 === 1 ? 'lg:order-2' : ''}`}>
                    <div className="flex items-center gap-4 mb-6">
                      <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center text-3xl">
                        {service.icon}
                      </div>
                      <h2 className="heading-lg text-primary">
                        {service.title}
                      </h2>
                    </div>
                    <p className="text-muted-foreground leading-relaxed mb-6">
                      {service.description}
                    </p>
                    <Link to="/contact">
                      <Button variant="outline" className="group">
                        {isRTL ? 'طلب هذه الخدمة' : 'Request This Service'}
                        <ArrowRight className="w-4 h-4 ml-2 rtl:mr-2 rtl:ml-0 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform duration-200" />
                      </Button>
                    </Link>
                  </div>
                  
                  <div className={`${index % 2 === 1 ? 'lg:order-1' : ''}`}>
                    <div className="ai-card p-6">
                      <h3 className="font-semibold text-foreground mb-4">
                        {isRTL ? 'ما نقدمه:' : 'What We Offer:'}
                      </h3>
                      <ul className="space-y-3">
                        {service.features.map((feature, featureIndex) => (
                          <li key={featureIndex} className="flex items-start gap-3">
                            <CheckCircle className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                            <span className="text-muted-foreground">{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-primary/5">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="heading-lg mb-6">
              {isRTL ? 'جاهز لتحويل مؤسستك بالذكاء الاصطناعي؟' : 'Ready to Transform Your Organization with AI?'}
            </h2>
            <p className="text-muted-foreground text-lg mb-8">
              {isRTL 
                ? 'ابدأ رحلتك نحو المستقبل الذكي مع فريق خبرائنا المتخصصين'
                : 'Start your journey towards an intelligent future with our specialized expert team'
              }
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/contact">
                <Button className="ai-button-primary text-lg px-8 py-4 group">
                  {isRTL ? 'تواصل معنا اليوم' : 'Contact Us Today'}
                  <ArrowRight className="w-5 h-5 ml-2 rtl:mr-2 rtl:ml-0 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform duration-200" />
                </Button>
              </Link>
              <Link to="/about">
                <Button variant="outline" className="text-lg px-8 py-4 group">
                  {isRTL ? 'تعرف علينا أكثر' : 'Learn More About Us'}
                  <ArrowRight className="w-5 h-5 ml-2 rtl:mr-2 rtl:ml-0 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform duration-200" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Services;