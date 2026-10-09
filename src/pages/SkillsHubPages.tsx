import React, { useEffect, useMemo, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Users, BarChart3, BookOpen, Plug, Search, Star, Store, LayoutGrid } from 'lucide-react';
import occupations from '@/data/skillOccupations.json';
import { fmt, Skill } from './SkillsStore';
import { occLabel } from './SkillCategories';

const db = supabase as any;
const useT = () => { const { isRTL } = useLanguage(); return { isRTL, t: (a: string, e: string) => (isRTL ? a : e) }; };

const useAllSkills = () => {
  const [rows, setRows] = useState<Skill[] | null>(null);
  useEffect(() => {
    (async () => {
      const all: Skill[] = [];
      for (let from = 0; ; from += 1000) {
        const { data } = await db.from('skills').select('author,author_avatar,occupation,stars,forks,name,id,source_updated_at').range(from, from + 999);
        all.push(...(data ?? []));
        if (!data || data.length < 1000) break;
      }
      setRows(all);
    })();
  }, []);
  return rows;
};

export const SkillsNav = () => {
  const { t } = useT();
  const items = [
    ['/skills-store', t('المهارات', 'Skills'), Store],
    ['/skills-store/creators', t('المؤلفون', 'Creators'), Users],
    ['/skills-store/categories', t('المهن', 'Occupations'), LayoutGrid],
    ['/skills-store/analytics', t('الإحصائيات', 'Analytics'), BarChart3],
    ['/skills-store/docs', t('التوثيق', 'Docs'), BookOpen],
    ['/skills-store/mcp', 'MCP', Plug],
  ] as const;
  return (
    <nav className="flex flex-wrap justify-center gap-2 mb-8">
      {items.map(([to, label, Icon]) => (
        <NavLink key={to} to={to} end className={({ isActive }) =>
          `inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm border transition-colors ${isActive ? 'bg-primary text-primary-foreground border-primary' : 'hover:border-primary'}`}>
          <Icon className="w-4 h-4" />{label}
        </NavLink>
      ))}
    </nav>
  );
};

const Shell = ({ title, sub, children }: { title: string; sub: string; children: React.ReactNode }) => {
  const { isRTL } = useT();
  return (
    <div className="container mx-auto px-4 py-10" dir={isRTL ? 'rtl' : 'ltr'}>
      <SkillsNav />
      <header className="text-center mb-8">
        <h1 className="text-3xl md:text-4xl font-bold mb-2">{title}</h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">{sub}</p>
      </header>
      {children}
    </div>
  );
};

export const SkillCreators = () => {
  const { t } = useT();
  const rows = useAllSkills();
  const [q, setQ] = useState('');
  const creators = useMemo(() => {
    const m = new Map<string, { avatar: string | null; skills: number; stars: number }>();
    (rows ?? []).forEach((s) => {
      if (!s.author) return;
      const c = m.get(s.author) ?? { avatar: s.author_avatar, skills: 0, stars: 0 };
      c.skills++; c.stars = Math.max(c.stars, s.stars); m.set(s.author, c);
    });
    return [...m.entries()].filter(([a]) => a.toLowerCase().includes(q.toLowerCase()))
      .sort((a, b) => b[1].stars - a[1].stars);
  }, [rows, q]);
  return (
    <Shell title={t('مؤلفو المهارات', 'Skill Creators')} sub={t('المطوّرون والمؤسسات الذين نشروا المهارات على GitHub.', 'Developers and organizations publishing skills on GitHub.')}>
      <div className="relative max-w-md mx-auto mb-6">
        <Search className="absolute top-1/2 -translate-y-1/2 start-3 w-4 h-4 text-muted-foreground" />
        <Input value={q} onChange={(e) => setQ(e.target.value)} className="ps-9" placeholder={t('ابحث عن مؤلف…', 'Search creators…')} />
      </div>
      {!rows ? <Skeleton className="h-64" /> : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {creators.map(([a, c]) => (
            <Link key={a} to={`/skills-store?author=${encodeURIComponent(a)}`}>
              <Card className="h-full hover:border-primary transition-colors">
                <CardContent className="p-4 flex items-center gap-3">
                  {c.avatar ? <img src={c.avatar} alt="" loading="lazy" className="w-10 h-10 rounded-full" /> : <div className="w-10 h-10 rounded-full bg-muted" />}
                  <div className="min-w-0">
                    <p className="font-medium truncate" dir="ltr">@{a}</p>
                    <p className="text-xs text-muted-foreground">{c.skills} {t('مهارة', 'skills')} · <Star className="inline w-3 h-3" /> {fmt(c.stars)}</p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </Shell>
  );
};

export const SkillAnalytics = () => {
  const { t } = useT();
  const rows = useAllSkills();
  const stats = useMemo(() => {
    if (!rows) return null;
    const occ = new Map<string, number>();
    rows.forEach((s) => s.occupation && occ.set(s.occupation, (occ.get(s.occupation) ?? 0) + 1));
    return {
      total: rows.length,
      authors: new Set(rows.map((s) => s.author)).size,
      stars: rows.reduce((a, s) => a + s.stars, 0),
      occ: [...occ.entries()].sort((a, b) => b[1] - a[1]).slice(0, 15),
      top: [...rows].sort((a, b) => b.stars - a.stars).slice(0, 10),
    };
  }, [rows]);
  const sourceTotal = (occupations as [string, number][]).reduce((a, [, c]) => a + c, 0);
  if (!stats) return <Shell title="…" sub=""><Skeleton className="h-64" /></Shell>;
  const max = stats.occ[0]?.[1] ?? 1;
  const kpis = [
    [t('مهارات في متجرنا', 'Skills in our store'), stats.total],
    [t('مؤلفون', 'Creators'), stats.authors],
    [t('مجموع النجوم', 'Total stars'), stats.stars],
    [t('مهارات في المصدر', 'Skills at source'), sourceTotal],
  ] as const;
  return (
    <Shell title={t('إحصائيات المهارات', 'Skills Analytics')} sub={t('أرقام حيّة من قاعدة بيانات المتجر.', 'Live numbers from the store database.')}>
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4 mb-8">
        {kpis.map(([l, v]) => <Card key={l}><CardContent className="p-5"><p className="text-2xl font-bold">{v.toLocaleString()}</p><p className="text-sm text-muted-foreground">{l}</p></CardContent></Card>)}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card><CardHeader><CardTitle className="text-lg">{t('أكثر المهن', 'Top occupations')}</CardTitle></CardHeader>
          <CardContent className="space-y-2">{stats.occ.map(([o, c]) => (
            <div key={o} className="text-sm"><div className="flex justify-between capitalize"><span>{occLabel(o)}</span><span>{c}</span></div>
              <div className="h-2 rounded bg-muted"><div className="h-2 rounded bg-primary" style={{ width: `${(c / max) * 100}%` }} /></div></div>))}
          </CardContent></Card>
        <Card><CardHeader><CardTitle className="text-lg">{t('الأعلى نجوماً', 'Most starred')}</CardTitle></CardHeader>
          <CardContent className="space-y-2">{stats.top.map((s, i) => (
            <Link key={s.id} to={`/skills-store/${s.id}`} className="flex justify-between text-sm hover:text-primary" dir="ltr">
              <span className="truncate">{i + 1}. {s.name}</span><span className="shrink-0"><Star className="inline w-3 h-3" /> {fmt(s.stars)}</span></Link>))}
          </CardContent></Card>
      </div>
    </Shell>
  );
};

const Code = ({ children }: { children: string }) => <pre dir="ltr" className="bg-muted rounded-lg p-4 text-xs overflow-x-auto my-3">{children}</pre>;

export const SkillDocs = () => {
  const { t } = useT();
  return (
    <Shell title={t('التوثيق', 'Documentation')} sub={t('ما هي ملفات SKILL.md وكيف تستخدمها مع وكلاء الذكاء الاصطناعي.', 'What SKILL.md files are and how to use them with AI agents.')}>
      <div className="max-w-3xl mx-auto space-y-6">
        <Card><CardContent className="p-6"><h2 className="font-bold text-xl mb-2">{t('ما هي المهارة؟', 'What is a skill?')}</h2>
          <p className="text-muted-foreground">{t('المهارة مجلد يحتوي ملف SKILL.md بتعليمات يقرؤها الوكيل (مثل Claude Code أو Codex) عند الحاجة، مع سكربتات وملفات مساعدة اختيارية.', 'A skill is a folder with a SKILL.md file of instructions an agent (e.g. Claude Code or Codex) loads when relevant, plus optional scripts and resources.')}</p>
          <Code>{`---\nname: my-skill\ndescription: What it does and when to use it\n---\n\n# Instructions\n1. Step one\n2. Step two`}</Code></CardContent></Card>
        <Card><CardContent className="p-6"><h2 className="font-bold text-xl mb-2">{t('التثبيت', 'Installation')}</h2>
          <p className="text-muted-foreground">{t('انسخ مجلد المهارة من GitHub إلى مجلد المهارات لدى وكيلك:', 'Copy the skill folder from GitHub into your agent skills directory:')}</p>
          <Code>{`# Claude Code (per user)\n~/.claude/skills/<skill-name>/SKILL.md\n\n# Per project\n.claude/skills/<skill-name>/SKILL.md`}</Code></CardContent></Card>
        <Card><CardContent className="p-6"><h2 className="font-bold text-xl mb-2">{t('أنشئ وافحص مهارتك', 'Build & inspect your skill')}</h2>
          <p className="text-muted-foreground mb-3">{t('استخدم استوديو المهارات لإنشاء ملف SKILL.md وفحص أمانه.', 'Use Skills Studio to generate a SKILL.md and check its safety.')}</p>
          <Link to="/services/skills-studio" className="text-primary underline">{t('افتح استوديو المهارات', 'Open Skills Studio')}</Link></CardContent></Card>
      </div>
    </Shell>
  );
};

export const SkillMCP = () => {
  const { t } = useT();
  const [tools, setTools] = useState<any[] | null>(null);
  const [cats, setCats] = useState<string>('');
  const [q, setQ] = useState('');
  const [res, setRes] = useState<any[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const call = async (action: string, args?: object) => {
    const { data, error } = await supabase.functions.invoke('skills-mcp', { body: { action, args } });
    if (error || data?.error) throw new Error(data?.error || error?.message);
    return data;
  };
  useEffect(() => {
    call('tools/list').then((d) => setTools(d.result?.tools ?? [])).catch((e) => { setErr(e.message); setTools([]); });
    call('list_categories').then((d) => setCats(d.text)).catch(() => {});
  }, []);
  const search = async () => {
    if (!q.trim()) return;
    setBusy(true); setRes(null); setErr('');
    try { const d = await call('search_skills', { query: q.trim() }); setRes(d.result?.structuredContent?.skills ?? []); }
    catch (e) { setErr((e as Error).message); }
    setBusy(false);
  };
  return (
    <Shell title="MCP" sub={t('اتصال حيّ بخادم MCP لكتالوج المهارات — النتائج أدناه حقيقية من الخادم.', 'Live connection to the skills-catalog MCP server — results below come from the server.')}>
      <div className="max-w-4xl mx-auto space-y-6">
        <Card><CardContent className="p-6">
          <h2 className="font-bold text-xl mb-3">{t('ابحث عبر MCP', 'Search via MCP')}</h2>
          <div className="flex gap-2">
            <Input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && search()} placeholder={t('مثال: كتابة محتوى تسويقي', 'e.g. write marketing copy')} />
            <button onClick={search} disabled={busy} className="rounded-md bg-primary text-primary-foreground px-4 text-sm disabled:opacity-50">{busy ? '…' : t('بحث', 'Search')}</button>
          </div>
          {err && <p className="text-destructive text-sm mt-3">{t('تعذّر الاتصال بالخادم: ', 'Server error: ')}{err}</p>}
          {res && (res.length ? <div className="grid sm:grid-cols-2 gap-3 mt-4">{res.map((s) => (
            <a key={s.id} href={s.canonical_url} target="_blank" rel="noopener" className="border rounded-lg p-4 hover:border-primary">
              <p className="font-medium" dir="auto">{s.name}</p>
              <p className="text-xs text-muted-foreground mt-1" dir="auto">{s.short_description}</p>
              <p className="text-xs mt-2 text-primary">{s.category} · {(s.supported_tools ?? []).join(', ')}</p>
            </a>))}</div> : <p className="text-sm text-muted-foreground mt-3">{t('لا نتائج', 'No results')}</p>)}
        </CardContent></Card>
        <Card><CardContent className="p-6">
          <h2 className="font-bold text-xl mb-3">{t('أدوات الخادم المتاحة', 'Server tools')}</h2>
          {!tools ? <Skeleton className="h-24" /> : tools.map((tl) => (
            <div key={tl.name} className="border-b last:border-0 py-2"><code className="text-primary text-sm">{tl.name}</code>
              <p className="text-xs text-muted-foreground" dir="auto">{tl.description}</p></div>))}
        </CardContent></Card>
        {cats && <Card><CardContent className="p-6"><h2 className="font-bold text-xl mb-3">{t('التصنيفات (من الخادم)', 'Categories (from server)')}</h2>
          <pre dir="auto" className="bg-muted rounded-lg p-4 text-xs whitespace-pre-wrap max-h-80 overflow-auto">{cats}</pre></CardContent></Card>}
        <Card><CardContent className="p-6"><p className="text-muted-foreground mb-2">{t('وكيل AI HUB يستخدم نفس الخادم تلقائياً.', 'The AI HUB agent uses this same server automatically.')}</p>
          <Link to="/services/ai-agent" className="text-primary underline">{t('افتح وكيل الذكاء الاصطناعي', 'Open AI Agent')}</Link></CardContent></Card>
      </div>
    </Shell>
  );
};
