import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Star, GitFork, Github, FileText, ArrowRight, Copy, Calendar } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { Skill } from './SkillsStore';
import { humanize, fmt } from './SkillsStore';

const rawUrl = (s: Skill) => {
  // github.com/{o}/{r}/tree/{branch}/{dir}  ->  raw.githubusercontent.com/{o}/{r}/{branch}/{dir}/{path}
  const m = s.github_url?.match(/github\.com\/([^/]+)\/([^/]+)(?:\/tree\/([^/]+)\/?(.*))?/);
  if (!m) return null;
  const [, o, r, br, dir] = m;
  return `https://raw.githubusercontent.com/${o}/${r}/${br || s.branch || 'main'}/${dir ? dir + '/' : ''}${s.path || 'SKILL.md'}`;
};

const SkillDetails = () => {
  const { id } = useParams();
  const { isRTL } = useLanguage();
  const { toast } = useToast();
  const t = (ar: string, en: string) => (isRTL ? ar : en);
  const [skill, setSkill] = useState<Skill | null>(null);
  const [loading, setLoading] = useState(true);
  const [md, setMd] = useState<string | null>(null);
  const [mdState, setMdState] = useState<'idle' | 'loading' | 'error'>('idle');

  useEffect(() => {
    (supabase as any).from('skills').select('*').eq('id', id).maybeSingle().then(({ data }: any) => {
      setSkill(data); setLoading(false);
      if (data?.content) { setMd(data.content); return; }
      const url = data && rawUrl(data);
      if (url) {
        setMdState('loading');
        fetch(url).then((r) => (r.ok ? r.text() : Promise.reject())).then((x) => { setMd(x.slice(0, 20000)); setMdState('idle'); })
          .catch(() => setMdState('error'));
      }
    });
  }, [id]);

  if (loading) return <div className="container mx-auto px-4 py-10"><Skeleton className="h-64 rounded-xl" /></div>;
  if (!skill) return (
    <div className="container mx-auto px-4 py-20 text-center">
      <p className="mb-4">{t('المهارة غير موجودة.', 'Skill not found.')}</p>
      <Button asChild><Link to="/skills-store">{t('العودة للمتجر', 'Back to store')}</Link></Button>
    </div>
  );
  const raw = rawUrl(skill);

  return (
    <div className="container mx-auto px-4 py-10 max-w-4xl" dir={isRTL ? 'rtl' : 'ltr'}>
      <Link to="/skills-store" className="text-sm text-muted-foreground hover:text-primary inline-flex items-center gap-1 mb-6">
        <ArrowRight className={`w-4 h-4 ${isRTL ? '' : 'rotate-180'}`} /> {t('متجر المهارات', 'Skills Store')}
      </Link>
      <div className="flex items-start gap-4 mb-6">
        {skill.author_avatar && <img src={skill.author_avatar} alt="" className="w-14 h-14 rounded-full" />}
        <div className="min-w-0">
          <h1 className="text-2xl md:text-3xl font-bold break-words" dir="ltr">{skill.name}</h1>
          <Link to={`/skills-store?author=${encodeURIComponent(skill.author ?? '')}`} className="text-muted-foreground hover:text-primary" dir="ltr">@{skill.author}</Link>
        </div>
      </div>
      <p className="text-lg mb-6" dir="auto">{skill.description}</p>
      <div className="flex flex-wrap gap-3 mb-6 text-sm">
        <Badge variant="secondary" className="gap-1"><Star className="w-3.5 h-3.5" />{fmt(skill.stars)}</Badge>
        <Badge variant="secondary" className="gap-1"><GitFork className="w-3.5 h-3.5" />{fmt(skill.forks)}</Badge>
        {skill.occupation && <Badge variant="outline" className="capitalize">{humanize(skill.occupation)}</Badge>}
        {skill.source === 'custom' && <Badge>AI HUB</Badge>}
        {((skill as any).tags ?? []).map((tg: string) => <Badge key={tg} variant="outline">#{tg}</Badge>)}
        {skill.source_updated_at && <Badge variant="outline" className="gap-1"><Calendar className="w-3.5 h-3.5" />{new Date(skill.source_updated_at).toLocaleDateString(isRTL ? 'ar' : 'en')}</Badge>}
      </div>
      <div className="flex flex-wrap gap-3 mb-8">
        {skill.github_url && <Button onClick={() => window.open(skill.github_url!, '_blank', 'noopener')} className="gap-2"><Github className="w-4 h-4" />{t('المستودع', 'Repository')}</Button>}
        {raw && <Button variant="outline" onClick={() => window.open(raw, '_blank', 'noopener')} className="gap-2"><FileText className="w-4 h-4" />SKILL.md</Button>}
        {md && <Button variant="ghost" className="gap-2" onClick={() => { navigator.clipboard.writeText(md); toast({ title: t('تم النسخ', 'Copied') }); }}><Copy className="w-4 h-4" />{t('نسخ المحتوى', 'Copy content')}</Button>}
      </div>
      <Card>
        <CardContent className="p-0">
          {mdState === 'loading' && <Skeleton className="h-48 m-4" />}
          {mdState === 'error' && <p className="p-6 text-muted-foreground">{t('تعذّر جلب ملف SKILL.md — افتحه من المستودع.', 'Could not fetch SKILL.md — open it from the repository.')}</p>}
          {md && <pre dir="ltr" className="p-5 text-sm text-left whitespace-pre-wrap break-words overflow-auto max-h-[600px]">{md}</pre>}
        </CardContent>
      </Card>
    </div>
  );
};

export default SkillDetails;
