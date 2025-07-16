import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MessageCircle, Twitter, Github, Linkedin, ExternalLink } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

const Footer = () => {
  const { t, isRTL } = useLanguage();

  const footerSections = [
    {
      title: 'AI Tools',
      links: [
        { name: 'Writing Tools', href: '/tools?category=writing' },
        { name: 'Image Generation', href: '/tools?category=image' },
        { name: 'Video Tools', href: '/tools?category=video' },
        { name: 'Code Assistants', href: '/tools?category=code' },
      ]
    },
    {
      title: 'Resources',
      links: [
        { name: t('nav.blog'), href: '/blog' },
        { name: t('nav.news'), href: '/news' },
        { name: t('nav.videos'), href: '/videos' },
        { name: t('nav.models'), href: '/models' },
      ]
    },
    {
      title: 'Community',
      links: [
        { name: t('nav.about'), href: '/about' },
        { name: t('nav.contact'), href: '/contact' },
        { name: t('nav.join'), href: '/join' },
        { name: 'Contributors', href: '/contributors' },
      ]
    },
    {
      title: 'Legal',
      links: [
        { name: 'Privacy Policy', href: '/privacy' },
        { name: 'Terms of Service', href: '/terms' },
        { name: 'Cookie Policy', href: '/cookies' },
        { name: 'Disclaimer', href: '/disclaimer' },
      ]
    }
  ];

  const socialLinks = [
    { name: 'Twitter', icon: Twitter, href: 'https://twitter.com/aihub' },
    { name: 'GitHub', icon: Github, href: 'https://github.com/aihub' },
    { name: 'LinkedIn', icon: Linkedin, href: 'https://linkedin.com/company/aihub' },
    { name: 'Email', icon: Mail, href: 'mailto:info@aihub.com' },
    { name: 'WhatsApp', icon: MessageCircle, href: 'https://wa.me/your-number' },
  ];

  return (
    <footer className="bg-muted/30 border-t border-border">
      <div className="container mx-auto px-4 py-12">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand Section */}
          <div className="lg:col-span-1">
            <Link to="/" className="flex items-center space-x-2 rtl:space-x-reverse mb-4">
              <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-ai">
                <span className="text-white font-bold text-lg">AI</span>
              </div>
              <span className="font-bold text-xl gradient-text ltr-override">AI HUB</span>
            </Link>
            <p className="text-muted-foreground text-sm mb-4 max-w-xs">
              {isRTL 
                ? 'منصتكم الشاملة لأدوات ومصادر الذكاء الاصطناعي باللغة العربية والإنجليزية'
                : 'Your comprehensive platform for AI tools and resources in Arabic & English'
              }
            </p>
            
            {/* Social Links */}
            <div className="flex items-center space-x-3 rtl:space-x-reverse">
              {socialLinks.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target={social.href.startsWith('http') ? '_blank' : undefined}
                  rel={social.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                  className="flex items-center justify-center w-9 h-9 rounded-lg bg-background border border-border hover:bg-primary hover:border-primary hover:text-primary-foreground transition-colors duration-200"
                  aria-label={social.name}
                >
                  <social.icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Footer Sections */}
          {footerSections.map((section) => (
            <div key={section.title}>
              <h3 className="font-semibold text-foreground mb-4">{section.title}</h3>
              <ul className="space-y-2">
                {section.links.map((link) => (
                  <li key={link.name}>
                    <Link
                      to={link.href}
                      className="text-muted-foreground hover:text-primary transition-colors duration-200 text-sm flex items-center group"
                    >
                      {link.name}
                      {link.href.startsWith('http') && (
                        <ExternalLink className="h-3 w-3 ml-1 opacity-0 group-hover:opacity-100 transition-opacity" />
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Newsletter Section */}
        <div className="mt-12 pt-8 border-t border-border">
          <div className="max-w-md">
            <h3 className="font-semibold text-foreground mb-2">
              {isRTL ? 'اشترك في النشرة الإخبارية' : 'Subscribe to our newsletter'}
            </h3>
            <p className="text-muted-foreground text-sm mb-4">
              {isRTL 
                ? 'احصل على آخر أخبار وأدوات الذكاء الاصطناعي مباشرة في بريدك الإلكتروني'
                : 'Get the latest AI news and tools delivered directly to your inbox'
              }
            </p>
            <div className="flex space-x-2 rtl:space-x-reverse">
              <input
                type="email"
                placeholder={isRTL ? 'أدخل بريدك الإلكتروني' : 'Enter your email'}
                className="flex-1 px-3 py-2 text-sm bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
              <button className="ai-button-primary text-sm">
                {isRTL ? 'اشتراك' : 'Subscribe'}
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-8 pt-8 border-t border-border flex flex-col sm:flex-row justify-between items-center space-y-4 sm:space-y-0">
          <p className="text-muted-foreground text-sm">
            © 2024 AI HUB. {isRTL ? 'جميع الحقوق محفوظة' : 'All rights reserved'}.
          </p>
          <div className="flex items-center space-x-4 rtl:space-x-reverse text-sm text-muted-foreground">
            <span>
              {isRTL ? 'تأسست بواسطة' : 'Founded by'}{' '}
              <a 
                href="https://linkedin.com/in/nabilmosali" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                Nabil Mosali
              </a>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;