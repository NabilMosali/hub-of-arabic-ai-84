import React from 'react';
import { ArrowRight, Sparkles, Bot, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { Link } from 'react-router-dom';

const HeroSection = () => {
  const { t, isRTL } = useLanguage();

  const stats = [
    { number: '500+', label: isRTL ? 'أداة ذكية' : 'AI Tools' },
    { number: '50+', label: 'Workflow Automation Templates' },
    { number: '1000+', label: isRTL ? 'مقال ودرس' : 'Articles & Tutorials' },
    { number: '24/7', label: isRTL ? 'دعم متواصل' : 'Support' },
  ];

  return (
    <div className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
      {/* Background Video */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover"
        poster="https://wakeb.tech/_nuxt/hero-section.DiDkcUKb.png"
      >
        <source src="https://wakeb.tech/backend/home/home.mp4" type="video/mp4" />
      </video>
      
      {/* Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/60 to-background/90" />
      <div className="absolute inset-0 bg-gradient-hero opacity-30" />
      
      {/* Floating Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-20 h-20 bg-primary/20 rounded-full animate-float blur-xl" />
        <div className="absolute top-40 right-20 w-32 h-32 bg-secondary/20 rounded-full animate-float blur-xl" style={{ animationDelay: '1s' }} />
        <div className="absolute bottom-20 left-1/4 w-16 h-16 bg-accent/20 rounded-full animate-float blur-xl" style={{ animationDelay: '2s' }} />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center space-x-2 rtl:space-x-reverse bg-white/10 backdrop-blur-sm text-white border border-white/20 px-5 py-2.5 rounded-full mb-8 animate-fade-in">
            <Sparkles className="h-4 w-4" />
            <span className="text-sm font-medium">
              {isRTL ? 'منصة الذكاء الاصطناعي الأولى عربياً' : 'The First Arabic AI Platform'}
            </span>
          </div>

          {/* Main Heading */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-6 animate-slide-up leading-tight">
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
          <p className="text-xl md:text-2xl text-white/90 mb-4 animate-slide-up font-medium" style={{ animationDelay: '0.2s' }}>
            {isRTL 
              ? 'بوابتكم إلى عالم الذكاء الاصطناعي بالعربية والإنجليزية'
              : 'Your gateway to the world of AI in Arabic and English'
            }
          </p>

          {/* Description */}
          <p className="text-lg text-white/70 mb-10 max-w-2xl mx-auto animate-slide-up" style={{ animationDelay: '0.4s' }}>
            {isRTL 
              ? 'اكتشفوا أحدث أدوات ونماذج الذكاء الاصطناعي والموارد، من البرامج التعليمية إلى التطبيقات المتقدمة. نجعل الذكاء الاصطناعي في متناول المجتمع الناطق بالعربية.'
              : 'Discover the latest AI tools, models, and resources. From educational programs to advanced applications. We make AI accessible to the Arabic-speaking community.'
            }
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-14 animate-slide-up" style={{ animationDelay: '0.6s' }}>
            <Link to="/tools">
              <Button className="ai-button-primary text-lg px-8 py-6 group min-w-[200px]">
                <Bot className="h-5 w-5 mr-2 rtl:ml-2 rtl:mr-0" />
                {isRTL ? 'استكشف أدوات الذكاء الاصطناعي' : 'Explore AI Tools'}
                <ArrowRight className="h-5 w-5 ml-2 rtl:mr-2 rtl:ml-0 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform duration-200" />
              </Button>
            </Link>
            
            <Link to="/about">
              <Button variant="outline" className="text-lg px-8 py-6 group min-w-[200px] bg-white/10 border-white/30 text-white hover:bg-white/20 hover:text-white backdrop-blur-sm">
                <Zap className="h-5 w-5 mr-2 rtl:ml-2 rtl:mr-0" />
                {isRTL ? 'تعلم المزيد' : 'Learn More'}
              </Button>
            </Link>
            
            <Link to="/solutions">
              <Button variant="secondary" className="text-lg px-8 py-6 group min-w-[200px]">
                <Sparkles className="h-5 w-5 mr-2 rtl:ml-2 rtl:mr-0" />
                {isRTL ? 'حلول الذكاء الاصطناعي' : 'AI Solutions'}
              </Button>
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 animate-slide-up" style={{ animationDelay: '0.8s' }}>
            {stats.map((stat, index) => (
              <div key={index} className="text-center bg-white/5 backdrop-blur-sm rounded-2xl p-4 border border-white/10">
                <div className="text-3xl md:text-4xl font-bold gradient-text mb-2">
                  {stat.number}
                </div>
                <div className="text-sm text-white/70">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Wave */}
      <div className="absolute bottom-0 left-0 right-0">
        <svg
          className="w-full h-24"
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M0,60L48,65C96,70,192,80,288,75C384,70,480,50,576,45C672,40,768,50,864,55C960,60,1056,60,1152,65L1200,70L1200,120L0,120Z"
            fill="hsl(var(--background))"
          />
        </svg>
      </div>
    </div>
  );
};

export default HeroSection;
