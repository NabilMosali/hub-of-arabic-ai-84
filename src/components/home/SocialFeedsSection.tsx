import React, { useEffect, useRef, useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Facebook, ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

const FEED_HEIGHT = 520;
const FACEBOOK_URL = 'https://www.facebook.com/aihubnm';

const SocialFeedsSection: React.FC = () => {
  const { isRTL } = useLanguage();
  const feedRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const container = feedRef.current;
    if (!container) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setWidth(Math.floor(entry.contentRect.width));
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  // Preserve the working Facebook timeline parameters and its supported width.
  const feedWidth = Math.max(180, Math.min(500, width || 500));
  const feedSrc = `https://www.facebook.com/plugins/page.php?href=${encodeURIComponent(FACEBOOK_URL)}&tabs=timeline&width=${feedWidth}&height=${FEED_HEIGHT}&small_header=true&adapt_container_width=true&hide_cover=false&show_facepile=false&locale=${isRTL ? 'ar_AR' : 'en_US'}`;

  return (
    <section className="border-t border-border bg-muted/30 py-14 md:py-16">
      <div className="container mx-auto px-4">
        <div className="mb-8 text-center">
          <span className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-primary">
            <Facebook className="h-4 w-4" /> Facebook
          </span>
          <h2 className="heading-lg mb-3">{isRTL ? 'جديد AI HUB على فيسبوك' : 'AI HUB on Facebook'}</h2>
          <p className="mx-auto max-w-xl text-muted-foreground">
            {isRTL ? 'أخبارنا، تدريباتنا، وآخر مستجدات الذكاء الاصطناعي.' : 'Our news, training, and the latest in artificial intelligence.'}
          </p>
        </div>

        <div className="mx-auto w-full max-w-[502px] overflow-hidden rounded-lg border border-border bg-card shadow-sm">
          <div className="flex items-center gap-3 border-b border-border p-4 sm:p-5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Facebook className="h-6 w-6" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-base font-semibold text-card-foreground">AI HUB</h3>
              <p className="text-xs text-muted-foreground" dir="ltr">@aihubnm</p>
            </div>
            <Button asChild size="sm" variant="outline" className="shrink-0">
              <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer">
                {isRTL ? 'متابعة' : 'Follow'}
                <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" />
              </a>
            </Button>
          </div>
          <div ref={feedRef} className="flex h-[520px] w-full justify-center overflow-hidden bg-background">
            {width > 0 && (
              <iframe
                key={feedWidth + (isRTL ? 'ar' : 'en')}
                src={feedSrc}
                width={feedWidth}
                height={FEED_HEIGHT}
                className="block shrink-0 border-0"
                scrolling="no"
                allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                title="Facebook Page Feed"
                loading="lazy"
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default SocialFeedsSection;
