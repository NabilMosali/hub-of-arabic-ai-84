import React from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '@/contexts/LanguageContext';
import { Quote, Star } from 'lucide-react';

const TestimonialsSection = () => {
  const { isRTL } = useLanguage();

  const testimonials = [
    {
      name: isRTL ? 'د. أحمد الحميدي' : 'Dr. Ahmed Al-Humaidi',
      role: isRTL ? 'مدير التطوير - بنك اليمن الدولي' : 'Development Director - Yemen International Bank',
      content: isRTL 
        ? 'استفادنا كثيراً من استشارات مركز الذكاء الاصطناعي في تطوير خدماتنا الرقمية. فريق محترف ومتمكن من أحدث التقنيات.'
        : 'We greatly benefited from AI Hub\'s consulting in developing our digital services. A professional team skilled in the latest technologies.',
      avatar: '👨‍💼',
      rating: 5,
    },
    {
      name: isRTL ? 'أ. سارة العمري' : 'Ms. Sarah Al-Omari',
      role: isRTL ? 'أستاذة جامعية - جامعة صنعاء' : 'University Professor - Sana\'a University',
      content: isRTL 
        ? 'دورة ChatGPT للمعلمين غيرت طريقة تدريسي بالكامل. المحتوى عملي ومباشر والتطبيقات مفيدة جداً.'
        : 'The ChatGPT for Teachers course completely changed my teaching method. The content is practical and the applications are very useful.',
      avatar: '👩‍🏫',
      rating: 5,
    },
    {
      name: isRTL ? 'م. خالد المقطري' : 'Eng. Khaled Al-Maqtari',
      role: isRTL ? 'مدير تقنية المعلومات - شركة يمن موبايل' : 'IT Director - Yemen Mobile',
      content: isRTL 
        ? 'التدريب على الأتمتة والذكاء الاصطناعي ساعدنا في تحسين كفاءة العمليات بنسبة 40%. نتائج ملموسة وقابلة للقياس.'
        : 'AI and automation training helped us improve operational efficiency by 40%. Tangible and measurable results.',
      avatar: '👨‍💻',
      rating: 5,
    },
    {
      name: isRTL ? 'أ. نورا الصبري' : 'Ms. Noura Al-Sabri',
      role: isRTL ? 'مديرة التسويق - مجموعة هائل سعيد' : 'Marketing Director - Hayel Saeed Group',
      content: isRTL 
        ? 'ورشة التسويق بالذكاء الاصطناعي كانت نقلة نوعية لفريقنا. تعلمنا أدوات عملية نستخدمها يومياً الآن.'
        : 'The AI Marketing workshop was a game-changer for our team. We learned practical tools we now use daily.',
      avatar: '👩‍💼',
      rating: 5,
    },
  ];

  const partners = [
    { name: 'Yemen International Bank', logo: '🏦' },
    { name: 'Sana\'a University', logo: '🎓' },
    { name: 'Yemen Mobile', logo: '📱' },
    { name: 'CAC Bank', logo: '🏛️' },
    { name: 'Ministry of Education', logo: '📚' },
    { name: 'Aden University', logo: '🎓' },
  ];

  return (
    <section className="py-16 bg-muted/30">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-4">
            <Quote className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium text-primary">
              {isRTL ? 'آراء العملاء' : 'Client Testimonials'}
            </span>
          </div>
          <h2 className="heading-lg mb-4">
            {isRTL ? 'ماذا يقول عملاؤنا' : 'What Our Clients Say'}
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            {isRTL 
              ? 'شهادات حقيقية من مؤسسات وأفراد استفادوا من خدماتنا'
              : 'Real testimonials from institutions and individuals who benefited from our services'
            }
          </p>
        </div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto mb-16">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="bg-card border border-border/50 rounded-2xl p-6 hover:shadow-xl hover:shadow-primary/5 hover:border-primary/30 transition-all duration-300"
            >
              {/* Quote Icon */}
              <div className="mb-4">
                <Quote className="h-8 w-8 text-primary/30" />
              </div>
              
              {/* Content */}
              <p className="text-foreground mb-6 leading-relaxed">
                "{testimonial.content}"
              </p>
              
              {/* Rating */}
              <div className="flex items-center gap-1 mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-yellow-500 text-yellow-500" />
                ))}
              </div>
              
              {/* Author */}
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-2xl">
                  {testimonial.avatar}
                </div>
                <div>
                  <h4 className="font-semibold text-foreground">{testimonial.name}</h4>
                  <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Partners Logos */}
        <div className="text-center">
          <h3 className="text-lg font-semibold text-muted-foreground mb-8">
            {isRTL ? 'شركاؤنا ومؤسساتنا' : 'Our Partners & Institutions'}
          </h3>
          <div className="flex flex-wrap justify-center gap-6">
            {partners.map((partner, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                className="bg-card border border-border/50 rounded-xl px-6 py-4 flex items-center gap-3 hover:shadow-lg hover:border-primary/30 transition-all"
              >
                <span className="text-2xl">{partner.logo}</span>
                <span className="text-sm font-medium text-muted-foreground">{partner.name}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
