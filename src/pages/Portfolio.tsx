import React, { useEffect, useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Award, 
  Briefcase, 
  Calendar, 
  Download, 
  GraduationCap, 
  Linkedin, 
  Mail, 
  MapPin, 
  MessageSquare, 
  Phone, 
  Rocket, 
  Target, 
  TrendingUp, 
  Users,
  Building2,
  BookOpen,
  Lightbulb,
  ArrowRight,
  Sparkles,
  CheckCircle,
  Banknote,
  Building,
  Stethoscope,
  ShoppingBag,
  Play
} from 'lucide-react';
import { motion } from 'framer-motion';

interface PortfolioItem {
  id: string;
  title: string;
  title_ar: string;
  description: string | null;
  description_ar: string | null;
  image_url: string;
  category: string;
}

const Portfolio = () => {
  const { isRTL } = useLanguage();
  const [portfolioItems, setPortfolioItems] = useState<PortfolioItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('all');

  useEffect(() => {
    const fetchPortfolio = async () => {
      const { data } = await supabase
        .from('portfolio')
        .select('*')
        .eq('published', true)
        .order('display_order', { ascending: true });
      
      if (data) {
        setPortfolioItems(data);
      }
    };

    fetchPortfolio();
  }, []);

  const services = [
    {
      icon: Lightbulb,
      title: isRTL ? 'استشارات الذكاء الاصطناعي والتحول الرقمي' : 'AI Consulting & Digital Transformation',
      problem: isRTL ? 'صعوبة فهم وتطبيق الذكاء الاصطناعي' : 'Difficulty understanding and applying AI',
      solution: isRTL ? 'استراتيجية شاملة مخصصة لأعمالك' : 'Comprehensive strategy customized for your business',
      outcome: isRTL ? 'تحول رقمي ناجح وقابل للقياس' : 'Successful and measurable digital transformation'
    },
    {
      icon: GraduationCap,
      title: isRTL ? 'برامج التدريب على الذكاء الاصطناعي' : 'AI Training Programs',
      problem: isRTL ? 'نقص المهارات في فريق العمل' : 'Skill gaps in your team',
      solution: isRTL ? 'برامج تدريبية عملية ومكثفة' : 'Practical and intensive training programs',
      outcome: isRTL ? 'فريق مؤهل قادر على استخدام الذكاء الاصطناعي' : 'Qualified team capable of using AI'
    },
    {
      icon: TrendingUp,
      title: isRTL ? 'الذكاء الاصطناعي للتسويق والأعمال' : 'AI for Marketing & Business',
      problem: isRTL ? 'حملات تسويقية غير فعالة' : 'Ineffective marketing campaigns',
      solution: isRTL ? 'أدوات ذكية لتحليل وتحسين التسويق' : 'Smart tools for marketing analysis and optimization',
      outcome: isRTL ? 'زيادة العائد على الاستثمار التسويقي' : 'Increased marketing ROI'
    },
    {
      icon: BookOpen,
      title: isRTL ? 'الذكاء الاصطناعي في التعليم والبحث العلمي' : 'AI in Education & Research',
      problem: isRTL ? 'طرق تدريس تقليدية غير فعالة' : 'Ineffective traditional teaching methods',
      solution: isRTL ? 'تقنيات تعليمية مبتكرة بالذكاء الاصطناعي' : 'Innovative educational AI technologies',
      outcome: isRTL ? 'تجربة تعليمية محسنة وشخصية' : 'Enhanced and personalized learning experience'
    },
    {
      icon: Rocket,
      title: isRTL ? 'الأتمتة والوكلاء الذكيين (AI Agents)' : 'Automation & AI Agents',
      problem: isRTL ? 'مهام متكررة تستهلك الوقت' : 'Repetitive tasks consuming time',
      solution: isRTL ? 'أتمتة ذكية للعمليات' : 'Intelligent process automation',
      outcome: isRTL ? 'توفير الوقت وزيادة الإنتاجية' : 'Time savings and increased productivity'
    }
  ];

  const partnerCategories = [
    {
      title: isRTL ? 'مؤسسات وريادة أعمال' : 'Business & Entrepreneurship',
      icon: Briefcase,
      partners: ['نادي الأعمال اليمني', 'SMEPS', 'مؤسسة ريادة', 'إبداع الريادة', 'أسبوع ريادة الأعمال', 'SPEAKUP', 'فلوسك – الكريمي']
    },
    {
      title: isRTL ? 'مراكز ومعاهد تدريب' : 'Training Centers',
      icon: BookOpen,
      partners: ['الأكاديمية اليمنية للدراسات العليا', 'معهد جراد', 'مركز القادة', 'الأمل هوب', 'نادي نهج الذكاء الاصطناعي', 'مركز الفتيات', 'أكاديمية بصمة وعي', 'زاد المعرفة']
    },
    {
      title: isRTL ? 'بنوك ومعاهد مصرفية' : 'Banks',
      icon: Banknote,
      partners: ['المعهد المصرفي', 'بنك اليمن والكويت', 'البنك التجاري', 'بنك اليمن والخليج', 'بنك التضامن', 'بنك اليمن الدولي', 'كاك بنك', 'بنك الإنشاء والتعمير']
    },
    {
      title: isRTL ? 'شركات ومؤسسات' : 'Companies',
      icon: Building,
      partners: ['يمن موبايل', 'شركة سويد', 'القطرية للتأمين', 'الشركة الإسلامية للتأمين', 'APEX', 'الهيئة العليا للتكنولوجيا والابتكار']
    },
    {
      title: isRTL ? 'مستشفيات ومختبرات' : 'Healthcare',
      icon: Stethoscope,
      partners: ['مستشفى جامعة العلوم والتكنولوجيا', 'مختبرات الرزاي', 'مختبرات العولقي', 'مختبرات نيولاب']
    },
    {
      title: isRTL ? 'مجموعات تجارية' : 'Commercial',
      icon: ShoppingBag,
      partners: ['مجمع الشلال التجاري', 'فندق شهران', 'مجموعة الرويشان', 'مجموعة العالمية', 'هرتز يمن']
    }
  ];

  const stats = [
    { number: '1000+', label: isRTL ? 'متدرب في 2025' : 'Trainees in 2025', icon: Users },
    { number: '37+', label: isRTL ? 'جهة ومؤسسة' : 'Institutions', icon: Building2 },
    { number: '15+', label: isRTL ? 'سنة خبرة' : 'Years Experience', icon: Calendar },
    { number: '50+', label: isRTL ? 'ورشة ودورة' : 'Workshops & Courses', icon: Briefcase }
  ];

  const universities = [
    { name: isRTL ? 'جامعة العلوم والتكنولوجيا' : 'University of Science & Technology' },
    { name: isRTL ? 'الجامعة الإماراتية' : 'Emirates University' },
    { name: isRTL ? 'جامعة الجيل الجديد' : 'New Generation University' },
  ];

  const categories = [
    { id: 'all', name: isRTL ? 'الكل' : 'All' },
    { id: 'infographic', name: isRTL ? 'انفوجرافيك' : 'Infographic' },
    { id: 'training', name: isRTL ? 'تدريب' : 'Training' },
    { id: 'design', name: isRTL ? 'تصميم' : 'Design' }
  ];

  const filteredPortfolio = selectedCategory === 'all' 
    ? portfolioItems 
    : portfolioItems.filter(item => item.category === selectedCategory);

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative py-20 md:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-secondary/10" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiMyMjIiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Text Content */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className={`space-y-6 ${isRTL ? 'text-right' : 'text-left'}`}
            >
              <Badge className="bg-primary/20 text-primary border-primary/30 px-4 py-2">
                <Sparkles className="w-4 h-4 mr-2 rtl:ml-2 rtl:mr-0" />
                {isRTL ? 'مستشار ومدرب الذكاء الاصطناعي' : 'AI Consultant & Trainer'}
              </Badge>
              
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
                <span className="text-foreground">{isRTL ? 'تحويل' : 'Transforming'}</span>
                <br />
                <span className="gradient-text">{isRTL ? 'الذكاء الاصطناعي' : 'Artificial Intelligence'}</span>
                <br />
                <span className="text-foreground">{isRTL ? 'إلى تأثير حقيقي' : 'into Real Impact'}</span>
              </h1>
              
              <p className="text-xl text-muted-foreground max-w-lg">
                {isRTL 
                  ? 'تدريب • استشارات • أنظمة ذكية • التحول الرقمي'
                  : 'Training • Consulting • AI Systems • Digital Transformation'
                }
              </p>
              
              <div className="flex flex-wrap gap-4">
                <Link to="/contact">
                  <Button className="ai-button-primary group px-8 py-6 text-lg">
                    <MessageSquare className="w-5 h-5 mr-2 rtl:ml-2 rtl:mr-0" />
                    {isRTL ? 'احجز استشارة' : 'Book Consultation'}
                  </Button>
                </Link>
                <Link to="/impact-2025">
                  <Button variant="outline" className="px-8 py-6 text-lg group border-primary/50">
                    <Rocket className="w-5 h-5 mr-2 rtl:ml-2 rtl:mr-0" />
                    {isRTL ? 'إنجازات 2025' : '2025 Impact'}
                  </Button>
                </Link>
              </div>
              
              {/* Contact Info */}
              <div className="flex flex-wrap gap-6 pt-4">
                <a href="tel:+967770336665" className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors">
                  <Phone className="w-5 h-5" />
                  <span className="font-medium" dir="ltr">+967-770336665</span>
                </a>
                <a href="mailto:info@aihubnm.com" className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors">
                  <Mail className="w-5 h-5" />
                  <span className="font-medium">info@aihubnm.com</span>
                </a>
              </div>
            </motion.div>

            {/* Image */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative"
            >
              <div className="relative aspect-[4/5] max-w-md mx-auto">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/30 to-secondary/30 rounded-3xl blur-3xl" />
                <img
                  src="/nabil-mosali.jpg"
                  alt="Nabil Mosali - AI Consultant"
                  className="relative z-10 w-full h-full object-cover rounded-3xl shadow-2xl border-4 border-background"
                />
                {/* Floating Stats */}
                <div className="absolute -bottom-6 -left-6 rtl:-right-6 rtl:left-auto bg-card border border-border rounded-2xl p-4 shadow-xl z-20">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center">
                      <Users className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-foreground">1000+</div>
                      <div className="text-sm text-muted-foreground">{isRTL ? 'متدرب 2025' : 'Trainees 2025'}</div>
                    </div>
                  </div>
                </div>
                <div className="absolute -top-6 -right-6 rtl:-left-6 rtl:right-auto bg-card border border-border rounded-2xl p-4 shadow-xl z-20">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-green-500/20 rounded-full flex items-center justify-center">
                      <Building2 className="w-6 h-6 text-green-500" />
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-foreground">37+</div>
                      <div className="text-sm text-muted-foreground">{isRTL ? 'مؤسسة' : 'Institutions'}</div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
                className="text-center p-6 bg-card rounded-2xl border border-border hover:border-primary/50 transition-colors"
              >
                <stat.icon className="w-10 h-10 text-primary mx-auto mb-4" />
                <div className="text-3xl md:text-4xl font-bold gradient-text mb-2">{stat.number}</div>
                <div className="text-muted-foreground">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center mb-16">
            <Badge className="mb-4">{isRTL ? 'نبذة تعريفية' : 'About'}</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              {isRTL ? 'الهوية المهنية' : 'Professional Identity'}
            </h2>
            <p className="text-lg text-muted-foreground leading-relaxed">
              {isRTL 
                ? 'مستشار ومدرب في الذكاء الاصطناعي والتحول الرقمي بخبرة تزيد عن 15 عاماً في تمكين المؤسسات والأفراد من الاستفادة من تقنيات الذكاء الاصطناعي. فلسفتي قائمة على جعل الذكاء الاصطناعي أداة عملية لتحقيق نتائج قابلة للقياس، مع الالتزام بأخلاقيات التقنية وتعزيز الإنتاجية.'
                : 'AI consultant and trainer in digital transformation with 15+ years of experience empowering institutions and individuals to leverage AI technologies. My philosophy is built on making AI a practical tool for measurable results, while maintaining ethical standards and enhancing productivity.'
              }
            </p>
          </div>

          {/* Philosophy Cards */}
          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {[
              { icon: Target, title: isRTL ? 'الذكاء الاصطناعي العملي' : 'Practical AI', desc: isRTL ? 'تحويل النظريات إلى تطبيقات عملية' : 'Converting theories to practical applications' },
              { icon: Award, title: isRTL ? 'أخلاقيات التقنية' : 'Tech Ethics', desc: isRTL ? 'الالتزام بالمعايير الأخلاقية' : 'Commitment to ethical standards' },
              { icon: TrendingUp, title: isRTL ? 'التحول المستدام' : 'Sustainable Transformation', desc: isRTL ? 'نتائج طويلة المدى وقابلة للقياس' : 'Long-term measurable results' }
            ].map((item, index) => (
              <Card key={index} className="bg-card/50 border-border hover:border-primary/50 transition-all hover:-translate-y-1">
                <CardContent className="p-6 text-center">
                  <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <item.icon className="w-7 h-7 text-primary" />
                  </div>
                  <h3 className="font-bold text-lg mb-2">{item.title}</h3>
                  <p className="text-muted-foreground text-sm">{item.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* University Lecturer Section */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <Badge className="mb-4">
              <GraduationCap className="w-4 h-4 mr-2 rtl:ml-2 rtl:mr-0" />
              {isRTL ? 'محاضر ذكاء اصطناعي في الجامعات' : 'AI Lecturer in Universities'}
            </Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {universities.map((uni, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                className="bg-card border border-border rounded-xl p-6 text-center hover:shadow-lg hover:border-primary/30 transition-all"
              >
                <div className="text-4xl mb-3">🎓</div>
                <p className="font-semibold">{uni.name}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <Badge className="mb-4">{isRTL ? 'الخدمات' : 'Services'}</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              {isRTL ? 'حلول قائمة على القيمة' : 'Value-Based Solutions'}
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              {isRTL 
                ? 'خدمات مصممة لتحقيق نتائج ملموسة وقابلة للقياس'
                : 'Services designed to achieve tangible and measurable results'
              }
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <Card className="h-full bg-card hover:border-primary/50 transition-all hover:-translate-y-1 group">
                  <CardContent className="p-6">
                    <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                      <service.icon className="w-7 h-7 text-primary" />
                    </div>
                    <h3 className="font-bold text-xl mb-4">{service.title}</h3>
                    
                    <div className="space-y-3">
                      <div className="flex items-start gap-2">
                        <span className="text-destructive font-medium text-sm shrink-0">{isRTL ? 'المشكلة:' : 'Problem:'}</span>
                        <span className="text-muted-foreground text-sm">{service.problem}</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <span className="text-primary font-medium text-sm shrink-0">{isRTL ? 'الحل:' : 'Solution:'}</span>
                        <span className="text-muted-foreground text-sm">{service.solution}</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <span className="text-green-500 font-medium text-sm shrink-0">{isRTL ? 'النتيجة:' : 'Outcome:'}</span>
                        <span className="text-muted-foreground text-sm">{service.outcome}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Partners Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <Badge className="mb-4">
              <Building2 className="w-4 h-4 mr-2 rtl:ml-2 rtl:mr-0" />
              {isRTL ? 'الشركاء والمؤسسات' : 'Partners & Institutions'}
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              {isRTL ? '37+ جهة تعليمية، مصرفية، تجارية، طبية، وريادية' : '37+ Educational, Banking, Commercial, Medical & Entrepreneurial Institutions'}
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

      {/* Portfolio/Case Studies Section */}
      {portfolioItems.length > 0 && (
        <section className="py-20">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <Badge className="mb-4">{isRTL ? 'معرض الأعمال' : 'Portfolio'}</Badge>
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                {isRTL ? 'دراسات حالة وأعمال' : 'Case Studies & Work'}
              </h2>
            </div>

            {/* Category Filter */}
            <div className="flex flex-wrap justify-center gap-2 mb-10">
              {categories.map((category) => (
                <Badge
                  key={category.id}
                  variant={selectedCategory === category.id ? "default" : "outline"}
                  className="cursor-pointer hover:scale-105 transition-transform px-4 py-2"
                  onClick={() => setSelectedCategory(category.id)}
                >
                  {category.name}
                </Badge>
              ))}
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredPortfolio.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  viewport={{ once: true }}
                >
                  <Card className="overflow-hidden hover:border-primary/50 transition-all hover:-translate-y-1 group">
                    <div className="relative aspect-video overflow-hidden">
                      <img
                        src={item.image_url}
                        alt={isRTL ? item.title_ar : item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                      <Badge className="absolute top-3 right-3 rtl:left-3 rtl:right-auto">{item.category}</Badge>
                    </div>
                    <CardContent className="p-6">
                      <h3 className="font-bold text-lg mb-2">{isRTL ? item.title_ar : item.title}</h3>
                      {(item.description || item.description_ar) && (
                        <p className="text-muted-foreground text-sm line-clamp-2">
                          {isRTL ? item.description_ar : item.description}
                        </p>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <Card className="max-w-4xl mx-auto bg-gradient-to-br from-primary/10 via-card to-secondary/10 border-primary/20">
            <CardContent className="p-10 text-center">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                {isRTL ? 'هل أنت مستعد للتحول الرقمي؟' : 'Ready for Digital Transformation?'}
              </h2>
              <p className="text-muted-foreground text-lg mb-8 max-w-2xl mx-auto">
                {isRTL 
                  ? 'دعنا نناقش كيف يمكن للذكاء الاصطناعي أن يحدث تأثيراً حقيقياً في مؤسستك'
                  : 'Let\'s discuss how AI can create real impact in your organization'
                }
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Link to="/contact">
                  <Button className="ai-button-primary px-8 py-6 text-lg">
                    <MessageSquare className="w-5 h-5 mr-2 rtl:ml-2 rtl:mr-0" />
                    {isRTL ? 'تواصل معنا' : 'Contact Us'}
                  </Button>
                </Link>
                <a href="https://linkedin.com/in/nabilmosali" target="_blank" rel="noopener noreferrer">
                  <Button variant="outline" className="px-8 py-6 text-lg">
                    <Linkedin className="w-5 h-5 mr-2 rtl:ml-2 rtl:mr-0" />
                    LinkedIn
                  </Button>
                </a>
              </div>
              
              {/* Contact Info */}
              <div className="flex flex-wrap justify-center gap-6 mt-8 pt-8 border-t border-border">
                <a href="tel:+967770336665" className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors">
                  <Phone className="w-5 h-5" />
                  <span dir="ltr">+967-770336665</span>
                </a>
                <a href="mailto:info@aihubnm.com" className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors">
                  <Mail className="w-5 h-5" />
                  <span>info@aihubnm.com</span>
                </a>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="w-5 h-5" />
                  <span>{isRTL ? 'اليمن - صنعاء' : 'Yemen - Sana\'a'}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
};

export default Portfolio;
