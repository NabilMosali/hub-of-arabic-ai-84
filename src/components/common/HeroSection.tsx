import React from 'react';
import { ArrowRight, Sparkles, Bot, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { Link } from 'react-router-dom';
import heroImage from '@/assets/ai-hub-hero.jpg';

const HeroSection = () => {
  const { t, isRTL } = useLanguage();

  const stats = [
    { number: '500+', label: isRTL ? 'أداة ذكية' : 'AI Tools' },
    { number: '50+', label: 'Workflow Automation Templates' },
    { number: '1000+', label: isRTL ? 'مقال ودرس' : 'Articles & Tutorials' },
    { number: '24/7', label: isRTL ? 'دعم متواصل' : 'Support' },
  ];

  return (
    <div className="relative min-h-[80vh] flex items-center justify-center overflow-hidden">
      {/* Background */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-10"
        style={{ backgroundImage: `url(${heroImage})` }}
      />
      <div className="absolute inset-0 bg-gradient-hero opacity-20" />
      
      {/* Floating Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-10 w-20 h-20 bg-primary/10 rounded-full animate-float" />
        <div className="absolute top-40 right-20 w-32 h-32 bg-secondary/10 rounded-full animate-float" style={{ animationDelay: '1s' }} />
        <div className="absolute bottom-20 left-1/4 w-16 h-16 bg-accent/10 rounded-full animate-float" style={{ animationDelay: '2s' }} />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center space-x-2 rtl:space-x-reverse bg-primary/10 text-primary px-4 py-2 rounded-full mb-6 animate-fade-in">
            <Sparkles className="h-4 w-4" />
            <span className="text-sm font-medium">
              {isRTL ? 'منصة الذكاء الاصطناعي الأولى عربياً' : 'Leading Arabic AI Platform'}
            </span>
          </div>

          {/* Main Heading */}
          <h1 className="heading-xl gradient-text mb-6 animate-slide-up">
            {t('hero.title')}
          </h1>

          {/* Subtitle */}
          <p className="text-xl text-muted-foreground mb-4 animate-slide-up" style={{ animationDelay: '0.2s' }}>
            {t('hero.subtitle')}
          </p>

          {/* Description */}
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto animate-slide-up" style={{ animationDelay: '0.4s' }}>
            {t('hero.description')}
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4 rtl:sm:space-x-reverse mb-12 animate-slide-up" style={{ animationDelay: '0.6s' }}>
            <Link to="/tools">
              <Button className="ai-button-primary text-lg px-8 py-3 group">
                <Bot className="h-5 w-5 mr-2 rtl:ml-2 rtl:mr-0" />
                {t('hero.cta.tools')}
                <ArrowRight className="h-5 w-5 ml-2 rtl:mr-2 rtl:ml-0 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform duration-200" />
              </Button>
            </Link>
            
            <Link to="/about">
              <Button variant="outline" className="text-lg px-8 py-3 group">
                <Zap className="h-5 w-5 mr-2 rtl:ml-2 rtl:mr-0" />
                {t('hero.cta.learn')}
              </Button>
            </Link>
            
            <Link to="/about#solutions">
              <Button variant="secondary" className="text-lg px-8 py-3 group">
                <Sparkles className="h-5 w-5 mr-2 rtl:ml-2 rtl:mr-0" />
                {isRTL ? 'حلول الذكاء الاصطناعي' : 'AI Solutions'}
              </Button>
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 animate-slide-up" style={{ animationDelay: '0.8s' }}>
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-2xl md:text-3xl font-bold gradient-text mb-2">
                  {stat.number}
                </div>
                <div className="text-sm text-muted-foreground">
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
          className="w-full h-20"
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