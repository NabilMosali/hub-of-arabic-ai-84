import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';

export interface PageHeroProps {
  image: string;
  badge: { ar: string; en: string };
  title: { ar: string; en: string };
  highlight?: { ar: string; en: string };
  description: { ar: string; en: string };
  primary?: { ar: string; en: string; href: string; icon?: LucideIcon };
  secondary?: { ar: string; en: string; href: string; icon?: LucideIcon };
  stats?: { value: string; ar: string; en: string }[];
  children?: React.ReactNode;
}

/** Shared page header matching the homepage hero: image background, badge, headline, two CTAs and stats. */
const PageHero: React.FC<PageHeroProps> = ({ image, badge, title, highlight, description, primary, secondary, stats, children }) => {
  const { isRTL } = useLanguage();
  const L = (x: { ar: string; en: string }) => (isRTL ? x.ar : x.en);
  const PIcon = primary?.icon;
  const SIcon = secondary?.icon;

  return (
    <section className="relative overflow-hidden pt-28 pb-14 md:pt-36 md:pb-20" dir={isRTL ? 'rtl' : 'ltr'}>
      <img src={image} alt="" aria-hidden="true" width={1920} height={1088} className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/60 to-background" />

      <div className="container relative z-10 mx-auto px-4">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/15 px-5 py-2 text-sm font-semibold text-foreground backdrop-blur-md">
            <Sparkles className="h-4 w-4 text-primary" />
            {L(badge)}
          </div>

          <h1 className={`mb-5 text-4xl font-bold leading-tight text-foreground sm:text-5xl md:text-6xl ${isRTL ? 'leading-[1.35]' : ''}`}>
            {L(title)}{highlight && <><br className="hidden sm:block" /> <span className="gradient-text">{L(highlight)}</span></>}
          </h1>

          <p className={`mx-auto mb-8 max-w-2xl text-base text-muted-foreground md:text-lg ${isRTL ? 'leading-loose' : 'leading-relaxed'}`}>
            {L(description)}
          </p>

          {(primary || secondary) && (
            <div className="mb-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              {primary && (
                <Button asChild size="lg" className="ai-button-primary min-w-[200px]">
                  <Link to={primary.href}>
                    {PIcon && <PIcon className="h-5 w-5" />}
                    {L(primary)}
                    <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                  </Link>
                </Button>
              )}
              {secondary && (
                <Button asChild size="lg" variant="outline" className="min-w-[200px] bg-background/40 backdrop-blur-md">
                  <Link to={secondary.href}>
                    {SIcon && <SIcon className="h-5 w-5" />}
                    {L(secondary)}
                  </Link>
                </Button>
              )}
            </div>
          )}

          {children}

          {stats && stats.length > 0 && (
            <div className="mx-auto mt-4 grid max-w-3xl grid-cols-2 gap-3 md:grid-cols-4">
              {stats.map((s) => (
                <div key={s.en} className="rounded-xl border border-border/60 bg-card/50 p-4 backdrop-blur-md">
                  <div className="text-2xl font-bold gradient-text md:text-3xl">{s.value}</div>
                  <div className="mt-1 text-xs text-muted-foreground md:text-sm">{L(s)}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default PageHero;
