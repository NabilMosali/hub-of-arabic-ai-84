import React from 'react';
import { ArrowRight, Sparkles, Bot, Mail, Phone, Briefcase } from 'lucide-react';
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
    <div className="relative h-screen flex items-center justify-center overflow-hidden">
      {/* Background Video - Full visibility like wakeb.tech */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover scale-105"
        poster="https://wakeb.tech/_nuxt/hero-section.DiDkcUKb.png"
      >
        <source src="https://wakeb.tech/backend/home/home.mp4" type="video/mp4" />
      </video>
      
      {/* Overlay for better text readability */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/30 to-black/60" />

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
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-8 animate-slide-up" style={{ animationDelay: '0.6s' }}>
            <Link to="/tools">
              <Button className="ai-button-primary text-lg px-8 py-6 group min-w-[200px] shadow-xl">
                <Bot className="h-5 w-5 mr-2 rtl:ml-2 rtl:mr-0" />
                {isRTL ? 'استكشف أدوات الذكاء الاصطناعي' : 'Explore AI Tools'}
                <ArrowRight className="h-5 w-5 ml-2 rtl:mr-2 rtl:ml-0 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform duration-200" />
              </Button>
            </Link>
            
            <Link to="/portfolio">
              <Button variant="outline" className="text-lg px-8 py-6 group min-w-[200px] bg-white/10 border-white/40 text-white hover:bg-white/20 hover:text-white backdrop-blur-md shadow-xl">
                <Briefcase className="h-5 w-5 mr-2 rtl:ml-2 rtl:mr-0" />
                Portfolio
              </Button>
            </Link>
          </div>

          {/* Contact Info Row */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-14 animate-slide-up" style={{ animationDelay: '0.7s' }}>
            <a href="tel:+967770336665" className="flex items-center gap-3 px-6 py-3 bg-white/10 backdrop-blur-md border border-white/20 rounded-full hover:bg-white/20 transition-colors group">
              <Phone className="h-5 w-5 text-green-400" />
              <span className="text-white font-medium" dir="ltr">+967-770336665</span>
            </a>
            <a href="mailto:info@aihubnm.com" className="flex items-center gap-3 px-6 py-3 bg-white/10 backdrop-blur-md border border-white/20 rounded-full hover:bg-white/20 transition-colors group">
              <Mail className="h-5 w-5 text-blue-400" />
              <span className="text-white font-medium">info@aihubnm.com</span>
            </a>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 animate-slide-up" style={{ animationDelay: '0.8s' }}>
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
