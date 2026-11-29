import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowUpLeft, Check, Copy, FileCode2, Menu, Send, Terminal, Trophy } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Command, CommandInput, CommandList, CommandEmpty, CommandGroup, CommandItem } from '@/components/ui/command';
import { Sheet, SheetContent, SheetTitle, SheetDescription, SheetTrigger, SheetClose } from '@/components/ui/sheet';
import ClaudeStarIcon from '@/components/claude-guide/ClaudeStarIcon';
import { buildMarkdown, modules, questions, reference, simulateCommand, suggestedModule } from '@/components/claude-guide/content';
import { guideStyles } from '@/components/claude-guide/styles';

const digits = (n: number) => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
const demo = 'Welcome to Claude Code! Type /help to get started.\n\n> /help\n  /help     Show available commands\n  /init     Create project instructions\n  /clear    Clear conversation context\n  /compact  Summarize conversation\n\n> /init\n✓ Created CLAUDE.md';
const nav = [['modules', 'تعلّم'], ['playground', 'ساحة التجربة'], ['reference', 'مرجع سريع']];
function scrollTo(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
}
function Reveal({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { setVisible(true); observer.disconnect(); }
    }, { threshold: 0.08 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return <div ref={ref} className={`${className} ${visible ? 'cg-reveal' : ''}`}>{children}</div>;
}
function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true); toast.success('تم النسخ');
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1800);
    } catch { toast.error('تعذّر النسخ؛ حدّد النص وانسخه يدويًا.'); }
  }
  return <Button type="button" variant="ghost" size="icon" className="cg-btn" aria-label="نسخ" title="نسخ" onClick={copy}>{copied ? <Check /> : <Copy />}</Button>;
}
function CodeBlock({ code, label = 'example' }: { code: string; label?: string }) {
  return <div className="cg-code" dir="ltr"><div className="cg-code-head"><span>{label}</span><CopyButton text={code} /></div><pre>{code}</pre></div>;
}
function DemoTerminal() {
  const [text, setText] = useState('');
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setText(demo); return; }
    let index = 0;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      index += 1;
      setText(demo.slice(0, index));
      if (index >= demo.length) { timer = setTimeout(() => { index = 0; tick(); }, 4500); }
      else timer = setTimeout(tick, demo[index - 1] === '\n' ? 220 : 24);
    };
    tick();
    return () => clearTimeout(timer);
  }, []);
  return <div className="cg-terminal" dir="ltr" aria-label="عرض تلقائي لمحاكاة الطرفية"><TerminalBar title="Claude Code — تشغيل تلقائي" /><div className="cg-terminal-body" aria-hidden="true">{text}<span className="cg-cursor">▋</span></div></div>;
}
function TerminalBar({ title }: { title: string }) {
  return <div className="cg-terminal-bar"><i className="cg-dot" /><i className="cg-dot" /><i className="cg-dot" /><span>{title}</span></div>;
}
function Playground() {
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>(['Claude Code sandbox — browser simulation only.\nType /help to get started.']);
  const body = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => { if (body.current) body.current.scrollTop = body.current.scrollHeight; }, [history]);
  function run() {
    if (!input.trim()) return;
    const response = `> ${input.trim()}\n${simulateCommand(input)}`;
    if (input.trim().split(/\s+/)[0]?.toLowerCase() === '/clear') setHistory([response]);
    else setHistory(previous => [...previous.slice(-49), response]);
    setInput(''); inputRef.current?.focus();
  }
  return <><div className="cg-terminal" dir="ltr"><TerminalBar title="sandbox — no API connection" /><div className="cg-terminal-body" ref={body} role="log" aria-live="polite" aria-label="نتائج الأوامر">{history.map((line, i) => <div key={i} className="mb-4">{line}</div>)}</div><form className="cg-input-row" onSubmit={event => { event.preventDefault(); run(); }}><span className="cg-cursor">❯</span><input ref={inputRef} aria-label="أمر الطرفية" placeholder="/help" value={input} onChange={event => setInput(event.target.value)} maxLength={500} autoComplete="off" spellCheck={false} /><Button className="cg-btn" type="submit" size="icon" variant="ghost" aria-label="تشغيل الأمر" title="تشغيل الأمر"><Send /></Button></form></div><div className="cg-chips" dir="ltr">{reference.slice(0, 8).map(item => <Button className="cg-btn" variant="outline" size="sm" key={item.command} onClick={() => { setInput(item.command); inputRef.current?.focus(); }}>{item.command}</Button>)}</div><p className="cg-note">محاكاة تعليمية؛ لا تُنشئ ملفات ولا تُنفّذ أوامر على جهازك.</p></>;
}
function Builder() {
  const [project, setProject] = useState('');
  const [stack, setStack] = useState('');
  const [test, setTest] = useState('');
  const [notes, setNotes] = useState('');
  const markdown = buildMarkdown(project, stack, test, notes);
  return <div className="cg-split"><form className="cg-form" onSubmit={event => event.preventDefault()}><label><span>اسم المشروع</span><input value={project} onChange={e => setProject(e.target.value)} placeholder="My project" dir="auto" maxLength={150} /></label><label><span>التقنيات المستخدمة (Stack)</span><input value={stack} onChange={e => setStack(e.target.value)} placeholder="React, TypeScript, Vite" dir="auto" maxLength={500} /></label><label><span>أمر الاختبار</span><input value={test} onChange={e => setTest(e.target.value)} placeholder="npm test" dir="ltr" maxLength={250} /></label><label><span>ملاحظات أسلوب الشيفرة</span><textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="استخدم دوال صغيرة واختبر الحالات الحدّية." dir="auto" maxLength={2000} /></label></form><div><CodeBlock label="CLAUDE.md" code={markdown} /><p className="cg-note">راجع الملف قبل إضافته إلى مشروعك، ولا تضع فيه أي أسرار.</p></div></div>;
}
function Quiz({ onGoToModule }: { onGoToModule: (index: number) => void }) {
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const question = questions[current];
  const start = suggestedModule(score);
  if (!question) return <div className="cg-quiz"><Trophy className="cg-mark mb-4" /><h3>نتيجتك: {digits(score)} من ٥</h3><p className="mb-6">نقترح البدء بوحدة «{modules[start]?.title}».</p><div className="flex flex-wrap gap-3"><Button className="cg-btn cg-primary" onClick={() => onGoToModule(start)}>انتقل للوحدة <ArrowLeft /></Button><Button className="cg-btn" variant="outline" onClick={() => { setCurrent(0); setSelected(null); setScore(0); }}>أعد الاختبار</Button></div></div>;
  return <div className="cg-quiz"><div className="cg-quiz-progress"><span>السؤال {digits(current + 1)} من ٥</span><span>الإجابات الصحيحة: {digits(score)}</span></div><h3>{question.question}</h3><div className="cg-options">{question.options.map((option, i) => <Button key={option} variant="outline" className={`cg-btn ${selected === i ? 'cg-selected' : ''}`} disabled={selected !== null} onClick={() => { setSelected(i); if (i === question.answer) setScore(value => value + 1); }}>{digits(i + 1)}. {option}</Button>)}</div>{selected !== null && <div aria-live="polite" className="cg-answer"><strong className={selected === question.answer ? 'cg-correct' : 'cg-incorrect'}>{selected === question.answer ? 'إجابة صحيحة' : 'ليست الإجابة الصحيحة'}</strong><p className="my-3">{question.explanation}</p><Button className="cg-btn cg-primary" onClick={() => { setCurrent(value => value + 1); setSelected(null); }}>{current === 4 ? 'اعرض النتيجة' : 'السؤال التالي'}<ArrowLeft /></Button></div>}</div>;
}
const checks = [
  ['هل يقرأ هذا المحاكي ملفات جهازك؟', false, 'هذا محاكي في المتصفح فقط؛ Claude Code الحقيقي يعمل داخل مشروعك وفق صلاحياته.'],
  ['هل يحذف /clear ملفات المشروع؟', false, 'يمسح سياق المحادثة فقط، وليس الملفات.'],
  ['هل يناسب CLAUDE.md تخزين مفاتيح الوصول؟', false, 'ملف التعليمات ليس مكانًا للأسرار.'],
  ['هل ينبغي مراجعة permissions قبل العمل؟', true, 'ابدأ بأقل صلاحيات لازمة وافحص الإعدادات المحلية والمشتركة.'],
  ['هل تتطابق خيارات /model لدى جميع الحسابات؟', false, 'تختلف النماذج حسب الحساب والإصدار.'],
  ['هل تنفّذ hooks أوامر على جهازك؟', true, 'لذلك يجب مراجعتها وتجربتها في بيئة آمنة.'],
  ['هل تُعرّف skills عادة في SKILL.md؟', true, 'يحتوي الملف على بيانات تعريف وتعليمات المهارة.'],
  ['هل يلغي MCP الحاجة إلى مراجعة الصلاحيات؟', false, 'يظل التحقق من المصدر والأدوات والصلاحيات ضروريًا.'],
] as const;
function ModuleCheck({ index }: { index: number }) {
  const [answer, setAnswer] = useState<boolean | null>(null);
  const check = checks[index];
  if (!check) return null;
  return <div className="mt-5"><p className="mb-3">تحقّق من فهمك: {check[0]}</p><div className="flex gap-2">{[true, false].map(value => <Button key={String(value)} variant="outline" size="sm" className="cg-btn" onClick={() => setAnswer(value)}>{value ? 'نعم' : 'لا'}</Button>)}</div>{answer !== null && <p className="cg-note" role="status"><strong className={answer === check[1] ? 'cg-correct' : 'cg-incorrect'}>{answer === check[1] ? 'صحيح. ' : 'غير صحيح. '}</strong>{check[2]}</p>}</div>;
}
export default function ClaudeGuide() {
  const [palette, setPalette] = useState(false);
  const [activeModule, setActiveModule] = useState('');
  const [search, setSearch] = useState('');
  useEffect(() => {
    const title = document.title;
    document.title = 'تعلّم Claude Code بالممارسة | AI HUB';
    const fonts = document.createElement('link');
    fonts.rel = 'stylesheet';
    fonts.href = 'https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=Noto+Naskh+Arabic:wght@400;500;600;700&family=Noto+Sans+Arabic:wght@400;500;600;700&family=Source+Serif+4:wght@400;600&display=swap';
    document.head.appendChild(fonts);
    const onKey = (event: KeyboardEvent) => { if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); setPalette(value => !value); } };
    window.addEventListener('keydown', onKey);
    return () => { document.title = title; fonts.remove(); window.removeEventListener('keydown', onKey); };
  }, []);
  function jump(id: string, moduleIndex?: number) {
    setPalette(false);
    if (moduleIndex !== undefined) setActiveModule(`module-${moduleIndex}`);
    requestAnimationFrame(() => scrollTo(id));
  }
  const filtered = reference.filter(item => `${item.command} ${item.description}`.toLowerCase().includes(search.toLowerCase().trim()));
  return <div className="cg-page" dir="rtl" lang="ar"><style>{guideStyles}</style>
    <header className="cg-topbar"><div className="cg-container cg-top-inner"><Link className="cg-brand" to="/claude"><ClaudeStarIcon className="cg-mark" /><span>Claude Code بالعربي</span></Link><nav className="cg-nav" aria-label="أقسام الدليل">{nav.map(([id, label]) => <a key={id} href={`#${id}`} onClick={e => { e.preventDefault(); scrollTo(id); }}>{label}</a>)}</nav><div className="cg-top-actions"><Button className="cg-btn" variant="outline" aria-label="البحث في الدليل" onClick={() => setPalette(true)}><span dir="ltr">⌘K</span></Button><Link className="cg-back" to="/">العودة إلى AI HUB <ArrowUpLeft className="inline h-3 w-3" /></Link><Sheet><SheetTrigger asChild><Button variant="ghost" size="icon" className="cg-btn cg-mobile" aria-label="فتح القائمة"><Menu /></Button></SheetTrigger><SheetContent className="cg-overlay" dir="rtl" lang="ar"><SheetTitle>Claude Code بالعربي</SheetTitle><SheetDescription>أقسام الدليل</SheetDescription><nav className="flex flex-col gap-6 mt-8">{nav.map(([id, label]) => <SheetClose asChild key={id}><a href={`#${id}`} onClick={() => setTimeout(() => scrollTo(id), 150)}>{label}</a></SheetClose>)}<SheetClose asChild><Link to="/">العودة إلى AI HUB</Link></SheetClose></nav></SheetContent></Sheet></div></div></header>
    <div className="cg-container"><section className="cg-hero"><div><div className="cg-eyebrow"><span>إعداد: AI HUB</span><span>·</span><span>دليل تفاعلي مجاني</span></div><h1>تعلّم <bdi>Claude Code</bdi> بالممارسة، لا بالقراءة فقط.</h1><p>وحدات تفاعلية قصيرة تشرح أوامر Claude Code وإعداداته، مع محاكي طرفية واختبارات سريعة، دون أي تثبيت.</p><div className="cg-hero-actions"><Button className="cg-btn cg-primary" size="lg" onClick={() => scrollTo('quiz')}>اختبر مستواك <ArrowLeft /></Button><Button className="cg-btn" size="lg" variant="outline" onClick={() => scrollTo('modules')}>ابدأ الآن</Button></div></div><DemoTerminal /></section>
    <section id="features"><Reveal className="cg-feature-grid">{[{ icon: Terminal, title: 'جرّب قبل التثبيت', description: 'تدرّب على الأوامر والـ hooks والـ skills داخل محاكي طرفية في المتصفح.' }, { icon: FileCode2, title: 'أنشئ إعدادات حقيقية', description: 'مولّد بسيط لملف CLAUDE.md جاهز للنسخ إلى مشروعك.' }, { icon: Trophy, title: 'تأكّد من فهمك', description: 'كل وحدة تنتهي باختبار قصير يشرح الإجابة الصحيحة.' }].map(feature => <article className="cg-feature" key={feature.title}><feature.icon /><h3>{feature.title}</h3><p>{feature.description}</p></article>)}</Reveal></section>
    <section id="modules" className="cg-section"><Reveal><div className="cg-section-head"><div><span className="cg-index-label">01 / LEARN</span><h2>ابدأ بالأساسيات</h2><p>مسار من المبتدئ إلى المتقدم — ابدأ من هنا</p></div><span className="cg-note">٨ وحدات · من الفكرة إلى التطبيق</span></div><Accordion type="single" collapsible value={activeModule} onValueChange={setActiveModule}>{modules.map((module, i) => <AccordionItem className="cg-module" key={module.title} value={`module-${i}`} id={`module-${i}`}><AccordionTrigger className="cg-module-trigger"><span className="cg-module-number">{digits(i)}</span><span className="cg-module-name">{module.title}</span><span className="cg-module-meta"><span>{module.duration} دقيقة</span><span className="cg-level">{module.level}</span></span></AccordionTrigger><AccordionContent><ul className="cg-points">{module.points.map(point => <li key={point}>{point}</li>)}</ul><CodeBlock code={module.code} /><ModuleCheck index={i} /></AccordionContent></AccordionItem>)}</Accordion></Reveal></section>
    <section id="playground" className="cg-section"><Reveal><div className="cg-section-head"><div><span className="cg-index-label">02 / EXPERIMENT</span><h2>ساحة التجربة</h2></div></div><Playground /></Reveal></section>
    <section id="build" className="cg-section"><Reveal><div className="cg-section-head"><div><span className="cg-index-label">03 / BUILD</span><h2>أنشئ ملف <bdi>CLAUDE.md</bdi></h2></div></div><Builder /></Reveal></section>
    <section id="quiz" className="cg-section"><Reveal><div className="cg-section-head"><div><span className="cg-index-label">04 / CHECK</span><h2>اختبر مستواك</h2></div></div><Quiz onGoToModule={index => jump(`module-${index}`, index)} /></Reveal></section>
    <section id="reference" className="cg-section"><Reveal><div className="cg-section-head"><div><span className="cg-index-label">05 / REFERENCE</span><h2>مرجع سريع</h2></div><label className="w-full md:w-72"><span className="sr-only">البحث في المرجع</span><input placeholder="ابحث عن أمر…" aria-label="البحث في المرجع" value={search} onChange={e => setSearch(e.target.value)} /></label></div><div className="cg-reference">{filtered.map(item => <div className="cg-ref-row" id={`ref-${item.command.slice(1)}`} key={item.command}><code dir="ltr">{item.command}</code><p>{item.description}</p></div>)}</div>{filtered.length === 0 && <p role="status">لا توجد نتائج مطابقة.</p>}<p className="cg-note">قد تختلف الأوامر حسب الإصدار والحساب؛ تحقّق من /help في جلستك الفعلية.</p></Reveal></section>
    <footer className="cg-footer"><div className="cg-footer-top"><span>Claude Code بالعربي — من AI HUB</span><Link to="/">العودة إلى AI HUB <ArrowUpLeft className="inline h-3 w-3" /></Link></div><p>التصميم مستوحى من <a href="https://claude.nagdy.me/ar/" target="_blank" rel="noopener noreferrer">claude.nagdy.me</a></p><p>هذه صفحة تعليمية مستقلة وغير تابعة لشركة Anthropic. Claude علامة تجارية لشركة Anthropic.</p></footer></div>
    <Dialog open={palette} onOpenChange={setPalette}><DialogContent className="cg-overlay p-0 overflow-hidden" dir="rtl" lang="ar"><DialogTitle className="sr-only">البحث في الدليل</DialogTitle><DialogDescription className="sr-only">ابحث عن وحدة أو أمر للانتقال إليه.</DialogDescription><Command><CommandInput placeholder="ابحث عن وحدة أو أمر…" aria-label="البحث في الوحدات والأوامر" /><CommandList><CommandEmpty>لا توجد نتائج.</CommandEmpty><CommandGroup heading="الوحدات">{modules.map((module, i) => <CommandItem key={module.title} value={`${module.title} ${i}`} onSelect={() => jump(`module-${i}`, i)}>{digits(i)} · {module.title}</CommandItem>)}</CommandGroup><CommandGroup heading="المرجع">{reference.map(item => <CommandItem key={item.command} value={`${item.command} ${item.description}`} onSelect={() => { setSearch(''); jump(`ref-${item.command.slice(1)}`); }}><bdi>{item.command}</bdi> — {item.description}</CommandItem>)}</CommandGroup></CommandList></Command></DialogContent></Dialog>
  </div>;
}
