import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Mail, Phone, Rocket } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

const Announcement: React.FC = () => {
  const { isRTL, t } = useLanguage();

  return (
    <section id="announcement" aria-label="AI HUB announcement" className="py-12">
      <div className="container mx-auto px-4">
        <Card className="overflow-hidden">
          <CardContent className="p-0">
            <div className={`grid grid-cols-1 md:grid-cols-2 gap-0 items-stretch ${isRTL ? 'rtl' : ''}`} dir={isRTL ? 'rtl' : 'ltr'}>
              {/* Text */}
              <div className="p-8 flex flex-col justify-center">
                <div className="flex items-center gap-2 text-primary mb-3">
                  <Rocket className="h-5 w-5" />
                  <span className="text-sm font-medium">{t('announcement.badge')}</span>
                </div>
                <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
                  {t('announcement.title')}
                </h2>
                <p 
                  className="text-muted-foreground leading-relaxed mb-3"
                  dangerouslySetInnerHTML={{ __html: t('announcement.intro') }}
                />
                <p className="text-muted-foreground leading-relaxed mb-4">
                  {t('announcement.story')}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                  <div className="ai-card p-4">
                    <p className="text-foreground">{t('announcement.feature1')}</p>
                  </div>
                  <div className="ai-card p-4">
                    <p className="text-foreground">{t('announcement.feature2')}</p>
                  </div>
                  <div className="ai-card p-4">
                    <p className="text-foreground">{t('announcement.feature3')}</p>
                  </div>
                  <div className="ai-card p-4">
                    <p className="text-foreground">{t('announcement.feature4')}</p>
                  </div>
                  <div className="ai-card p-4">
                    <p className="text-foreground">{t('announcement.feature5')}</p>
                  </div>
                </div>

                <p className="text-foreground font-medium mb-4">
                  {t('announcement.goal')}
                </p>

                <div className="flex flex-wrap gap-3">
                  <a href="mailto:info@aihubnm.com">
                    <Button className="ai-button-primary" aria-label="send email">
                      <Mail className="h-4 w-4 mr-2 rtl:ml-2 rtl:mr-0" />
                      {t('announcement.emailButton')}
                    </Button>
                  </a>
                  <a href="tel:+967770336665">
                    <Button variant="outline">
                      <Phone className="h-4 w-4 mr-2 rtl:ml-2 rtl:mr-0" />
                      {t('announcement.phoneButton')}
                    </Button>
                  </a>
                </div>
              </div>

              {/* Image */}
              <div className="relative min-h-[260px] md:min-h-full">
                <img
                  src="/nabil-mosali.jpg"
                  alt={t('announcement.imageAlt')}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
};

export default Announcement;
