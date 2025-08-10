import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Mail, Phone, Rocket } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

const Announcement: React.FC = () => {
  const { isRTL } = useLanguage();

  return (
    <section id="announcement" aria-label="AI HUB announcement" className="py-12">
      <div className="container mx-auto px-4">
        <Card className="overflow-hidden">
          <CardContent className="p-0">
            <div className={`grid grid-cols-1 md:grid-cols-2 gap-0 items-stretch ${isRTL ? 'rtl' : ''}`} dir={isRTL ? 'rtl' : 'ltr'}>
              {/* Text */}
              <div className="p-8 flex flex-col justify-center">
                <div className="flex items-center gap-2 text-primary mb-3">
                  <Rocket className="h-5 w-5" />
                  <span className="text-sm font-medium">🚀 قريبًا</span>
                </div>
                <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
                  قريبًا.. من فكرة إلى واقع!
                </h2>
                <p className="text-muted-foreground leading-relaxed mb-3">
                  يسعدني أن أعلن لكم عن قرب إطلاق موقعي الجديد: <strong>AI HUB</strong> — مركز الذكاء الاصطناعي للتدريب والاستشارات.
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  بدأت الفكرة من نقاش بسيط مع أحد الأصدقاء، وكانت الدافع: «ليش ما في موقع عربي يصنّف أدوات الذكاء الاصطناعي بشكل منظم وسهل؟» ومن هنا انطلقت الشرارة 💡. موقع صُمّم ليكون دليلك العملي لاستخدام أدوات الذكاء الاصطناعي في حياتك اليومية وعملك، بأسلوب واضح وبسيط.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                  <div className="ai-card p-4">
                    <p className="text-foreground">✅ شروحات لأفضل أدوات الذكاء الاصطناعي وطريقة استخدامها</p>
                  </div>
                  <div className="ai-card p-4">
                    <p className="text-foreground">✅ تحديثات وأخبار من مصادر موثوقة</p>
                  </div>
                  <div className="ai-card p-4">
                    <p className="text-foreground">✅ تطبيقات عملية في التسويق، ريادة الأعمال، والإنتاجية</p>
                  </div>
                  <div className="ai-card p-4">
                    <p className="text-foreground">✅ تجاربي في الاستشارات والمشاريع</p>
                  </div>
                  <div className="ai-card p-4">
                    <p className="text-foreground">✅ فيديوهات تعليمية وورش قصيرة</p>
                  </div>
                </div>

                <p className="text-foreground font-medium mb-4">
                  💡 هدفنا: نساعدك تختصر الوقت والجهد، وتحقق أقصى استفادة من أدوات الذكاء الاصطناعي.
                </p>

                <div className="flex flex-wrap gap-3">
                  <a href="mailto:info@aihubnm.com">
                    <Button className="ai-button-primary" aria-label="send email">
                      <Mail className="h-4 w-4 mr-2 rtl:ml-2 rtl:mr-0" />
                      تواصل عبر البريد
                    </Button>
                  </a>
                  <a href="tel:+967770336665">
                    <Button variant="outline">
                      <Phone className="h-4 w-4 mr-2 rtl:ml-2 rtl:mr-0" />
                      اتصال مباشر
                    </Button>
                  </a>
                </div>
              </div>

              {/* Image */}
              <div className="relative min-h-[260px] md:min-h-full">
                <img
                  src="/lovable-uploads/126f82b7-43ed-49dd-8a11-d8f3ea8691aa.png"
                  alt="ملصق إعلان AI HUB"
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
};

export default Announcement;
