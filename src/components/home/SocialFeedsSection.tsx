import React, { useEffect, useRef, useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Facebook, Twitter } from 'lucide-react';

const FEED_HEIGHT = 520;

declare global {
  interface Window {
    twttr?: { widgets?: { load: (el?: HTMLElement) => void } };
  }
}

const useWidth = <T extends HTMLElement>() => {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.floor(e.contentRect.width)));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return { ref, width };
};

const SocialFeedsSection: React.FC = () => {
  const { isRTL } = useLanguage();
  const fb = useWidth<HTMLDivElement>();
  const twRef = useRef<HTMLDivElement>(null);
  const [twLoaded, setTwLoaded] = useState(false);
  const [twFailed, setTwFailed] = useState(false);

  // Facebook plugin accepts width 180–500px
  const fbWidth = Math.max(180, Math.min(500, fb.width || 500));
  const fbSrc = `https://www.facebook.com/plugins/page.php?href=${encodeURIComponent(
    'https://www.facebook.com/aihubnm'
  )}&tabs=timeline&width=${fbWidth}&height=${FEED_HEIGHT}&small_header=true&adapt_container_width=true&hide_cover=false&show_facepile=false&locale=${isRTL ? 'ar_AR' : 'en_US'}`;

  useEffect(() => {
    const container = twRef.current;
    if (!container) return;
    const render = () => window.twttr?.widgets?.load(container);
    const existing = document.querySelector<HTMLScriptElement>('script[src="https://platform.twitter.com/widgets.js"]');
    if (window.twttr?.widgets) render();
    else if (existing) existing.addEventListener('load', render);
    else {
      const s = document.createElement('script');
      s.src = 'https://platform.twitter.com/widgets.js';
      s.async = true;
      s.charset = 'utf-8';
      s.onload = render;
      s.onerror = () => setTwFailed(true);
      document.body.appendChild(s);
    }
    // X often returns an empty or rate-limited timeline; only count it as loaded when it has real height
    const check = () => {
      const f = container.querySelector('iframe');
      if (f && f.offsetHeight > 150) { setTwLoaded(true); return true; }
      return false;
    };
    const iv = setInterval(() => { if (check()) clearInterval(iv); }, 500);
    const t = setTimeout(() => { clearInterval(iv); if (!check()) setTwFailed(true); }, 7000);
    return () => { clearInterval(iv); clearTimeout(t); };
  }, []);

  const isDark = typeof document !== 'undefined' && document.documentElement.classList.contains('dark');

  const Header = ({ icon, href, brand }: { icon: React.ReactNode; href: string; brand: string }) => (
    <div className="flex items-center gap-3 p-4 border-b">
      <div className={`w-10 h-10 rounded-full flex items-center justify-center text-primary-foreground ${brand}`}>{icon}</div>
      <div>
        <h3 className="font-semibold text-foreground">{isRTL ? 'مركز الذكاء الاصطناعي' : 'AI Hub'}</h3>
        <p className="text-xs text-muted-foreground">@aihubnm</p>
      </div>
      <a href={href} target="_blank" rel="noopener noreferrer"
        className="ms-auto px-4 py-2 bg-primary text-primary-foreground text-sm font-medium rounded-full hover:opacity-90 transition-opacity">
        {isRTL ? 'متابعة' : 'Follow'}
      </a>
    </div>
  );

  return (
    <section className="py-16 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="heading-lg mb-4">{isRTL ? 'تابعنا على وسائل التواصل' : 'Follow Us on Social Media'}</h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            {isRTL ? 'آخر منشوراتنا على فيسبوك وتغريداتنا على X' : 'Our latest Facebook posts and X tweets'}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-5xl mx-auto">
          <div className="bg-card rounded-2xl border shadow-sm overflow-hidden flex flex-col">
            <Header icon={<Facebook className="w-5 h-5" />} href="https://www.facebook.com/aihubnm" brand="bg-primary" />
            <div ref={fb.ref} className="w-full flex justify-center bg-background" style={{ height: FEED_HEIGHT }}>
              {fb.width > 0 && (
                <iframe
                  key={fbWidth + (isRTL ? 'ar' : 'en')}
                  src={fbSrc}
                  width={fbWidth}
                  height={FEED_HEIGHT}
                  style={{ border: 'none', overflow: 'hidden' }}
                  scrolling="no"
                  frameBorder="0"
                  allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                  title="Facebook Page Feed"
                  loading="lazy"
                />
              )}
            </div>
          </div>

          <div className="bg-card rounded-2xl border shadow-sm overflow-hidden flex flex-col">
            <Header icon={<Twitter className="w-5 h-5" />} href="https://x.com/aihubnm" brand="bg-foreground text-background" />
            <div className="relative w-full bg-background overflow-y-auto" style={{ height: FEED_HEIGHT }}>
              <div ref={twRef} className={twFailed && !twLoaded ? 'hidden' : 'px-2'}>
                <a className="twitter-timeline" data-height={String(FEED_HEIGHT)} data-theme={isDark ? 'dark' : 'light'}
                  data-lang={isRTL ? 'ar' : 'en'} data-chrome="noheader nofooter noborders transparent"
                  href="https://twitter.com/aihubnm?ref_src=twsrc%5Etfw">
                  {isRTL ? 'جارٍ تحميل التغريدات…' : 'Loading tweets…'}
                </a>
              </div>
              {twFailed && !twLoaded && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6">
                  <Twitter className="w-14 h-14 text-muted-foreground/40 mb-4" />
                  <p className="text-muted-foreground mb-4">
                    {isRTL ? 'تعذّر عرض التغريدات هنا حالياً. شاهدها مباشرة على صفحتنا.' : "Tweets couldn't load here. View them on our page."}
                  </p>
                  <a href="https://x.com/aihubnm" target="_blank" rel="noopener noreferrer"
                    className="px-6 py-2 bg-primary text-primary-foreground rounded-full hover:opacity-90">
                    {isRTL ? 'زيارة صفحتنا على X' : 'Visit us on X'}
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SocialFeedsSection;
