import React, { useRef, useState } from 'react';
import { ArrowRight, Sparkles, Phone, Briefcase, GraduationCap, Wrench, Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { Link } from 'react-router-dom';
import heroBackground from '@/assets/hero-ai-background.jpg';
import heroVideo from '@/assets/hero-ai-cgi-web.mp4.asset.json';

const HeroSection = () => {
  const { t, isRTL } = useLanguage();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const toggleSound = () => {
    const v = videoRef.current; if (!v) return;
    v.muted = !muted; v.volume = 1; if (v.paused) v.play().catch(() => {});
    setMuted(!muted);
  };

  const stats = [
    { number: '850+', label: isRTL ? 'أداة ذكية' : 'AI Tools' },
    { number: '50+', label: isRTL ? 'قالب أتمتة جاهز' : 'Automation Templates' },
    { number: '1100+', label: isRTL ? 'مقال وخبر' : 'Articles & News' },
    { number: '24/7', label: isRTL ? 'دعم متواصل' : 'Support' },
  ];

  const paths = [
    { icon: GraduationCap, href: '/courses', title: isRTL ? 'التدريب' : 'Training', desc: isRTL ? 'دورات عملية في الذكاء الاصطناعي للأفراد والفرق.' : 'Hands-on AI courses for individuals and teams.', cta: isRTL ? 'ابدأ التعلّم' : 'Start learning' },
    { icon: Briefcase, href: '/services', title: isRTL ? 'الاستشارات' : 'Consulting', desc: isRTL ? 'حلول ووكلاء وأتمتة مصممة لأعمالك.' : 'AI solutions, agents and automation for your business.', cta: isRTL ? 'استكشف الخدمات' : 'Explore services' },
    { icon: Wrench, href: '/tools', title: isRTL ? 'أدوات مجانية' : 'Free Tools', desc: isRTL ? 'أكثر من 850 أداة ذكاء اصطناعي مع شرح بالعربية.' : '850+ AI tools explained in Arabic.', cta: isRTL ? 'تصفّح الأدوات' : 'Browse tools' },
  ];

  return (
    <div className="relative min-h-[88vh] pt-28 pb-16 flex items-center justify-center overflow-hidden">
      {/* Background Video with image poster fallback */}
      <video
        ref={videoRef}
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        poster={heroBackground}
        className="absolute inset-0 w-full h-full object-cover animate-fade-in"
      >
        <source src={heroVideo.url} type="video/mp4" />
      </video>
      <button
        type="button"
        onClick={toggleSound}
        aria-label={muted ? (isRTL ? 'تشغيل الصوت' : 'Turn sound on') : (isRTL ? 'كتم الصوت' : 'Mute')}
        className="absolute bottom-6 left-6 z-20 inline-flex items-center gap-2 rounded-full border border-primary/40 bg-background/70 px-4 py-2 text-sm font-medium text-foreground backdrop-blur-md hover:bg-background/90 transition"
      >
        {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4 text-primary" />}
        {muted ? (isRTL ? 'تشغيل الصوت' : 'Sound on') : (isRTL ? 'كتم الصوت' : 'Mute')}
      </button>
      
      
      {/* Overlay for better text readability */}
      <div className="absolute inset-0 bg-gradient-to-b from-background/70 via-background/25 to-background/90" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center space-x-2 rtl:space-x-reverse bg-primary/20 backdrop-blur-md text-white border border-primary/40 px-5 py-2.5 rounded-full mb-8 animate-fade-in shadow-lg">
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-sm font-semibold drop-shadow-md">
              {isRTL ? 'منصة الذكاء الاصطناعي الأولى عربياً' : 'The First Arabic AI Platform'}
            </span>
          </div>

          {/* Main Heading */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-6 animate-slide-up leading-tight drop-shadow-[0_4px_8px_rgba(0,0,0,0.5)]">
            {isRTL ? (
              <>
                مرحباً بكم في <span className="gradient-text">AI HUB</span>
              </>
            ) : (
              <>
                Welcome to <span className="gradient-text">AI HUB</span>
              </>
            )}
          </h1>

          {/* Subtitle */}
          <p className="text-xl md:text-2xl text-white mb-4 animate-slide-up font-semibold drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)]" style={{ animationDelay: '0.2s' }}>
            {isRTL 
              ? 'بوابتكم إلى عالم الذكاء الاصطناعي بالعربية والإنجليزية'
              : 'Your gateway to the world of AI in Arabic and English'
            }
          </p>

          {/* Description */}
          <p className="text-lg text-white/90 mb-10 max-w-2xl mx-auto animate-slide-up drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]" style={{ animationDelay: '0.4s' }}>
            {isRTL 
              ? 'اكتشفوا أحدث أدوات ونماذج الذكاء الاصطناعي والموارد، من البرامج التعليمية إلى التطبيقات المتقدمة. نجعل الذكاء الاصطناعي في متناول المجتمع الناطق بالعربية.'
              : 'Discover the latest AI tools, models, and resources. From educational programs to advanced applications. We make AI accessible to the Arabic-speaking community.'
            }
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-10 animate-slide-up" style={{ animationDelay: '0.6s' }}>
            <Link to="/contact">
              <Button className="ai-button-primary text-lg px-8 py-6 group min-w-[220px] shadow-xl">
                <Phone className="h-5 w-5 mr-2 rtl:ml-2 rtl:mr-0" />
                {isRTL ? 'احجز استشارة' : 'Book a Consultation'}
                <ArrowRight className="h-5 w-5 ml-2 rtl:mr-2 rtl:ml-0 rtl:rotate-180 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform duration-200" />
              </Button>
            </Link>
            <Link to="/courses">
              <Button variant="outline" className="text-lg px-8 py-6 min-w-[220px] bg-white/10 border-white/40 text-white hover:bg-white/20 hover:text-white backdrop-blur-md shadow-xl">
                <GraduationCap className="h-5 w-5 mr-2 rtl:ml-2 rtl:mr-0" />
                {isRTL ? 'تصفّح الدورات' : 'Browse Courses'}
              </Button>
            </Link>
          </div>

          {/* Three paths */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 animate-slide-up" style={{ animationDelay: '0.65s' }}>
            {paths.map((p) => (
              <Link key={p.href} to={p.href} className="group text-start bg-black/35 backdrop-blur-md rounded-2xl p-5 border border-white/20 hover:border-primary/70 hover:-translate-y-1 transition-all duration-300 shadow-xl">
                <div className="flex items-center gap-3 mb-2">
                  <div className="h-10 w-10 rounded-xl bg-primary/25 flex items-center justify-center">
                    <p.icon className="h-5 w-5 text-white" />
                  </div>
                  <h3 className="text-lg font-bold text-white">{p.title}</h3>
                </div>
                <p className="text-sm text-white/80 mb-3">{p.desc}</p>
                <span className="text-sm font-semibold text-primary inline-flex items-center gap-1">
                  {p.cta}
                  <ArrowRight className="h-4 w-4 rtl:rotate-180 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform" />
                </span>
              </Link>
            ))}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 animate-slide-up" style={{ animationDelay: '0.7s' }}>
            {stats.map((stat, index) => (
              <div key={index} className="text-center bg-black/30 backdrop-blur-md rounded-2xl p-5 border border-white/20 shadow-xl">
                <div className="text-3xl md:text-4xl font-bold gradient-text mb-2 drop-shadow-md">
                  {stat.number}
                </div>
                <div className="text-sm text-white font-medium drop-shadow-sm">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Gradient Fade */}
      <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-background via-background/50 to-transparent" />
    </div>
  );
};

export default HeroSection;
