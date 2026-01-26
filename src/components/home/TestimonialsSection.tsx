import React from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '@/contexts/LanguageContext';
import { Quote, Star, MessageCircle, Building2, GraduationCap, Landmark } from 'lucide-react';

const TestimonialsSection = () => {
  const { isRTL } = useLanguage();

  const testimonials = [
    {
      name: isRTL ? 'م. عبدالرحمن الفران' : 'Eng. Abdulrahman Al-Farran',
      role: isRTL ? 'متدرب - دورة الذكاء الاصطناعي' : 'Trainee - AI Course',
      content: isRTL 
        ? 'شكراً من الأعماق أ. نبيل، هل أعبر عن امتناني بطريقة أكثر إحترافية؟ جاوبوا على الاستاذ نبيل بالذكاء الاصطناعي زيما علمكم.'
        : 'Deep thanks Mr. Nabil, shall I express my gratitude more professionally? Respond to Mr. Nabil with AI as he taught you.',
      avatar: '👨‍💼',
      rating: 5,
      type: 'trainee',
    },
    {
      name: isRTL ? 'متدرب - كاك بنك' : 'Trainee - CAC Bank',
      role: isRTL ? 'دورة توظيف الذكاء الاصطناعي في العمل الإداري' : 'AI in Administrative Work Course',
      content: isRTL 
        ? 'مساء الورد.. تشرفنا بمعرفتك أولا استاذ نبيل والاستفادة من معرفتك الواسعة. الشكر وخالص التحية لك. كانت الدورة قيمة جداً والحرص على إقامتها بالشكل اللائق بكاك بنك.'
        : 'Good evening.. We were honored to know you Mr. Nabil and benefit from your extensive knowledge. Thanks and sincere greetings to you. The course was very valuable.',
      avatar: '🏦',
      rating: 5,
      type: 'institution',
      institution: 'CAC Bank',
    },
    {
      name: isRTL ? 'متدربة - التسويق الرقمي' : 'Trainee - Digital Marketing',
      role: isRTL ? 'دورة التسويق الرقمي بالذكاء الاصطناعي' : 'AI Digital Marketing Course',
      content: isRTL 
        ? 'مساء الخير.. تشرفت بتدريبكم والوقوف أمام هامات تسويقية وسرني كثيراً وكانت فرصة رائعة للتعرف بكم جميعاً.. شكراً لتطبيقاتكم وشكراً لحسن المعاملة.'
        : 'Good evening.. I was honored by your training and standing before marketing experts. It was a great opportunity to meet you all.. Thanks for your applications and good treatment.',
      avatar: '👩‍💼',
      rating: 5,
      type: 'trainee',
    },
    {
      name: isRTL ? 'عبدالجليل بن حيدر' : 'Abduljalil Bin Haider',
      role: isRTL ? 'متدرب - هندسة الأوامر' : 'Trainee - Prompt Engineering',
      content: isRTL 
        ? 'ألف شكر استاذ نبيل على المعلومات القيمة.. كنت طول الوقت تسعى أنه توصل لنا كل معلومة بحرص كبير.. اتعلمنا منك أشياء كثيرة وجزاك الله عنا خير الجزاء.'
        : 'A thousand thanks Mr. Nabil for the valuable information.. You always strived to deliver every piece of information with great care.. We learned many things from you.',
      avatar: '👨‍🎓',
      rating: 5,
      type: 'trainee',
    },
    {
      name: isRTL ? 'متدرب - كاك بنك' : 'Trainee - CAC Bank',
      role: isRTL ? 'دورة الذكاء الاصطناعي للبنوك' : 'AI for Banks Course',
      content: isRTL 
        ? 'مساء الخير والعافية. كانت دورة تدريبية رائعة جداً جداً وإضافة لنا أشياء ممتازة بقيادتك واتمنى أن نلتقي في دورات تدريبية قادمة. تستحق الشكر والتقدير منا.'
        : 'Good evening and wellness. It was a very wonderful training course that added excellent things to us under your leadership. I hope we meet in future training courses.',
      avatar: '🏛️',
      rating: 5,
      type: 'institution',
      institution: 'CAC Bank',
    },
    {
      name: isRTL ? 'متدربة - مشروع مياه سام' : 'Trainee - Sam Water Project',
      role: isRTL ? 'دورة تطبيقات الذكاء الاصطناعي العملية' : 'Practical AI Applications Course',
      content: isRTL 
        ? 'تشرفت بتدريبكم خلال هذا الأسبوع وكانت فرصة رائعة للتعرف بكم جميعاً.. شكراً لتطبيقاتكم كنتوا متميزين في مشاريعكم. جمعتك مباركة.'
        : 'I was honored by your training this week and it was a great opportunity to meet you all.. Thanks for your applications, you were distinguished in your projects.',
      avatar: '💧',
      rating: 5,
      type: 'trainee',
    },
  ];

  const partners = [
    { name: isRTL ? 'كاك بنك' : 'CAC Bank', icon: Landmark },
    { name: isRTL ? 'بنك اليمن الدولي' : 'Yemen International Bank', icon: Building2 },
    { name: isRTL ? 'يمن موبايل' : 'Yemen Mobile', icon: Building2 },
    { name: isRTL ? 'جامعة العلوم والتكنولوجيا' : "UST University", icon: GraduationCap },
    { name: isRTL ? 'المعهد المصرفي' : 'Banking Institute', icon: Landmark },
    { name: isRTL ? 'الجامعة الإماراتية' : 'Emirates University', icon: GraduationCap },
  ];

  return (
    <section className="py-16 bg-muted/30">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-4">
            <MessageCircle className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium text-primary">
              {isRTL ? 'آراء المتدربين' : 'Trainee Testimonials'}
            </span>
          </div>
          <h2 className="heading-lg mb-4">
            {isRTL ? 'ماذا يقول المتدربون والمؤسسات الشريكة' : 'What Trainees & Partners Say'}
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            {isRTL 
              ? 'شهادات حقيقية من متدربين ومؤسسات استفادوا من برامجنا التدريبية في الذكاء الاصطناعي'
              : 'Real testimonials from trainees and institutions who benefited from our AI training programs'
            }
          </p>
        </div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto mb-16">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className={`relative bg-card border rounded-2xl p-6 hover:shadow-xl hover:shadow-primary/5 transition-all duration-300 ${
                testimonial.type === 'institution' 
                  ? 'border-primary/30 bg-gradient-to-br from-primary/5 to-transparent' 
                  : 'border-border/50 hover:border-primary/30'
              }`}
            >
              {/* Institution Badge */}
              {testimonial.type === 'institution' && testimonial.institution && (
                <div className="absolute -top-3 right-4 px-3 py-1 bg-primary text-primary-foreground text-xs font-medium rounded-full">
                  {testimonial.institution}
                </div>
              )}

              {/* Quote Icon */}
              <div className="mb-4">
                <Quote className="h-8 w-8 text-primary/30" />
              </div>
              
              {/* Content */}
              <p className="text-foreground mb-6 leading-relaxed text-sm">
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
                <div className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl ${
                  testimonial.type === 'institution' 
                    ? 'bg-primary/20' 
                    : 'bg-primary/10'
                }`}>
                  {testimonial.avatar}
                </div>
                <div>
                  <h4 className="font-semibold text-foreground text-sm">{testimonial.name}</h4>
                  <p className="text-xs text-muted-foreground">{testimonial.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Partners Logos */}
        <div className="text-center">
          <h3 className="text-lg font-semibold text-muted-foreground mb-8">
            {isRTL ? 'شركاء النجاح والمؤسسات المتعاونة' : 'Success Partners & Collaborating Institutions'}
          </h3>
          <div className="flex flex-wrap justify-center gap-4">
            {partners.map((partner, index) => {
              const IconComponent = partner.icon;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  className="bg-card border border-border/50 rounded-xl px-5 py-3 flex items-center gap-3 hover:shadow-lg hover:border-primary/30 transition-all"
                >
                  <IconComponent className="h-5 w-5 text-primary" />
                  <span className="text-sm font-medium text-muted-foreground">{partner.name}</span>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
