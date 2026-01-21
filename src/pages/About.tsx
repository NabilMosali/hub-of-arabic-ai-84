import React, { useState } from 'react';
import { Users, Target, Eye, Heart, Linkedin, Twitter, Mail, Facebook, Brain, Cog, MessageSquare, BarChart3, Sparkles, Rocket, ArrowRight, Play, X } from 'lucide-react';
import QuickLinks from '@/components/common/QuickLinks';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { Image, Video } from 'lucide-react';
import { Link } from 'react-router-dom';
import aiAgentsHero from '@/assets/ai-agents-hero.jpg';
import { Dialog, DialogContent } from '@/components/ui/dialog';

const About = () => {
  const { t, isRTL } = useLanguage();
  const [selectedVideo, setSelectedVideo] = useState<string | null>(null);

  const videos = [
    {
      id: 'Pru1oVEhkF8',
      title: isRTL ? 'مقدمة في الذكاء الاصطناعي' : 'Introduction to AI',
      thumbnail: `https://img.youtube.com/vi/Pru1oVEhkF8/maxresdefault.jpg`
    },
    {
      id: 'uta55awUxs4',
      title: isRTL ? 'تطبيقات الذكاء الاصطناعي' : 'AI Applications',
      thumbnail: `https://img.youtube.com/vi/uta55awUxs4/maxresdefault.jpg`
    },
    {
      id: 'IU3bt9y2n3U',
      title: isRTL ? 'مستقبل الذكاء الاصطناعي' : 'Future of AI',
      thumbnail: `https://img.youtube.com/vi/IU3bt9y2n3U/maxresdefault.jpg`
    },
    {
      id: 'vtpe2PRzt2U',
      title: isRTL ? 'الذكاء الاصطناعي في الأعمال' : 'AI in Business',
      thumbnail: `https://img.youtube.com/vi/vtpe2PRzt2U/maxresdefault.jpg`
    },
    {
      id: 'hDnhf9Kxt8k',
      title: isRTL ? 'تعلم الآلة' : 'Machine Learning',
      thumbnail: `https://img.youtube.com/vi/hDnhf9Kxt8k/maxresdefault.jpg`
    },
    {
      id: 'j02OZRjf2d8',
      title: isRTL ? 'الذكاء الاصطناعي التوليدي' : 'Generative AI',
      thumbnail: `https://img.youtube.com/vi/j02OZRjf2d8/maxresdefault.jpg`
    },
    {
      id: 'ZtFsyo2hfO8',
      title: isRTL ? 'أدوات الذكاء الاصطناعي' : 'AI Tools',
      thumbnail: `https://img.youtube.com/vi/ZtFsyo2hfO8/maxresdefault.jpg`
    }
  ];

  const solutions = [
    {
      icon: Brain,
      title: isRTL ? 'تطوير الذكاء الاصطناعي' : 'AI Development',
      description: isRTL 
        ? 'إنشاء تطبيقات الذكاء الاصطناعي المصممة لتلبية احتياجاتك. نصمم حلولًا مخصصة تحقق النتائج المطلوبة باستخدام تقنيات تعلم الآلة ومعالجة اللغات الطبيعية.'
        : 'Creating AI applications designed to meet your needs. We design custom solutions that achieve the desired results using machine learning and natural language processing technologies.'
    },
    {
      icon: Cog,
      title: isRTL ? 'تكامل الذكاء الاصطناعي' : 'AI Integration',
      description: isRTL
        ? 'دمج الذكاء الاصطناعي بسلاسة في أنظمتك الحالية. خدمات التكامل لدينا تضمن التنفيذ السلس والأداء الأمثل لسير أعمالك.'
        : 'Seamlessly integrating AI into your existing systems. Our integration services ensure smooth implementation and optimal performance for your workflows.'
    },
    {
      icon: MessageSquare,
      title: isRTL ? 'استشارات الذكاء الاصطناعي' : 'AI Consulting',
      description: isRTL
        ? 'تحويل أعمالك باستشارة خبرائنا في الذكاء الاصطناعي. سيساعدك فريقنا في تحديد الفرص، وتطوير الاستراتيجيات، وتنفيذ حلول الذكاء الاصطناعي التي تتماشى مع أهدافك.'
        : 'Transform your business with our AI expert consultation. Our team will help you identify opportunities, develop strategies, and implement AI solutions aligned with your goals.'
    },
    {
      icon: BarChart3,
      title: isRTL ? 'تحليلات البيانات' : 'Data Analytics',
      description: isRTL
        ? 'اكتشاف قوة بياناتك باستخدام التحليلات المتقدمة. تمنحك الرؤى المبنية بالذكاء الاصطناعي القدرة على اتخاذ قرارات مستنيرة وكشف الاتجاهات المستقبلية.'
        : 'Discover the power of your data using advanced analytics. AI-powered insights empower you to make informed decisions and uncover future trends.'
    }
  ];

  const values = [
    {
      icon: Target,
      title: isRTL ? 'الرؤية' : 'Vision',
      description: isRTL 
        ? 'أن نكون المرجع الأول للمحتوى العربي في مجال الذكاء الاصطناعي، ونجعل هذه التقنيات متاحة ومفهومة للجميع في المنطقة العربية.'
        : 'To be the premier Arabic reference for AI content, making these technologies accessible and understandable to everyone in the Arab region.'
    },
    {
      icon: Eye,
      title: isRTL ? 'المهمة' : 'Mission',
      description: isRTL
        ? 'نهدف إلى سد الفجوة بين التطورات السريعة في الذكاء الاصطناعي والمجتمع العربي من خلال توفير محتوى عالي الجودة وأدوات مفيدة.'
        : 'We aim to bridge the gap between rapid AI developments and the Arabic community by providing high-quality content and useful tools.'
    },
    {
      icon: Heart,
      title: isRTL ? 'القيم' : 'Values',
      description: isRTL
        ? 'نؤمن بالشفافية والجودة والتعلم المستمر. نسعى لبناء مجتمع متعاون يشارك المعرفة ويطور مهاراته في الذكاء الاصطناعي.'
        : 'We believe in transparency, quality, and continuous learning. We strive to build a collaborative community that shares knowledge and develops AI skills.'
    }
  ];

  const team = [
    {
      name: 'Nabil Mosali',
      title: isRTL ? 'المؤسس والرئيس التنفيذي' : 'Founder & CEO',
      description: isRTL
        ? 'خبير في الذكاء الاصطناعي وريادة الأعمال التقنية، يسعى لنشر المعرفة التقنية في المنطقة العربية.'
        : 'AI expert and tech entrepreneur, passionate about spreading technical knowledge in the Arab region.',
      image: '/nabil-mosali.jpg',
      linkedin: 'https://www.linkedin.com/in/nabilmosali/',
      twitter: 'https://x.com/nabilmosali',
      facebook: 'https://www.facebook.com/nabilmosali',
      email: 'nabil@aihub.com'
    },
    {
      name: 'Mohammed Al-Makhlafi',
      title: isRTL ? 'استشاري ذكاء الأعمال' : 'Business Intelligence Consultant',
      description: isRTL
        ? 'استشاري ذكاء الأعمال ومختص في بناء النماذج الربحية للمشاريع وبناء الأنظمة المبتكرة، وأتمتة العمليات وفق المنهجية التحليلية.'
        : 'Business intelligence consultant specializing in building profitable project models, innovative systems, and process automation using analytical methodology.',
      image: '/mohammed-almakhlafi.jpg',
      linkedin: '',
      twitter: '',
      facebook: '',
      email: 'mohammed@aihub.com'
    },
    {
      name: 'Omar Al-Ayoubi',
      title: isRTL ? 'استشاري تقني' : 'Technical Consultant',
      description: isRTL
        ? 'استشاري تقني متخصص في تقديم الحلول التقنية المبتكرة والاستشارات المتقدمة في مجال الذكاء الاصطناعي والتحول الرقمي.'
        : 'Technical consultant specializing in providing innovative technical solutions and advanced consultations in AI and digital transformation.',
      image: '/omar-alayoubi.jpg',
      linkedin: '',
      twitter: '',
      facebook: '',
      email: 'omar@aihub.com'
    },
    {
      name: 'Karam qutran',
      title: isRTL ? 'مطور برمجيات' : 'Software Engineer',
      description: isRTL
        ? 'مهندسة برمجيات متخصصة في تطوير الأنظمة والتطبيقات، تمتلك خبرة في بناء حلول تقنية مبتكرة تعزز الكفاءة والأداء.'
        : 'Software engineer specializing in developing systems and applications, with experience in building innovative solutions that enhance efficiency and performance.',
      image: '/karam-qatran.jpg',
      linkedin: '',
      twitter: '',
      facebook: '',
      email: 'karm02013.kq@gmail.com'
    },
    {
      name: 'Sumaya Ahmed',
      title: isRTL ? 'مصممة جرافيك' : 'Graphic Designer',
      description: isRTL
        ? 'مصممة مبدعة متخصصة في تصميم الهوية البصرية والتصميم الرقمي، تجمع بين الفن والتقنية لإنشاء تصاميم مبتكرة.'
        : 'Creative designer specializing in visual identity and digital design, combining art and technology to create innovative designs.',
      image: '/sumaya-ahmed.jpg',
      linkedin: '',
      twitter: '',
      facebook: '',
      email: 'sumaya@aihub.com'
    },
    {
      name: 'Sahar Homeid',
      title: isRTL ? 'مساعدة إدارية' : 'Administrative Assistant',
      description: isRTL
        ? 'مساعدة إدارية محترفة تتميز بمهارات تنظيمية عالية وقدرة على إدارة المهام المتعددة بكفاءة.'
        : 'Professional administrative assistant with excellent organizational skills and the ability to efficiently manage multiple tasks.',
      image: '/sahar-homeid.jpg',
      linkedin: '',
      twitter: '',
      facebook: '',
      email: 'sahar@aihub.com'
    }
  ];

  const stats = [
    { number: '500+', label: isRTL ? 'أداة ذكية' : 'AI Tools' },
    { number: '10K+', label: isRTL ? 'مستخدم' : 'Users' },
    { number: '100+', label: isRTL ? 'مقال ودرس' : 'Articles' },
    { number: '50+', label: isRTL ? 'نموذج ذكي' : 'AI Models' }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Revolutionary Hero Section */}
      <section className="relative min-h-[85vh] flex items-center overflow-hidden">
        {/* Background Image */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url(${aiAgentsHero})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/95 to-background/70" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
        
        {/* Animated Background Elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-20 left-10 w-32 h-32 bg-primary/20 rounded-full blur-3xl animate-pulse" />
          <div className="absolute top-40 right-20 w-48 h-48 bg-secondary/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
          <div className="absolute bottom-32 left-1/4 w-24 h-24 bg-accent/20 rounded-full blur-2xl animate-pulse" style={{ animationDelay: '2s' }} />
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-primary/10 backdrop-blur-sm border border-primary/20 text-primary px-4 py-2 rounded-full mb-8 animate-fade-in">
              <Sparkles className="h-4 w-4" />
              <span className="text-sm font-medium">
                {isRTL ? 'مركز الذكاء الاصطناعي' : 'AI Center'}
              </span>
            </div>

            {/* Main Heading */}
            <h1 className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold mb-6 animate-slide-up leading-tight">
              <span className="gradient-text">
                {isRTL ? 'إحداث ثورة مستقبلية' : 'Revolutionizing the Future'}
              </span>
              <br />
              <span className="text-foreground">
                {isRTL ? 'بالذكاء الاصطناعي' : 'with AI'}
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-xl md:text-2xl text-muted-foreground mb-8 animate-slide-up leading-relaxed max-w-3xl" style={{ animationDelay: '0.2s' }}>
              {isRTL 
                ? 'أطلق العنان لإمكانات غير محدودة لأعمالك من خلال حلول الذكاء الاصطناعي الرائدة'
                : 'Unleash unlimited potential for your business through leading AI solutions'
              }
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 animate-slide-up" style={{ animationDelay: '0.4s' }}>
              <Link to="/agents">
                <Button className="ai-button-primary text-lg px-8 py-6 group">
                  <Rocket className="h-5 w-5 mr-2 rtl:ml-2 rtl:mr-0" />
                  {isRTL ? 'استكشف وكلاء الذكاء الاصطناعي' : 'Explore AI Agents'}
                  <ArrowRight className="h-5 w-5 ml-2 rtl:mr-2 rtl:ml-0 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Link to="/contact">
                <Button variant="outline" className="text-lg px-8 py-6 border-2">
                  {isRTL ? 'تواصل معنا' : 'Contact Us'}
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <div className="w-8 h-12 rounded-full border-2 border-muted-foreground/30 flex items-start justify-center p-2">
            <div className="w-1.5 h-3 bg-primary rounded-full animate-pulse" />
          </div>
        </div>
      </section>

      {/* Company Description Section */}
      <section className="py-20 bg-gradient-ai text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="heading-xl mb-4">
            AI HUB
          </h2>
          <p className="text-2xl font-semibold mb-6 opacity-95">
            {isRTL ? 'مركز الذكاء الاصطناعي' : 'Artificial Intelligence Center'}
          </p>
          <p className="text-lg opacity-90 max-w-4xl mx-auto leading-relaxed">
            {isRTL 
              ? 'متخصص في إنشاء حلول الذكاء الاصطناعي التوكيلي التي تدعم اللغة العربية وتلبي احتياجات مختلف الصناعات، حيث نقدم أنظمة مصممة خصيصًا لتتكامل بسلاسة مع عملياتك الحالية. فريقنا من الخبراء يستفيد من أحدث التطورات في الذكاء الاصطناعي لتقديم نتائج استثنائية تدفع أعمالك نحو المستقبل.'
              : 'Specialized in creating agentic AI solutions that support the Arabic language and meet the needs of various industries, we provide systems specifically designed to integrate seamlessly with your existing operations. Our team of experts leverages the latest developments in AI to deliver exceptional results that drive your business towards the future.'
            }
          </p>
        </div>
      </section>

      {/* Quick Links Section */}
      <section className="py-6 md:py-8 bg-muted/50">
        <div className="container mx-auto px-3 sm:px-4 md:px-6">
          <QuickLinks
            title="Explore More"
            titleAr="اكتشف المزيد"
            links={[
              {
                title: 'Gallery',
                titleAr: 'معرض الصور',
                description: 'View our training and events gallery',
                descriptionAr: 'شاهد معرض التدريبات والفعاليات',
                href: '/gallery',
                icon: Image,
                color: 'bg-gradient-to-br from-amber-500 to-orange-600'
              },
              {
                title: 'Videos',
                titleAr: 'الفيديوهات',
                description: 'Watch educational AI videos',
                descriptionAr: 'شاهد فيديوهات تعليمية عن الذكاء الاصطناعي',
                href: '/videos',
                icon: Video,
                color: 'bg-gradient-to-br from-rose-500 to-pink-600'
              }
            ]}
          />
        </div>
      </section>

      {/* Videos Section */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="heading-lg mb-4">
              {isRTL ? 'فيديوهات تعليمية' : 'Educational Videos'}
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              {isRTL 
                ? 'شاهد فيديوهات تعليمية عن الذكاء الاصطناعي وتطبيقاته'
                : 'Watch educational videos about AI and its applications'
              }
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {videos.map((video, index) => (
              <div
                key={video.id}
                className="group cursor-pointer animate-fade-in"
                style={{ animationDelay: `${index * 0.1}s` }}
                onClick={() => setSelectedVideo(video.id)}
              >
                <div className="relative aspect-video rounded-xl overflow-hidden bg-muted">
                  <img
                    src={video.thumbnail}
                    alt={video.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = `https://img.youtube.com/vi/${video.id}/hqdefault.jpg`;
                    }}
                  />
                  <div className="absolute inset-0 bg-black/40 group-hover:bg-black/50 transition-colors flex items-center justify-center">
                    <div className="w-16 h-16 bg-primary/90 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Play className="h-8 w-8 text-primary-foreground ml-1" />
                    </div>
                  </div>
                </div>
                <h3 className="mt-3 font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-2">
                  {video.title}
                </h3>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Video Dialog */}
      <Dialog open={!!selectedVideo} onOpenChange={() => setSelectedVideo(null)}>
        <DialogContent className="max-w-4xl p-0 bg-black border-none">
          <button
            onClick={() => setSelectedVideo(null)}
            className="absolute top-4 right-4 z-10 w-10 h-10 bg-black/50 hover:bg-black/70 rounded-full flex items-center justify-center transition-colors"
          >
            <X className="h-5 w-5 text-white" />
          </button>
          {selectedVideo && (
            <div className="aspect-video">
              <iframe
                src={`https://www.youtube.com/embed/${selectedVideo}?autoplay=1`}
                title="YouTube video player"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full"
              />
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Solutions Section */}
      <section id="solutions" className="py-16 bg-muted/30 scroll-mt-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="heading-lg mb-4">
              {isRTL ? 'حلولنا' : 'Our Solutions'}
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              {isRTL 
                ? 'نقدم مجموعة متكاملة من خدمات الذكاء الاصطناعي لتحقيق أهداف أعمالك'
                : 'We offer a comprehensive suite of AI services to achieve your business goals'
              }
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {solutions.map((solution, index) => (
              <div 
                key={index} 
                className="ai-card group hover:shadow-xl transition-all duration-300 animate-fade-in"
                style={{ animationDelay: `${index * 0.15}s` }}
              >
                <div className="flex items-start gap-5">
                  <div className="w-14 h-14 bg-gradient-ai rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                    <solution.icon className="h-7 w-7 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="heading-sm mb-3">{solution.title}</h3>
                    <p className="text-muted-foreground leading-relaxed">{solution.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center animate-fade-in" style={{ animationDelay: `${index * 0.1}s` }}>
                <div className="text-3xl md:text-4xl font-bold gradient-text mb-2">
                  {stat.number}
                </div>
                <div className="text-muted-foreground">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="heading-lg mb-4">
              {isRTL ? 'رؤيتنا ومهمتنا' : 'Our Vision & Mission'}
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              {isRTL 
                ? 'نؤمن بقوة الذكاء الاصطناعي في تحسين حياة الناس ونسعى لجعل هذه التقنيات متاحة للمجتمع العربي'
                : 'We believe in the power of AI to improve people\'s lives and strive to make these technologies accessible to the Arabic community'
              }
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {values.map((value, index) => (
              <div 
                key={index} 
                className="ai-card text-center animate-fade-in"
                style={{ animationDelay: `${index * 0.2}s` }}
              >
                <div className="w-16 h-16 bg-gradient-ai rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <value.icon className="h-8 w-8 text-white" />
                </div>
                <h3 className="heading-sm mb-4">{value.title}</h3>
                <p className="text-muted-foreground">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="heading-lg mb-4">
              {isRTL ? 'فريق العمل' : 'Our Team'}
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              {isRTL 
                ? 'فريق من الخبراء والمتحمسين لتقنيات الذكاء الاصطناعي'
                : 'A team of experts and enthusiasts for AI technologies'
              }
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 justify-center">
            {team.map((member, index) => (
              <div 
                key={index} 
                className="ai-card text-center animate-fade-in"
                style={{ animationDelay: `${index * 0.15}s` }}
              >
                <img
                  src={member.image}
                  alt={member.name}
                  className="w-24 h-24 rounded-full mx-auto mb-4 object-cover"
                />
                <h3 className="heading-sm mb-2">{member.name}</h3>
                <p className="text-primary font-medium mb-3">{member.title}</p>
                <p className="text-muted-foreground text-sm mb-6">{member.description}</p>
                
                <div className="flex items-center justify-center space-x-3 rtl:space-x-reverse">
                  {member.linkedin && (
                    <a
                      href={member.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center w-10 h-10 rounded-lg bg-blue-100 text-blue-600 hover:bg-blue-600 hover:text-white transition-colors duration-200"
                    >
                      <Linkedin className="h-4 w-4" />
                    </a>
                  )}
                  {member.twitter && (
                    <a
                      href={member.twitter}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center w-10 h-10 rounded-lg bg-blue-100 text-blue-400 hover:bg-blue-400 hover:text-white transition-colors duration-200"
                    >
                      <Twitter className="h-4 w-4" />
                    </a>
                  )}
                  {member.facebook && (
                    <a
                      href={member.facebook}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center w-10 h-10 rounded-lg bg-blue-100 text-blue-600 hover:bg-blue-600 hover:text-white transition-colors duration-200"
                    >
                      <Facebook className="h-4 w-4" />
                    </a>
                  )}
                  <a
                    href={`mailto:${member.email}`}
                    className="flex items-center justify-center w-10 h-10 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-600 hover:text-white transition-colors duration-200"
                  >
                    <Mail className="h-4 w-4" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Story Section */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="heading-lg mb-4">
                {isRTL ? 'قصتنا' : 'Our Story'}
              </h2>
            </div>

            <div className="prose prose-lg mx-auto text-foreground">
              {isRTL ? (
                <div className="space-y-6 text-right">
                  <p>
                    بدأت فكرة AI HUB من الحاجة الملحة لجسر الفجوة بين التطورات السريعة في مجال الذكاء الاصطناعي والمحتوى العربي المتاح. لاحظنا أن معظم الموارد والأدوات والشروحات المتعلقة بالذكاء الاصطناعي متوفرة باللغة الإنجليزية فقط، مما يشكل حاجزاً أمام الكثير من المتحدثين بالعربية.
                  </p>
                  <p>
                    انطلقنا بهدف واضح: إنشاء منصة شاملة تجمع أفضل أدوات الذكاء الاصطناعي، وتوفر محتوى تعليمي عالي الجودة، وتقدم شروحات مفصلة للنماذج والتقنيات الحديثة - كل ذلك باللغة العربية وبطريقة مفهومة ومبسطة.
                  </p>
                  <p>
                    اليوم، نفخر بأن AI HUB أصبحت المرجع الأول للمحتوى العربي في مجال الذكاء الاصطناعي، حيث نخدم آلاف المستخدمين من مختلف أنحاء المنطقة العربية، من المبتدئين الذين يخطون أولى خطواتهم في هذا المجال إلى المحترفين الذين يبحثون عن أحدث الأدوات والتقنيات.
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  <p>
                    The idea for AI HUB was born from the urgent need to bridge the gap between rapid developments in artificial intelligence and available Arabic content. We noticed that most resources, tools, and explanations related to AI were only available in English, creating a barrier for many Arabic speakers.
                  </p>
                  <p>
                    We started with a clear goal: to create a comprehensive platform that brings together the best AI tools, provides high-quality educational content, and offers detailed explanations of modern models and technologies - all in Arabic and in an understandable and simplified way.
                  </p>
                  <p>
                    Today, we are proud that AI HUB has become the premier reference for Arabic content in the field of artificial intelligence, serving thousands of users from across the Arab region, from beginners taking their first steps in this field to professionals looking for the latest tools and technologies.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-ai text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="heading-lg mb-4">
            {isRTL ? 'انضم إلى رحلتنا' : 'Join Our Journey'}
          </h2>
          <p className="text-lg opacity-90 mb-8 max-w-2xl mx-auto">
            {isRTL 
              ? 'هل أنت مهتم بالذكاء الاصطناعي؟ انضم إلى مجتمعنا وكن جزءاً من المستقبل'
              : 'Are you interested in AI? Join our community and be part of the future'
            }
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4 rtl:sm:space-x-reverse">
            <Button asChild className="bg-white text-primary hover:bg-gray-100 font-medium px-8 py-3">
              <a href="/join">
                {isRTL ? 'انضم إلينا' : 'Join Us'}
              </a>
            </Button>
            <Button asChild variant="outline" className="border-white text-white hover:bg-white hover:text-primary font-medium px-8 py-3">
              <a href="/contact">
                {isRTL ? 'تواصل معنا' : 'Contact Us'}
              </a>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
