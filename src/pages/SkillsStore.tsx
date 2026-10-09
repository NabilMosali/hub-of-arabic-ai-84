import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useLanguage } from '@/contexts/LanguageContext';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, Star, GitFork, Store, ChevronLeft, ChevronRight, X } from 'lucide-react';
import occupationsData from '@/data/skillOccupations.json';
import { SkillsNav } from './SkillsHubPages';

export interface Skill {
  id: string; external_id: string; name: string; description: string | null; author: string | null;
  author_avatar: string | null; occupation: string | null; github_url: string | null; branch: string | null;
  path: string | null; stars: number; forks: number; installs: number; source_updated_at: string | null; source: string;
}

const PAGE_SIZE = 24;
export const humanize = (s?: string | null) => (s ?? '').replace(/-/g, ' ');
export const fmt = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k` : String(n));
// Simple Supabase-free typing for the new tables
const db = supabase as any;

const SkillsStore = () => {
  const { isRTL } = useLanguage();
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState(params.get('q') ?? '');
  const [debounced, setDebounced] = useState(q);
  const occupation = params.get('cat') ?? 'all';
  const author = params.get('author') ?? '';
  const sort = params.get('sort') ?? 'stars';
  const page = Math.max(1, Number(params.get('page')) || 1);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cats, setCats] = useState<string[]>([]);

  const setParam = (k: string, v: string) => {
    const n = new URLSearchParams(params);
    if (v && v !== 'all') n.set(k, v); else n.delete(k);
    if (k !== 'page') n.delete('page');
    setParams(n, { replace: true });
  };

  useEffect(() => { const t = setTimeout(() => setDebounced(q.trim()), 300); return () => clearTimeout(t); }, [q]);
  useEffect(() => { if ((params.get('q') ?? '') !== debounced) setParam('q', debounced); }, [debounced]);

  useEffect(() => {
    setCats((occupationsData as [string, number][]).map(([o]) => o).sort());
  }, []);

  useEffect(() => {
    let cancel = false;
    setLoading(true); setError('');
    let query = db.from('skills').select('*', { count: 'exact' });
    const term = (params.get('q') ?? '').replace(/[%,()]/g, ' ').trim();
    if (term) query = query.or(`name.ilike.%${term}%,description.ilike.%${term}%,author.ilike.%${term}%`);
    if (occupation !== 'all') query = query.eq('occupation', occupation);
    if (author) query = query.eq('author', author);
    const src = params.get('src');
    if (src === 'custom') query = query.eq('source', 'custom');
    else if (src === 'github') query = query.neq('source', 'custom');
    const col = sort === 'recent' ? 'source_updated_at' : sort === 'name' ? 'name' : sort === 'forks' ? 'forks' : 'stars';
    query = query.order(col, { ascending: sort === 'name', nullsFirst: false }).order('name')
      .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
    query.then(({ data, count, error }: any) => {
      if (cancel) return;
      if (error) setError(error.message);
      setSkills(data ?? []); setTotal(count ?? 0); setLoading(false);
    });
    return () => { cancel = true; };
  }, [params]);

  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const t = (ar: string, en: string) => (isRTL ? ar : en);

  return (
    <div className="container mx-auto px-4 py-10" dir={isRTL ? 'rtl' : 'ltr'}>
      <SkillsNav />
      <header className="text-center mb-8">
        <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 text-primary px-4 py-1 text-sm mb-3">
          <Store className="w-4 h-4" /> {t('متجر المهارات', 'Skills Store')}
        </div>
        <h1 className="text-3xl md:text-4xl font-bold mb-2">{t('اكتشف مهارات وكلاء الذكاء الاصطناعي', 'Discover AI Agent Skills')}</h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          {t('مهارات SKILL.md مفتوحة المصدر من GitHub — ابحث، صفِّ، وافتح الملف الأصلي مباشرة.',
             'Open-source SKILL.md skills from GitHub — search, filter, and open the original file.')}
        </p>
        <Button asChild variant="outline" size="sm" className="mt-4">
          <Link to="/skills-store/categories">{t('تصفّح كل التصنيفات', 'Browse all categories')}</Link>
        </Button>
      </header>

      <div className="flex flex-col md:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="absolute top-1/2 -translate-y-1/2 start-3 w-4 h-4 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} className="ps-9"
            placeholder={t('ابحث بالاسم أو الوصف أو المؤلف…', 'Search by name, description or author…')} />
        </div>
        <Select value={occupation} onValueChange={(v) => setParam('cat', v)}>
          <SelectTrigger className="md:w-64"><SelectValue placeholder={t('التصنيف', 'Category')} /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('كل التصنيفات', 'All categories')}</SelectItem>
            {cats.map((c) => <SelectItem key={c} value={c} className="capitalize">{humanize(c.replace(/-\d{6}$/, ''))}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={params.get('src') ?? 'all'} onValueChange={(v) => setParam('src', v)}>
          <SelectTrigger className="md:w-44"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('كل المصادر', 'All sources')}</SelectItem>
            <SelectItem value="custom">{t('مهارات AI HUB', 'AI HUB skills')}</SelectItem>
            <SelectItem value="github">GitHub</SelectItem>
          </SelectContent>
        </Select>
        <Select value={sort} onValueChange={(v) => setParam('sort', v)}>
          <SelectTrigger className="md:w-48"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="stars">{t('الأكثر نجوماً', 'Most stars')}</SelectItem>
            <SelectItem value="forks">{t('الأكثر نسخاً', 'Most forks')}</SelectItem>
            <SelectItem value="recent">{t('الأحدث تحديثاً', 'Recently updated')}</SelectItem>
            <SelectItem value="name">{t('الاسم (أ-ي)', 'Name (A-Z)')}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center gap-2 mb-6 text-sm text-muted-foreground flex-wrap">
        <span>{loading ? t('جارٍ التحميل…', 'Loading…') : t(`${total.toLocaleString()} مهارة`, `${total.toLocaleString()} skills`)}</span>
        {author && (
          <Badge variant="secondary" className="gap-1 cursor-pointer" onClick={() => setParam('author', '')}>
            {t('المؤلف', 'Author')}: {author} <X className="w-3 h-3" />
          </Badge>
        )}
      </div>

      {error && <p className="text-destructive text-center py-8">{t('تعذّر تحميل المهارات.', 'Could not load skills.')}</p>}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading
          ? Array.from({ length: 9 }).map((_, i) => <Skeleton key={i} className="h-44 rounded-xl" />)
          : skills.map((s) => (
            <Link key={s.id} to={`/skills-store/${s.id}`} className="group">
              <Card className="h-full transition hover:border-primary/50 hover:-translate-y-0.5">
                <CardContent className="p-5 flex flex-col h-full">
                  <div className="flex items-center gap-3 mb-3">
                    {s.author_avatar
                      ? <img src={s.author_avatar} alt="" loading="lazy" className="w-9 h-9 rounded-full" />
                      : <div className="w-9 h-9 rounded-full bg-muted" />}
                    <div className="min-w-0">
                      <h3 className="font-semibold truncate group-hover:text-primary" dir="ltr">{s.name}</h3>
                      <p className="text-xs text-muted-foreground truncate" dir="ltr">@{s.author}</p>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-3 flex-1" dir="auto">{s.description}</p>
                  <div className="flex items-center gap-3 mt-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><Star className="w-3.5 h-3.5" />{fmt(s.stars)}</span>
                    <span className="flex items-center gap-1"><GitFork className="w-3.5 h-3.5" />{fmt(s.forks)}</span>
                    {s.occupation && <Badge variant="outline" className="ms-auto capitalize truncate max-w-[55%]">{humanize(s.occupation)}</Badge>}
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
      </div>

      {!loading && !error && skills.length === 0 && (
        <div className="text-center py-16 text-muted-foreground">
          {t('لا توجد مهارات مطابقة. جرّب كلمات أخرى أو أزل الفلاتر.', 'No matching skills. Try other words or clear filters.')}
        </div>
      )}

      {pages > 1 && (
        <div className="flex items-center justify-center gap-3 mt-8">
          <Button variant="outline" size="icon" disabled={page <= 1} onClick={() => setParam('page', String(page - 1))}>
            {isRTL ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </Button>
          <span className="text-sm">{page} / {pages}</span>
          <Button variant="outline" size="icon" disabled={page >= pages} onClick={() => setParam('page', String(page + 1))}>
            {isRTL ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </Button>
        </div>
      )}
      <p className="text-center text-xs text-muted-foreground mt-10">
        {t('مصدر البيانات: فهرس skillmds.dev العام للمهارات المنشورة على GitHub. الحقوق لأصحاب المستودعات.',
           'Data source: skillmds.dev public index of skills published on GitHub. Rights belong to repo owners.')}
      </p>
    </div>
  );
};

export default SkillsStore;
