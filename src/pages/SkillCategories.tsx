import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Search, LayoutGrid, Store } from 'lucide-react';
import occupations from '@/data/skillOccupations.json';
import { fmt } from './SkillsStore';
import { SkillsNav } from './SkillsHubPages';

export const occLabel = (s: string) => s.replace(/-\d{6}$/, '').replace(/-/g, ' ');

const SkillCategories = () => {
  const { isRTL } = useLanguage();
  const t = (ar: string, en: string) => (isRTL ? ar : en);
  const [q, setQ] = useState('');
  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    return (occupations as [string, number][]).filter(([o]) => !term || occLabel(o).includes(term));
  }, [q]);

  return (
    <div className="container mx-auto px-4 py-10" dir={isRTL ? 'rtl' : 'ltr'}>
      <SkillsNav />
      <header className="text-center mb-8">
        <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 text-primary px-4 py-1 text-sm mb-3">
          <LayoutGrid className="w-4 h-4" /> {t('تصنيفات المهارات', 'Skill Categories')}
        </div>
        <h1 className="text-3xl md:text-4xl font-bold mb-2">{t('تصفّح المهارات حسب المهنة', 'Browse skills by occupation')}</h1>
        <p className="text-muted-foreground">
          {t(`${occupations.length} تصنيفاً مهنياً — الأرقام تمثل عدد المهارات في المصدر الأصلي.`,
             `${occupations.length} occupations — counts reflect the original source catalog.`)}
        </p>
      </header>
      <div className="flex flex-col md:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute top-1/2 -translate-y-1/2 start-3 w-4 h-4 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} className="ps-9" placeholder={t('ابحث عن تصنيف…', 'Search categories…')} />
        </div>
        <Button asChild variant="outline"><Link to="/skills-store"><Store className="w-4 h-4 me-2" />{t('كل المهارات', 'All skills')}</Link></Button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {list.map(([o, c]) => (
          <Link key={o} to={`/skills-store?cat=${encodeURIComponent(o)}`}>
            <Card className="h-full hover:border-primary transition-colors">
              <CardContent className="p-4 flex items-center justify-between gap-3">
                <span className="capitalize font-medium text-sm">{occLabel(o)}</span>
                <span className="text-xs rounded-full bg-primary/10 text-primary px-2 py-0.5 shrink-0">{fmt(c)}</span>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
      {!list.length && <p className="text-center text-muted-foreground py-10">{t('لا توجد نتائج', 'No results')}</p>}
    </div>
  );
};

export default SkillCategories;
