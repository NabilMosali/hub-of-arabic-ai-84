import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronLeft, Copy, Download, FileSearch, Hammer, ShieldAlert, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';

const slugify = (s: string) =>
  s.trim().toLowerCase().replace(/[^a-z0-9\u0600-\u06FF\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-').slice(0, 64) || 'my-skill';
const lines = (s: string) => s.split('\n').map((l) => l.trim()).filter(Boolean);

function buildSkill(name: string, task: string, inputs: string, outputs: string, ar: boolean) {
  const ins = lines(inputs), outs = lines(outputs);
  const desc = task.trim().replace(/\s+/g, ' ').slice(0, 200);
  const h = ar
    ? { when: 'متى تُستخدم', in: 'المدخلات المطلوبة', steps: 'خطوات التنفيذ', out: 'المخرجات المتوقعة', rules: 'قواعد', none: '- لا توجد مدخلات محددة؛ اسأل المستخدم عما تحتاجه.',
        s: ['تحقق من توفر جميع المدخلات المطلوبة، واطلب الناقص قبل البدء.', 'حلّل المدخلات وحدد الهدف بدقة.', 'نفّذ المهمة خطوة بخطوة مع توضيح الافتراضات.', 'راجع النتيجة مقابل المخرجات المتوقعة قبل التسليم.'],
        r: ['لا تختلق معلومات؛ صرّح بما لا تعرفه.', 'اطلب موافقة المستخدم قبل أي إجراء حساس أو غير قابل للتراجع.', 'لا تطلب كلمات مرور أو مفاتيح سرية.'] }
    : { when: 'When to use', in: 'Required inputs', steps: 'Steps', out: 'Expected outputs', rules: 'Rules', none: '- No inputs defined; ask the user for what you need.',
        s: ['Check all required inputs are present; ask for anything missing.', 'Analyze the inputs and clarify the goal.', 'Execute the task step by step, stating assumptions.', 'Verify the result against the expected outputs before delivering.'],
        r: ['Never fabricate information; say what you do not know.', 'Ask for user approval before any sensitive or irreversible action.', 'Never request passwords or secret keys.'] };
  return `---
name: ${slugify(name)}
description: ${desc}
---

# ${name.trim()}

## ${h.when}
${task.trim()}

## ${h.in}
${ins.length ? ins.map((i) => `- ${i}`).join('\n') : h.none}

## ${h.steps}
${h.s.map((x, i) => `${i + 1}. ${x}`).join('\n')}

## ${h.out}
${outs.length ? outs.map((o) => `- ${o}`).join('\n') : '- ' + (ar ? 'نتيجة واضحة ومنظمة' : 'A clear, structured result')}

## ${h.rules}
${h.r.map((x) => `- ${x}`).join('\n')}
`;
}

type Check = { level: 'ok' | 'warn' | 'error'; ar: string; en: string };

function inspect(src: string): Check[] {
  const out: Check[] = [];
  const fm = src.match(/^---\s*\n([\s\S]*?)\n---/);
  if (!fm) out.push({ level: 'error', ar: 'لا توجد ترويسة (front matter) بين --- في بداية الملف', en: 'Missing front matter between --- at the top' });
  else {
    const name = fm[1].match(/^name:\s*(.+)$/m)?.[1]?.trim();
    const desc = fm[1].match(/^description:\s*(.+)$/m)?.[1]?.trim();
    if (!name) out.push({ level: 'error', ar: 'الحقل name مفقود', en: 'Missing name field' });
    else if (!/^[a-z0-9-]{1,64}$/.test(name)) out.push({ level: 'warn', ar: 'يُفضّل أن يكون name بحروف إنجليزية صغيرة وأرقام و- فقط', en: 'name should be lowercase letters, digits and - only' });
    else out.push({ level: 'ok', ar: 'الحقل name صحيح', en: 'name field is valid' });
    if (!desc) out.push({ level: 'error', ar: 'الحقل description مفقود', en: 'Missing description field' });
    else if (desc.length < 20) out.push({ level: 'warn', ar: 'الوصف قصير جداً؛ وضّح متى تُستخدم المهارة', en: 'Description is too short; explain when to use it' });
    else out.push({ level: 'ok', ar: 'الوصف موجود وواضح الطول', en: 'Description present with good length' });
  }
  const body = src.replace(/^---[\s\S]*?\n---/, '');
  if (!/^#\s+/m.test(body)) out.push({ level: 'warn', ar: 'لا يوجد عنوان رئيسي (#)', en: 'No main heading (#)' });
  const sections = (body.match(/^##\s+/gm) ?? []).length;
  out.push(sections >= 3 ? { level: 'ok', ar: `${sections} أقسام منظمة`, en: `${sections} organized sections` } : { level: 'warn', ar: 'أقسام قليلة؛ أضف المدخلات والخطوات والمخرجات', en: 'Few sections; add inputs, steps and outputs' });
  if (!/^\s*\d+\.\s+/m.test(body)) out.push({ level: 'warn', ar: 'لا توجد خطوات مرقّمة', en: 'No numbered steps' });
  const words = body.split(/\s+/).filter(Boolean).length;
  if (words < 40) out.push({ level: 'warn', ar: 'المحتوى قصير جداً', en: 'Content is very short' });
  if (words > 5000) out.push({ level: 'warn', ar: 'المحتوى طويل جداً وقد يستهلك سياق النموذج', en: 'Content is very long' });
  const links = src.match(/https?:\/\/[^\s)>\]]+/g) ?? [];
  if (links.length) out.push({ level: 'warn', ar: `${links.length} رابط خارجي — راجعها يدوياً: ${[...new Set(links)].slice(0, 5).join('، ')}`, en: `${links.length} external links — review manually: ${[...new Set(links)].slice(0, 5).join(', ')}` });
  const risky: [RegExp, string, string][] = [
    [/rm\s+-rf|del\s+\/[sq]|format\s+c:/i, 'أوامر حذف خطرة', 'Destructive delete commands'],
    [/curl[^\n]*\|\s*(ba)?sh|wget[^\n]*\|\s*(ba)?sh/i, 'تنزيل وتشغيل سكربت مباشرة', 'Download-and-execute script'],
    [/\b(sudo|chmod\s+777)\b/i, 'صلاحيات مرتفعة', 'Elevated privileges'],
    [/\beval\s*\(|exec\s*\(/i, 'تنفيذ كود ديناميكي', 'Dynamic code execution'],
    [/(api[_-]?key|password|secret|token)\s*[:=]/i, 'إشارة إلى مفاتيح أو كلمات مرور', 'References to keys or passwords'],
    [/ignore (all|previous) instructions|تجاهل (جميع|كل) التعليمات/i, 'محاولة تجاوز التعليمات (Prompt injection)', 'Instruction override attempt'],
    [/base64|atob\(|\\x[0-9a-f]{2}/i, 'محتوى مُرمّز قد يخفي أوامر', 'Encoded content that may hide commands'],
  ];
  let riskFound = false;
  for (const [re, ar, en] of risky) if (re.test(src)) { riskFound = true; out.push({ level: 'error', ar: `تنبيه أمني: ${ar}`, en: `Security: ${en}` }); }
  if (!riskFound) out.push({ level: 'ok', ar: 'لم تُرصد أوامر أو صلاحيات خطرة ظاهرة', en: 'No visible risky commands or permissions' });
  return out;
}

const SkillsStudio: React.FC = () => {
  const { isRTL } = useLanguage();
  const { toast } = useToast();
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') === 'inspector' ? 'inspector' : 'builder';
  const t = (ar: string, en: string) => (isRTL ? ar : en);

  const [name, setName] = useState('');
  const [task, setTask] = useState('');
  const [inputs, setInputs] = useState('');
  const [outputs, setOutputs] = useState('');
  const [result, setResult] = useState('');
  const [source, setSource] = useState('');
  const [checks, setChecks] = useState<Check[] | null>(null);

  const score = useMemo(() => {
    if (!checks) return 0;
    const pts = checks.reduce((s, c) => s + (c.level === 'ok' ? 1 : c.level === 'warn' ? 0.5 : 0), 0);
    return Math.round((pts / checks.length) * 100);
  }, [checks]);

  const generate = () => {
    if (!name.trim() || !task.trim()) return toast({ title: t('أدخل اسم المهارة ووصف المهمة', 'Enter skill name and task'), variant: 'destructive' });
    setResult(buildSkill(name, task, inputs, outputs, isRTL));
  };
  const copy = (s: string) => { navigator.clipboard.writeText(s); toast({ title: t('تم النسخ', 'Copied') }); };
  const download = () => {
    const url = URL.createObjectURL(new Blob([result], { type: 'text/markdown' }));
    const a = document.createElement('a'); a.href = url; a.download = 'SKILL.md'; a.click(); URL.revokeObjectURL(url);
  };
  const Icon = { ok: CheckCircle2, warn: AlertTriangle, error: XCircle };
  const color = { ok: 'text-primary', warn: 'text-accent-foreground', error: 'text-destructive' };

  return (
    <div className="min-h-screen bg-background py-10" dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="container mx-auto px-4 max-w-5xl">
        <Link to="/services" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6">
          <ChevronLeft className={`w-4 h-4 ${isRTL ? 'rotate-180' : ''}`} /> {t('الخدمات', 'Services')}
        </Link>
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-3">{t('استوديو المهارات', 'Skills Studio')}</h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            {t('أنشئ ملف مهارة SKILL.md جاهزاً لوكلاء الذكاء الاصطناعي، أو افحص مهارة قبل استخدامها. كل شيء يتم داخل متصفحك ولا يُرفع أو يُحفظ.',
               'Create a ready SKILL.md for AI agents, or inspect a skill before using it. Everything runs in your browser — nothing is uploaded or stored.')}
          </p>
        </div>

        <Tabs value={tab} onValueChange={(v) => setParams({ tab: v })}>
          <TabsList className="grid grid-cols-2 w-full max-w-md mx-auto mb-6">
            <TabsTrigger value="builder" className="gap-2"><Hammer className="w-4 h-4" />{t('منشئ المهارات', 'Skill Builder')}</TabsTrigger>
            <TabsTrigger value="inspector" className="gap-2"><FileSearch className="w-4 h-4" />{t('فحص المهارات', 'Skill Inspector')}</TabsTrigger>
          </TabsList>

          <TabsContent value="builder">
            <div className="grid lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader><CardTitle>{t('أنشئ مهارة', 'Create a skill')}</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <div><Label>{t('اسم المهارة *', 'Skill name *')}</Label><Input value={name} onChange={(e) => setName(e.target.value)} placeholder={t('مثال: تحليل صفحة هبوط', 'e.g. Landing page review')} /></div>
                  <div><Label>{t('ماذا تنفّذ المهارة؟ *', 'What does it do? *')}</Label><Textarea rows={4} value={task} onChange={(e) => setTask(e.target.value)} /></div>
                  <div><Label>{t('المدخلات (سطر لكل مدخل)', 'Inputs (one per line)')}</Label><Textarea rows={3} value={inputs} onChange={(e) => setInputs(e.target.value)} placeholder={t('رابط الصفحة\nالجمهور المستهدف', 'Page URL\nTarget audience')} /></div>
                  <div><Label>{t('المخرجات (سطر لكل مخرج)', 'Outputs (one per line)')}</Label><Textarea rows={3} value={outputs} onChange={(e) => setOutputs(e.target.value)} placeholder={t('ملخص الملاحظات\nقائمة التحسينات', 'Notes summary\nImprovements list')} /></div>
                  <Button onClick={generate} className="w-full">{t('إنشاء ملف المهارة', 'Generate skill file')}</Button>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>SKILL.md</CardTitle>
                  {result && (
                    <div className="flex gap-1">
                      <Button size="sm" variant="outline" onClick={() => copy(result)} className="gap-1"><Copy className="w-4 h-4" />{t('نسخ', 'Copy')}</Button>
                      <Button size="sm" variant="outline" onClick={download} className="gap-1"><Download className="w-4 h-4" />{t('تنزيل', 'Download')}</Button>
                      <Button size="sm" variant="ghost" onClick={() => { setSource(result); setParams({ tab: 'inspector' }); }}>{t('افحصها', 'Inspect')}</Button>
                    </div>
                  )}
                </CardHeader>
                <CardContent>
                  {result
                    ? <pre dir="auto" className="whitespace-pre-wrap text-sm bg-muted rounded-lg p-4 max-h-[520px] overflow-auto">{result}</pre>
                    : <p className="text-muted-foreground text-sm">{t('سيظهر ملف المهارة هنا بعد الإنشاء.', 'Your skill file will appear here.')}</p>}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="inspector">
            <div className="grid lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader><CardTitle>{t('محتوى ملف SKILL.md', 'SKILL.md content')}</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <Textarea dir="auto" rows={18} className="font-mono text-sm" value={source} onChange={(e) => setSource(e.target.value)} placeholder={'---\nname: my-skill\ndescription: ...\n---\n# ...'} />
                  <Button onClick={() => source.trim() ? setChecks(inspect(source)) : toast({ title: t('الصق المحتوى أولاً', 'Paste content first'), variant: 'destructive' })} className="w-full">{t('فحص المحتوى', 'Inspect content')}</Button>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="flex items-center gap-2"><ShieldAlert className="w-5 h-5" />{t('نتيجة الفحص', 'Result')}</CardTitle>
                  {checks && <Badge variant={score >= 80 ? 'default' : 'secondary'}>{score}/100</Badge>}
                </CardHeader>
                <CardContent className="space-y-2">
                  {!checks && <p className="text-muted-foreground text-sm">{t('الصق الملف واضغط «فحص المحتوى» لعرض النتائج هنا.', 'Paste the file and click Inspect.')}</p>}
                  {checks?.map((c, i) => { const I = Icon[c.level]; return (
                    <div key={i} className="flex items-start gap-2 rounded-lg border p-2 text-sm"><I className={`w-4 h-4 mt-0.5 shrink-0 ${color[c.level]}`} /><span className="break-all">{isRTL ? c.ar : c.en}</span></div>
                  ); })}
                  <p className="text-xs text-muted-foreground pt-2">{t('نطاق الفحص: البنية والنص ومؤشرات الخطر الظاهرة فقط. لا يشغّل التعليمات ولا يضمن أمان المهارة.', 'Scope: structure, text and visible risk signals only. It does not run instructions or guarantee safety.')}</p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default SkillsStudio;
