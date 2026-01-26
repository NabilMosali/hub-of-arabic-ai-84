import React, { useEffect, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { useLanguage } from '@/contexts/LanguageContext';
import { 
  Rocket, Users, Building2, GraduationCap, Award, Calendar, 
  Target, TrendingUp, Briefcase, BookOpen, Presentation, Globe,
  CheckCircle, ArrowRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

// Animated Counter Component
const AnimatedCounter = ({ end, duration = 2, suffix = '' }: { end: number; duration?: number; suffix?: string }) => {
  const [count, setCount] = useState(0);
  const ref = React.useRef(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (isInView) {
      let startTime: number;
      const animate = (currentTime: number) => {
        if (!startTime) startTime = currentTime;
        const progress = Math.min((currentTime - startTime) / (duration * 1000), 1);
        setCount(Math.floor(progress * end));
        if (progress < 1) {
          requestAnimationFrame(animate);
        }
      };
      requestAnimationFrame(animate);
    }
  }, [isInView, end, duration]);

  return <span ref={ref}>{count}{suffix}</span>;
};

const Impact2025 = () => {
  const { isRTL } = useLanguage();

  const stats = [
    { number: 5000, suffix: '+', label: isRTL ? 'متدرب' : 'Trainees', icon: Users },
    { number: 15, suffix: '+', label: isRTL ? 'سنة خبرة' : 'Years Experience', icon: Award },
    { number: 50, suffix: '+', label: isRTL ? 'مؤسسة شريكة' : 'Partner Institutions', icon: Building2 },
    { number: 100, suffix: '+', label: isRTL ? 'ورشة عمل' : 'Workshops', icon: Presentation },
  ];

  const strategicAchievements = [
    {
      title: isRTL ? 'استشارات التحول الرقمي للبنوك' : 'Digital Transformation Consulting for Banks',
      description: isRTL 
        ? 'قدمنا استشارات متخصصة لعدة بنوك يمنية لتبني حلول الذكاء الاصطناعي'
        : 'Provided specialized consulting for several Yemeni banks to adopt AI solutions',
      icon: Building2,
      date: '2025',
    },
    {
      title: isRTL ? 'برنامج تدريب الجامعات' : 'University Training Program',
      description: isRTL 
        ? 'تدريب أكثر من 500 طالب وأستاذ جامعي على تقنيات الذكاء الاصطناعي'
        : 'Trained over 500 students and professors on AI technologies',
      icon: GraduationCap,
      date: '2025',
    },
    {
      title: isRTL ? 'إطلاق منصة AI HUB' : 'Launch of AI HUB Platform',
      description: isRTL 
        ? 'إطلاق أول منصة عربية متكاملة لأدوات وموارد الذكاء الاصطناعي'
        : 'Launch of the first comprehensive Arabic platform for AI tools and resources',
      icon: Globe,
      date: '2025',
    },
  ];

  const timeline = [
    {
      month: isRTL ? 'يناير' : 'January',
      events: [
        isRTL ? 'ورشة عمل الذكاء الاصطناعي للتسويق - جامعة صنعاء' : 'AI Marketing Workshop - Sana\'a University',
        isRTL ? 'استشارات لبنك اليمن الدولي' : 'Consulting for Yemen International Bank'
      ]
    },
    {
      month: isRTL ? 'فبراير' : 'February',
      events: [
        isRTL ? 'دورة ChatGPT للمعلمين - 3 أسابيع' : 'ChatGPT for Teachers Course - 3 weeks',
        isRTL ? 'مؤتمر التحول الرقمي - عدن' : 'Digital Transformation Conference - Aden'
      ]
    },
    {
      month: isRTL ? 'مارس' : 'March',
      events: [
        isRTL ? 'برنامج تدريب المدربين TOT' : 'Train the Trainers (TOT) Program',
        isRTL ? 'ورشة الذكاء الاصطناعي في الأعمال' : 'AI in Business Workshop'
      ]
    },
    {
      month: isRTL ? 'أبريل' : 'April',
      events: [
        isRTL ? 'تدريب موظفي وزارة التعليم' : 'Ministry of Education Staff Training',
        isRTL ? 'إطلاق مكتبة البرومبتات العربية' : 'Launch of Arabic Prompts Library'
      ]
    },
    {
      month: isRTL ? 'مايو' : 'May',
      events: [
        isRTL ? 'ورشة الذكاء الاصطناعي للتصميم' : 'AI for Design Workshop',
        isRTL ? 'شراكة مع المعهد التقني العالي' : 'Partnership with Higher Technical Institute'
      ]
    },
    {
      month: isRTL ? 'يونيو' : 'June',
      events: [
        isRTL ? 'دورة الأتمتة الذكية للشركات' : 'Smart Automation Course for Businesses',
        isRTL ? 'ندوة مستقبل العمل والذكاء الاصطناعي' : 'Future of Work and AI Seminar'
      ]
    },
  ];

  const partners = [
    { name: 'Yemen International Bank', logo: '🏦' },
    { name: 'Sana\'a University', logo: '🎓' },
    { name: 'Ministry of Education', logo: '🏛️' },
    { name: 'Yemen Mobile', logo: '📱' },
    { name: 'CAC Bank', logo: '🏦' },
    { name: 'Technical Institute', logo: '🔧' },
    { name: 'Aden University', logo: '🎓' },
    { name: 'Yemen Airways', logo: '✈️' },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-background to-secondary/20" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiMyMDIwMjAiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />
        
        <div className="container mx-auto px-4 relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center max-w-4xl mx-auto"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
              <Rocket className="h-5 w-5 text-primary" />
              <span className="text-sm font-semibold text-primary">2025</span>
            </div>
            
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 bg-gradient-to-r from-primary via-purple-500 to-secondary bg-clip-text text-transparent">
              {isRTL ? 'تحويل الذكاء الاصطناعي إلى ممارسة' : 'Turning AI into Practice'}
            </h1>
            
            <p className="text-xl text-muted-foreground mb-10">
              {isRTL 
                ? 'ملخص إنجازاتنا وتأثيرنا في عام 2025 - من الاستشارات إلى التدريب إلى التحول الرقمي'
                : 'Summary of our achievements and impact in 2025 - from consulting to training to digital transformation'
              }
            </p>
          </motion.div>

          {/* Animated Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto mt-12">
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="bg-card/80 backdrop-blur-sm border border-border/50 rounded-2xl p-6 text-center"
              >
                <stat.icon className="h-8 w-8 text-primary mx-auto mb-3" />
                <div className="text-3xl md:text-4xl font-bold text-primary mb-2">
                  <AnimatedCounter end={stat.number} suffix={stat.suffix} />
                </div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Strategic Achievements */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-4">
              <Target className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-primary">
                {isRTL ? 'الإنجازات الاستراتيجية' : 'Strategic Achievements'}
              </span>
            </div>
            <h2 className="heading-lg mb-4">
              {isRTL ? 'أبرز إنجازات 2025' : 'Key 2025 Achievements'}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {strategicAchievements.map((achievement, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="bg-card border border-border/50 rounded-2xl p-6 hover:shadow-xl hover:shadow-primary/10 hover:border-primary/30 transition-all duration-300"
              >
                <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center mb-4">
                  <achievement.icon className="h-7 w-7 text-primary" />
                </div>
                <span className="text-xs text-primary font-medium">{achievement.date}</span>
                <h3 className="text-lg font-semibold mt-2 mb-3">{achievement.title}</h3>
                <p className="text-muted-foreground text-sm">{achievement.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Timeline */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-4">
              <Calendar className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-primary">
                {isRTL ? 'الجدول الزمني' : 'Timeline'}
              </span>
            </div>
            <h2 className="heading-lg mb-4">
              {isRTL ? 'رحلة 2025' : '2025 Journey'}
            </h2>
          </div>

          <div className="max-w-4xl mx-auto">
            <div className="relative">
              {/* Timeline Line */}
              <div className="absolute left-1/2 transform -translate-x-1/2 w-1 h-full bg-gradient-to-b from-primary via-purple-500 to-secondary rounded-full" />
              
              {timeline.map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: index % 2 === 0 ? -50 : 50 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className={`relative flex items-center mb-8 ${index % 2 === 0 ? 'flex-row' : 'flex-row-reverse'}`}
                >
                  <div className={`w-5/12 ${index % 2 === 0 ? 'text-right pr-8' : 'text-left pl-8'}`}>
                    <div className="bg-card border border-border/50 rounded-xl p-4 hover:shadow-lg hover:border-primary/30 transition-all">
                      <h3 className="font-bold text-primary mb-2">{item.month}</h3>
                      <ul className="space-y-2">
                        {item.events.map((event, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                            <CheckCircle className={`h-4 w-4 text-green-500 mt-0.5 flex-shrink-0 ${index % 2 === 0 ? 'order-last' : ''}`} />
                            <span>{event}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  
                  {/* Center dot */}
                  <div className="absolute left-1/2 transform -translate-x-1/2 w-4 h-4 bg-primary rounded-full border-4 border-background shadow-lg" />
                  
                  <div className="w-5/12" />
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Partners Section */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-4">
              <Building2 className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-primary">
                {isRTL ? 'شركاء النجاح' : 'Success Partners'}
              </span>
            </div>
            <h2 className="heading-lg mb-4">
              {isRTL ? 'المؤسسات الشريكة' : 'Partner Institutions'}
            </h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
            {partners.map((partner, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                className="bg-card border border-border/50 rounded-xl p-6 text-center hover:shadow-lg hover:border-primary/30 transition-all"
              >
                <div className="text-4xl mb-3">{partner.logo}</div>
                <p className="text-sm font-medium text-muted-foreground">{partner.name}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center bg-gradient-to-br from-primary/10 to-secondary/10 rounded-3xl p-10 border border-primary/20">
            <h2 className="heading-md mb-4">
              {isRTL ? 'هل تريد أن تكون جزءاً من رحلة 2026؟' : 'Want to be part of the 2026 journey?'}
            </h2>
            <p className="text-muted-foreground mb-8">
              {isRTL 
                ? 'تواصل معنا للاستشارات والتدريب وحلول الذكاء الاصطناعي'
                : 'Contact us for consulting, training, and AI solutions'
              }
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/contact">
                <Button className="ai-button-primary group">
                  {isRTL ? 'تواصل معنا' : 'Contact Us'}
                  <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Link to="/portfolio">
                <Button variant="outline" className="border-primary/50 hover:bg-primary/10">
                  {isRTL ? 'عرض Portfolio' : 'View Portfolio'}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Impact2025;
