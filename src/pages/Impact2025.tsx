import React, { useEffect, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { useLanguage } from '@/contexts/LanguageContext';
import { 
  Rocket, Users, Building2, GraduationCap, Award, Calendar, 
  Target, TrendingUp, Briefcase, BookOpen, Presentation, Globe,
  CheckCircle, ArrowRight, Landmark, Stethoscope, ShoppingBag,
  Building, Laptop, Phone, Mail, Banknote, Lightbulb, Play
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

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
    { number: 1000, suffix: '+', label: isRTL ? 'متدرب في 2025' : 'Trainees in 2025', icon: Users },
    { number: 37, suffix: '+', label: isRTL ? 'جهة ومؤسسة' : 'Institutions', icon: Building2 },
    { number: 15, suffix: '+', label: isRTL ? 'سنة خبرة' : 'Years Experience', icon: Award },
    { number: 50, suffix: '+', label: isRTL ? 'ورشة ودورة' : 'Workshops & Courses', icon: Presentation },
  ];

  const strategicAchievements = [
    {
      title: isRTL ? 'إطلاق منصة AI HUB' : 'Launch of AI HUB Platform',
      description: isRTL 
        ? 'منصة متخصصة في التدريب والاستشارات والمحتوى العلمي والتطبيقي وهندسة الأوامر والـ AI Agents'
        : 'Platform specialized in training, consulting, scientific content, prompt engineering and AI Agents',
      icon: Globe,
    },
    {
      title: isRTL ? 'مشروع مياه مدينة سام' : 'Sam City Water Project',
      description: isRTL 
        ? 'تدريب 50 متدرب ومتدربة على تطبيقات الذكاء الاصطناعي عملياً'
        : 'Training 50 trainees on practical AI applications',
      icon: Target,
    },
    {
      title: isRTL ? 'سمنار رسالة الماجستير' : 'Master\'s Thesis Seminar',
      description: isRTL 
        ? 'الذكاء الاصطناعي وتطبيقاته المتقدمة 🎓'
        : 'AI and its Advanced Applications 🎓',
      icon: GraduationCap,
    },
  ];

  const universities = [
    { name: isRTL ? 'جامعة العلوم والتكنولوجيا' : 'University of Science & Technology', icon: '🎓' },
    { name: isRTL ? 'الجامعة الإماراتية' : 'Emirates University', icon: '🎓' },
    { name: isRTL ? 'جامعة الجيل الجديد' : 'New Generation University', icon: '🎓' },
  ];

  const partnerCategories = [
    {
      title: isRTL ? 'مؤسسات وريادة أعمال' : 'Business & Entrepreneurship',
      icon: Briefcase,
      partners: [
        'نادي الأعمال اليمني',
        'SMEPS',
        'مؤسسة ريادة',
        'إبداع الريادة',
        'أسبوع ريادة الأعمال',
        'SPEAKUP',
        'فلوسك – الكريمي'
      ]
    },
    {
      title: isRTL ? 'مراكز ومعاهد تدريب' : 'Training Centers & Institutes',
      icon: BookOpen,
      partners: [
        'الأكاديمية اليمنية للدراسات العليا',
        'معهد جراد',
        'مركز القادة للتدريب والاستشارات',
        'الأمل هوب',
        'نادي نهج الذكاء الاصطناعي',
        'مركز الفتيات',
        'أكاديمية بصمة وعي',
        'زاد المعرفة'
      ]
    },
    {
      title: isRTL ? 'بنوك ومعاهد مصرفية' : 'Banks & Banking Institutes',
      icon: Banknote,
      partners: [
        'المعهد المصرفي',
        'بنك اليمن والكويت',
        'البنك التجاري',
        'بنك اليمن والخليج',
        'بنك التضامن',
        'بنك اليمن الدولي',
        'كاك بنك',
        'بنك الإنشاء والتعمير'
      ]
    },
    {
      title: isRTL ? 'شركات ومؤسسات' : 'Companies & Organizations',
      icon: Building,
      partners: [
        'يمن موبايل',
        'شركة سويد',
        'القطرية للتأمين',
        'الشركة الإسلامية للتأمين',
        'APEX',
        'الهيئة العليا للتكنولوجيا والابتكار'
      ]
    },
    {
      title: isRTL ? 'مستشفيات ومختبرات' : 'Hospitals & Labs',
      icon: Stethoscope,
      partners: [
        'مستشفى جامعة العلوم والتكنولوجيا',
        'مختبرات الرزاي',
        'مختبرات العولقي',
        'مختبرات نيولاب'
      ]
    },
    {
      title: isRTL ? 'مجموعات تجارية' : 'Commercial Groups',
      icon: ShoppingBag,
      partners: [
        'مجمع الشلال التجاري',
        'فندق شهران',
        'مجموعة الرويشان',
        'مجموعة العالمية',
        'هرتز يمن'
      ]
    }
  ];

  const oneDayWorkshops = [
    { title: isRTL ? 'ريادة الأعمال باستخدام الذكاء الاصطناعي' : 'Entrepreneurship with AI', count: 2 },
    { title: isRTL ? 'إدارة المشاريع الصغيرة باستخدام الذكاء الاصطناعي' : 'Small Project Management with AI', count: 5 },
    { title: isRTL ? 'إدارة المشاريع باستخدام الذكاء الاصطناعي' : 'Project Management with AI', count: 6 },
    { title: isRTL ? 'توظيف الذكاء الاصطناعي لسيدات الأعمال' : 'AI for Women Entrepreneurs', count: 1 },
    { title: isRTL ? 'الذكاء الاصطناعي في البحث العلمي' : 'AI in Scientific Research', count: 4 },
    { title: isRTL ? 'دور الذكاء الاصطناعي في تطوير الموارد البشرية' : 'AI in HR Development', count: 6 },
    { title: isRTL ? 'التخطيط الاستراتيجي باستخدام الذكاء الاصطناعي' : 'Strategic Planning with AI', count: 3 },
    { title: isRTL ? 'الاستراتيجيات الحديثة في التسويق الرقمي' : 'Modern Digital Marketing Strategies', count: 2 },
    { title: isRTL ? 'الذكاء الاصطناعي في العمل الإداري' : 'AI in Administrative Work', count: 3 },
    { title: isRTL ? 'التدريب في عصر الذكاء الاصطناعي' : 'Training in the AI Era', count: 1 },
    { title: isRTL ? 'تحليل البيانات بالذكاء الاصطناعي' : 'Data Analysis with AI', count: 1 },
    { title: isRTL ? 'تعزيز الإنتاجية والكفاءة' : 'Productivity & Efficiency Enhancement', count: 1 },
    { title: isRTL ? 'إدارة الأعمال الحديثة بالذكاء الاصطناعي' : 'Modern Business Management with AI', count: 1 },
    { title: isRTL ? 'الذكاء الاصطناعي للمطورين' : 'AI for Developers', count: 1 },
    { title: isRTL ? 'تحليل وتصميم النظم بالذكاء الاصطناعي' : 'System Analysis & Design with AI', count: 1 },
    { title: isRTL ? 'الذكاء الاصطناعي في التعليم الطبي – AI Agents' : 'AI in Medical Education – AI Agents', count: 1 },
    { title: isRTL ? 'الأتمتة' : 'Automation', count: 1 },
  ];

  const specializedCourses = [
    { 
      title: isRTL ? 'هندسة الأوامر' : 'Prompt Engineering',
      duration: isRTL ? '3 أيام' : '3 Days',
      inPerson: 5,
      online: 6
    },
    { 
      title: isRTL ? 'التسويق الرقمي باستخدام الذكاء الاصطناعي' : 'Digital Marketing with AI',
      duration: isRTL ? 'أسبوع' : '1 Week',
      inPerson: 18,
      online: 10
    },
    { 
      title: isRTL ? 'التسويق الرقمي والتصميم الإبداعي بالذكاء الاصطناعي' : 'Digital Marketing & Creative Design with AI',
      duration: isRTL ? '8 أيام' : '8 Days',
      inPerson: 9,
      online: 8
    },
    { 
      title: isRTL ? 'صناعة المحتوى بالذكاء الاصطناعي' : 'Content Creation with AI',
      duration: isRTL ? '5 أيام' : '5 Days',
      inPerson: 3,
      online: 0
    },
    { 
      title: isRTL ? 'إدارة المشاريع بالذكاء الاصطناعي' : 'Project Management with AI',
      duration: isRTL ? '10 أيام' : '10 Days',
      inPerson: 5,
      online: 0
    },
    { 
      title: isRTL ? 'الذكاء الاصطناعي في العمل الإداري' : 'AI in Administrative Work',
      duration: isRTL ? '6 أيام' : '6 Days',
      inPerson: 8,
      online: 0
    },
    { 
      title: isRTL ? 'الذكاء الاصطناعي في البحث العلمي' : 'AI in Scientific Research',
      duration: isRTL ? '10 أيام' : '10 Days',
      inPerson: 2,
      online: 0
    },
    { 
      title: isRTL ? 'الذكاء الاصطناعي في التعليم الطبي' : 'AI in Medical Education',
      duration: isRTL ? 'أسبوع' : '1 Week',
      inPerson: 1,
      online: 0
    },
    { 
      title: isRTL ? 'تقنيات المستقبل' : 'Future Technologies',
      duration: isRTL ? '10 أيام - أونلاين' : '10 Days - Online',
      inPerson: 0,
      online: 1,
      topics: 'AI – Drones – 3D Printing – Robotics – VR & AR – Blockchain'
    },
  ];

  const conferences = [
    isRTL ? 'المشاركة في مؤتمر الموارد البشرية' : 'Participation in HR Conference',
    isRTL ? 'المشاركة في ملتقى الموارد البشرية الثاني' : 'Participation in 2nd HR Forum',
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
              <span className="text-sm font-semibold text-primary">
                🚀 {isRTL ? 'حصاد 2025' : '2025 Harvest'}
              </span>
            </div>
            
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 bg-gradient-to-r from-primary via-purple-500 to-secondary bg-clip-text text-transparent">
              {isRTL ? 'عام التحول الحقيقي بالذكاء الاصطناعي' : 'The Year of Real AI Transformation'}
            </h1>
            
            <p className="text-xl text-muted-foreground mb-4">
              {isRTL 
                ? '2025 ما كان مجرد سنة تدريب... كان سنة بناء، تأثير، وشراكات حقيقية في مجال الذكاء الاصطناعي داخل اليمن 🇾🇪'
                : '2025 wasn\'t just a training year... It was a year of building, impact, and real partnerships in AI within Yemen 🇾🇪'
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
                🧠 {isRTL ? 'إنجازات استراتيجية' : 'Strategic Achievements'}
              </span>
            </div>
            <h2 className="heading-lg mb-4">
              {isRTL ? 'الإنجازات الاستراتيجية' : 'Strategic Achievements'}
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
                <h3 className="text-lg font-semibold mt-2 mb-3">{achievement.title}</h3>
                <p className="text-muted-foreground text-sm">{achievement.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* University Lecturer Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-4">
              <GraduationCap className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-primary">
                🎓 {isRTL ? 'محاضر ذكاء اصطناعي في الجامعات' : 'AI Lecturer in Universities'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {universities.map((uni, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                className="bg-card border border-border/50 rounded-xl p-6 text-center hover:shadow-lg hover:border-primary/30 transition-all"
              >
                <div className="text-4xl mb-3">{uni.icon}</div>
                <p className="font-semibold">{uni.name}</p>
              </motion.div>
            ))}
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
                🤝 {isRTL ? 'الجهات والمؤسسات' : 'Partners & Institutions'}
              </span>
            </div>
            <h2 className="heading-lg mb-4">
              {isRTL ? 'الجهات والمؤسسات التي تشرفت بالتدريب معها' : 'Institutions I Had the Honor to Train With'}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {partnerCategories.map((category, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Card className="h-full hover:border-primary/30 transition-all">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                        <category.icon className="h-5 w-5 text-primary" />
                      </div>
                      <h3 className="font-bold">{category.title}</h3>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {category.partners.map((partner, i) => (
                        <Badge key={i} variant="outline" className="text-xs">
                          {partner}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Conferences Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-4">
              <Landmark className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-primary">
                🏛️ {isRTL ? 'مشاركات علمية ومؤتمرات' : 'Scientific Participations & Conferences'}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-4 max-w-3xl mx-auto">
            {conferences.map((conf, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                className="flex items-center gap-3 px-6 py-4 bg-card border border-border rounded-xl"
              >
                <CheckCircle className="h-5 w-5 text-green-500" />
                <span className="font-medium">{conf}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* One-Day Workshops Section */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-4">
              <Play className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-primary">
                🧩 {isRTL ? 'الورش التدريبية (يوم واحد)' : 'One-Day Workshops'}
              </span>
            </div>
            <h2 className="heading-lg mb-4">
              {isRTL ? 'الورش التدريبية' : 'Training Workshops'}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-w-6xl mx-auto">
            {oneDayWorkshops.map((workshop, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: isRTL ? 20 : -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                className="flex items-center justify-between gap-3 px-4 py-3 bg-card border border-border rounded-xl hover:border-primary/30 transition-all"
              >
                <div className="flex items-center gap-2">
                  <span className="text-primary">🔹</span>
                  <span className="text-sm">{workshop.title}</span>
                </div>
                <Badge variant="secondary" className="shrink-0">
                  {workshop.count} {isRTL ? 'ورشة' : 'workshop'}
                </Badge>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Specialized Courses Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-4">
              <BookOpen className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-primary">
                🎯 {isRTL ? 'الدورات التدريبية المتخصصة' : 'Specialized Training Courses'}
              </span>
            </div>
            <h2 className="heading-lg mb-4">
              {isRTL ? 'الدورات التدريبية المتخصصة' : 'Specialized Training Courses'}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {specializedCourses.map((course, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Card className="h-full hover:border-primary/30 transition-all hover:-translate-y-1">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-primary">🔹</span>
                      <Badge variant="outline">{course.duration}</Badge>
                    </div>
                    <h3 className="font-bold text-lg mb-4">{course.title}</h3>
                    {course.topics && (
                      <p className="text-xs text-muted-foreground mb-4 bg-muted/50 p-2 rounded">
                        {course.topics}
                      </p>
                    )}
                    <div className="space-y-2">
                      {course.inPerson > 0 && (
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">{isRTL ? 'حضوري:' : 'In-Person:'}</span>
                          <Badge className="bg-green-500/10 text-green-600 border-green-500/30">
                            {course.inPerson} {isRTL ? 'مرة' : 'times'}
                          </Badge>
                        </div>
                      )}
                      {course.online > 0 && (
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">{isRTL ? 'أونلاين:' : 'Online:'}</span>
                          <Badge className="bg-blue-500/10 text-blue-600 border-blue-500/30">
                            {course.online} {isRTL ? 'مرة' : 'times'}
                          </Badge>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Summary Section */}
      <section className="py-16 bg-gradient-to-br from-primary/10 via-background to-secondary/10">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
              <Lightbulb className="h-5 w-5 text-primary" />
              <span className="text-sm font-semibold text-primary">
                ✨ {isRTL ? 'الخلاصة' : 'Summary'}
              </span>
            </div>
            
            <h2 className="text-2xl md:text-3xl font-bold mb-6">
              {isRTL 
                ? '2025 كانت سنة تحويل الذكاء الاصطناعي من مفهوم... إلى ممارسة حقيقية'
                : '2025 was the year of transforming AI from a concept... to real practice'
              }
            </h2>
            
            <p className="text-lg text-muted-foreground mb-8">
              {isRTL 
                ? 'وسنة شراكات، تدريب، وتمكين حقيقي للأفراد والمؤسسات.'
                : 'A year of partnerships, training, and real empowerment for individuals and institutions.'
              }
            </p>

            <div className="flex flex-col items-center gap-4">
              <p className="text-xl font-bold text-primary">
                📌 {isRTL ? 'القادم أقوى...' : 'The future is stronger...'}
              </p>
              <p className="text-xl font-bold gradient-text">
                📌 {isRTL ? 'AI HUB مجرد البداية.' : 'AI HUB is just the beginning.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center bg-card rounded-3xl p-10 border border-primary/20">
            <h2 className="heading-md mb-4">
              {isRTL ? 'هل تريد أن تكون جزءاً من رحلة 2026؟' : 'Want to be part of the 2026 journey?'}
            </h2>
            <p className="text-muted-foreground mb-8">
              {isRTL 
                ? 'تواصل معنا للاستشارات والتدريب وحلول الذكاء الاصطناعي'
                : 'Contact us for consulting, training, and AI solutions'
              }
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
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
            
            {/* Contact Info */}
            <div className="flex flex-wrap justify-center gap-6 pt-6 border-t border-border">
              <a href="tel:+967770336665" className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors">
                <Phone className="w-5 h-5" />
                <span dir="ltr">+967-770336665</span>
              </a>
              <a href="mailto:info@aihubnm.com" className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors">
                <Mail className="w-5 h-5" />
                <span>info@aihubnm.com</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Impact2025;
