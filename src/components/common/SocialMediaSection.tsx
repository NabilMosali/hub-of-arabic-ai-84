import React, { useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Facebook, Twitter, Instagram, Linkedin } from 'lucide-react';

const SocialMediaSection = () => {
  const { t, isRTL } = useLanguage();

  const socialLinks = [
    {
      name: 'Facebook',
      icon: <Facebook className="h-8 w-8" />,
      url: 'https://www.facebook.com/aihubnm',
      color: 'hover:bg-[#1877F2]',
      embedUrl: 'https://www.facebook.com/plugins/page.php?href=https%3A%2F%2Fwww.facebook.com%2Faihubnm&tabs=timeline&width=340&height=500&small_header=false&adapt_container_width=true&hide_cover=false&show_facepile=true'
    },
    {
      name: 'Twitter',
      icon: <Twitter className="h-8 w-8" />,
      url: 'https://twitter.com/aihubnm',
      color: 'hover:bg-[#1DA1F2]',
      embedId: 'aihubnm'
    },
    {
      name: 'Instagram',
      icon: <Instagram className="h-8 w-8" />,
      url: 'https://www.instagram.com/aihubnm',
      color: 'hover:bg-gradient-to-br hover:from-[#833AB4] hover:via-[#FD1D1D] hover:to-[#F77737]'
    },
    {
      name: 'LinkedIn',
      icon: <Linkedin className="h-8 w-8" />,
      url: 'https://www.linkedin.com/in/aihubnm',
      color: 'hover:bg-[#0A66C2]'
    }
  ];

  useEffect(() => {
    // Load Twitter widget script
    const twitterScript = document.createElement('script');
    twitterScript.src = 'https://platform.twitter.com/widgets.js';
    twitterScript.async = true;
    twitterScript.charset = 'utf-8';
    document.body.appendChild(twitterScript);

    return () => {
      // Cleanup
      const existingScript = document.querySelector('script[src="https://platform.twitter.com/widgets.js"]');
      if (existingScript) {
        existingScript.remove();
      }
    };
  }, []);

  return (
    <section className="py-16 bg-gradient-to-br from-[hsl(var(--primary)/0.1)] via-background to-[hsl(var(--secondary)/0.1)]">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold gradient-text mb-4">
            {isRTL ? 'تابعنا على وسائل التواصل الاجتماعي' : 'Follow Us on Social Media'}
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            {isRTL ? 'ابقَ على اطلاع بأحدث أخبار AI HUB والمحتوى الحصري' : 'Stay updated with the latest AI HUB news and exclusive content'}
          </p>
        </div>

        {/* Social Icons */}
        <div className="flex justify-center gap-6 mb-12">
          {socialLinks.map((social) => (
            <a
              key={social.name}
              href={social.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`
                group relative p-4 rounded-2xl bg-card border border-border
                transition-all duration-300 hover:scale-110 hover:shadow-xl
                hover:border-transparent ${social.color} hover:text-white
              `}
              aria-label={social.name}
            >
              <div className="transition-transform duration-300 group-hover:scale-110">
                {social.icon}
              </div>
              <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-sm font-medium text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                {social.name}
              </span>
            </a>
          ))}
        </div>

        {/* Embedded Feeds Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {/* Facebook Feed */}
          <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-lg hover:shadow-xl transition-shadow">
            <div className="bg-[#1877F2] px-4 py-3 flex items-center gap-3">
              <Facebook className="h-5 w-5 text-white" />
              <span className="text-white font-semibold">Facebook</span>
            </div>
            <div className="p-4">
              <iframe
                src="https://www.facebook.com/plugins/page.php?href=https%3A%2F%2Fwww.facebook.com%2Faihubnm&tabs=timeline&width=100%25&height=400&small_header=false&adapt_container_width=true&hide_cover=false&show_facepile=true"
                width="100%"
                height="400"
                style={{ border: 'none', overflow: 'hidden' }}
                scrolling="no"
                frameBorder="0"
                allowFullScreen
                allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                title="Facebook Feed"
              />
            </div>
          </div>

          {/* Twitter Feed */}
          <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-lg hover:shadow-xl transition-shadow">
            <div className="bg-[#1DA1F2] px-4 py-3 flex items-center gap-3">
              <Twitter className="h-5 w-5 text-white" />
              <span className="text-white font-semibold">Twitter / X</span>
            </div>
            <div className="p-4 h-[400px] overflow-auto">
              <a
                className="twitter-timeline"
                data-height="380"
                data-theme="light"
                data-chrome="noheader nofooter"
                href="https://twitter.com/aihubnm?ref_src=twsrc%5Etfw"
              >
                {isRTL ? 'تغريدات AI HUB' : 'Tweets by AI HUB'}
              </a>
            </div>
          </div>

          {/* Instagram / LinkedIn Combined Card */}
          <div className="space-y-6">
            {/* Instagram Card */}
            <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-lg hover:shadow-xl transition-shadow">
              <div className="bg-gradient-to-r from-[#833AB4] via-[#FD1D1D] to-[#F77737] px-4 py-3 flex items-center gap-3">
                <Instagram className="h-5 w-5 text-white" />
                <span className="text-white font-semibold">Instagram</span>
              </div>
              <div className="p-6 text-center">
                <a
                  href="https://www.instagram.com/aihubnm"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-[#833AB4] via-[#FD1D1D] to-[#F77737] text-white rounded-full font-medium hover:opacity-90 transition-opacity"
                >
                  <Instagram className="h-5 w-5" />
                  {isRTL ? 'تابعنا على انستغرام' : 'Follow on Instagram'}
                </a>
                <p className="text-sm text-muted-foreground mt-4">
                  @aihubnm
                </p>
              </div>
            </div>

            {/* LinkedIn Card */}
            <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-lg hover:shadow-xl transition-shadow">
              <div className="bg-[#0A66C2] px-4 py-3 flex items-center gap-3">
                <Linkedin className="h-5 w-5 text-white" />
                <span className="text-white font-semibold">LinkedIn</span>
              </div>
              <div className="p-6 text-center">
                <a
                  href="https://www.linkedin.com/in/aihubnm"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#0A66C2] text-white rounded-full font-medium hover:opacity-90 transition-opacity"
                >
                  <Linkedin className="h-5 w-5" />
                  {isRTL ? 'تواصل معنا' : 'Connect with Us'}
                </a>
                <p className="text-sm text-muted-foreground mt-4">
                  AI HUB
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Call to Action */}
        <div className="text-center mt-12">
          <p className="text-muted-foreground">
            {isRTL 
              ? '🌟 انضم إلى مجتمعنا المتنامي وكن جزءاً من ثورة الذكاء الاصطناعي' 
              : '🌟 Join our growing community and be part of the AI revolution'
            }
          </p>
        </div>
      </div>
    </section>
  );
};

export default SocialMediaSection;
