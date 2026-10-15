import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { Globe, Loader2, Wand2, Download, ExternalLink, Code2, Eye, Square, ArrowRight, Monitor, Smartphone } from 'lucide-react';
import { toast } from 'sonner';

const FN_URL = 'https://ytipvfrlsmazamdyfidk.supabase.co/functions/v1/website-builder';
const ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl0aXB2ZnJsc21hemFtZHlmaWRrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTI2NDYyNjMsImV4cCI6MjA2ODIyMjI2M30.BjElshEQm5Sq41n_-5gdlGZH6Euauwuo6a4quSSMxUQ';

const WebsiteBuilder = () => {
  const { language } = useLanguage();
  const ar = language === 'ar';
  const [description, setDescription] = useState('');
  const [style, setStyle] = useState('modern');
  const [siteLang, setSiteLang] = useState<'ar' | 'en'>(ar ? 'ar' : 'en');
  const [html, setHtml] = useState('');
  const [loading, setLoading] = useState(false);
  const [view, setView] = useState<'preview' | 'code'>('preview');
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');
  const abortRef = useRef<AbortController | null>(null);

  const styles = [
    { id: 'modern', ar: 'عصري', en: 'Modern' },
    { id: 'minimal', ar: 'بسيط وأنيق', en: 'Minimal' },
    { id: 'luxury', ar: 'فاخر', en: 'Luxury' },
    { id: 'playful', ar: 'مرح وملوّن', en: 'Playful' },
    { id: 'corporate', ar: 'رسمي للشركات', en: 'Corporate' },
  ];

  const examples = ar
    ? ['مطعم مندي في صنعاء مع قائمة طعام وحجز طاولات', 'عيادة أسنان حديثة مع خدمات وأطباء ومواعيد', 'متجر عطور فاخرة مع منتجات مميزة وتواصل واتساب']
    : ['A specialty coffee shop with menu and location', 'A modern dental clinic with services and booking', 'A freelance designer portfolio with projects'];

  const generate = async () => {
    const d = description.trim();
    if (d.length < 10) { toast.error(ar ? 'اكتب وصفاً لا يقل عن 10 أحرف' : 'Write at least 10 characters'); return; }
    setLoading(true); setHtml(''); setView('code');
    const ctrl = new AbortController(); abortRef.current = ctrl;
    try {
      const res = await fetch(FN_URL, {
        method: 'POST', signal: ctrl.signal,
        headers: { 'Content-Type': 'application/json', apikey: ANON, Authorization: `Bearer ${ANON}` },
        body: JSON.stringify({ description: d, style, language: siteLang }),
      });
      if (!res.ok || !res.body) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error || `Error ${res.status}`);
      }
      const reader = res.body.getReader(); const dec = new TextDecoder(); let acc = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += dec.decode(value, { stream: true });
        setHtml(acc);
      }
      acc = acc.replace(/^```html?\s*/i, '').replace(/```\s*$/, '').trim();
      setHtml(acc);
      if (!acc) throw new Error(ar ? 'لم يتم إنشاء أي محتوى' : 'No content generated');
      setView('preview');
      toast.success(ar ? 'صفحتك جاهزة!' : 'Your page is ready!');
    } catch (e: any) {
      if (e?.name !== 'AbortError') toast.error(e.message || (ar ? 'حدث خطأ' : 'Something went wrong'));
    } finally { setLoading(false); abortRef.current = null; }
  };

  const openTab = () => window.open(URL.createObjectURL(new Blob([html], { type: 'text/html' })), '_blank');
  const download = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
    a.download = 'website.html'; a.click();
  };

  return (
    <div className="min-h-screen" dir={ar ? 'rtl' : 'ltr'}>
      <section className="py-14 bg-gradient-to-b from-primary/10 to-background">
        <div className="container mx-auto px-4 max-w-4xl text-center">
          <Link to="/wakil" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary mb-4">
            <ArrowRight className={`h-4 w-4 ${ar ? '' : 'rotate-180'}`} /> {ar ? 'العودة إلى وكيل AI HUB' : 'Back to Wakil AI HUB'}
          </Link>
          <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 text-primary px-5 py-2 rounded-full mb-5">
            <Globe className="h-5 w-5" /> <span className="font-medium">{ar ? 'صانع المواقع' : 'Website Builder'}</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-bold mb-4">{ar ? 'صِف مشروعك… واحصل على صفحة جاهزة' : 'Describe your business, get a ready page'}</h1>
          <p className="text-muted-foreground text-lg">{ar ? 'اكتب فكرة موقعك بلغتك، وسيبني الذكاء الاصطناعي صفحة كاملة يمكنك معاينتها وتنزيلها.' : 'Write your idea and AI builds a full page you can preview and download.'}</p>
        </div>
      </section>

      <section className="container mx-auto px-4 py-10 grid lg:grid-cols-[380px_1fr] gap-6">
        <Card className="h-fit">
          <CardContent className="p-5 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="desc">{ar ? 'وصف الموقع *' : 'Website description *'}</Label>
              <Textarea id="desc" rows={7} maxLength={3000} value={description} onChange={(e) => setDescription(e.target.value)}
                placeholder={ar ? 'مثال: موقع لمركز تدريب يقدم دورات في الذكاء الاصطناعي، مع قسم للدورات وآراء المتدربين ونموذج تواصل' : 'e.g. A training center offering AI courses with testimonials and contact form'} />
              <p className="text-xs text-muted-foreground">{description.length}/3000</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {examples.map((x) => (
                <button key={x} type="button" onClick={() => setDescription(x)} className="text-xs px-3 py-1.5 rounded-full border hover:border-primary hover:text-primary transition-colors">{x}</button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>{ar ? 'الطابع' : 'Style'}</Label>
                <Select value={style} onValueChange={setStyle}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{styles.map((s) => <SelectItem key={s.id} value={s.id}>{ar ? s.ar : s.en}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>{ar ? 'لغة الموقع' : 'Site language'}</Label>
                <Select value={siteLang} onValueChange={(v) => setSiteLang(v as 'ar' | 'en')}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="ar">العربية</SelectItem><SelectItem value="en">English</SelectItem></SelectContent>
                </Select>
              </div>
            </div>
            {loading ? (
              <Button variant="outline" className="w-full" size="lg" onClick={() => abortRef.current?.abort()}>
                <Square className="h-4 w-4 me-2" /> {ar ? 'إيقاف' : 'Stop'}
              </Button>
            ) : (
              <Button className="w-full" size="lg" onClick={generate}>
                <Wand2 className="h-5 w-5 me-2" /> {html ? (ar ? 'إعادة الإنشاء' : 'Regenerate') : (ar ? 'أنشئ الصفحة' : 'Build page')}
              </Button>
            )}
            <p className="text-xs text-muted-foreground">{ar ? 'قد تستغرق العملية 30–90 ثانية. البيانات والصور في الصفحة أمثلة يمكنك تعديلها.' : 'Takes 30–90 seconds. Contact details and images are placeholders.'}</p>
          </CardContent>
        </Card>

        <Card className="overflow-hidden min-h-[600px] flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b p-3">
            <div className="flex gap-1">
              <Button size="sm" variant={view === 'preview' ? 'default' : 'ghost'} onClick={() => setView('preview')} disabled={!html || loading}><Eye className="h-4 w-4 me-1" />{ar ? 'معاينة' : 'Preview'}</Button>
              <Button size="sm" variant={view === 'code' ? 'default' : 'ghost'} onClick={() => setView('code')} disabled={!html}><Code2 className="h-4 w-4 me-1" />{ar ? 'الكود' : 'Code'}</Button>
              <Button size="sm" variant="ghost" onClick={() => setDevice(device === 'desktop' ? 'mobile' : 'desktop')} disabled={!html || loading} aria-label="device">
                {device === 'desktop' ? <Smartphone className="h-4 w-4" /> : <Monitor className="h-4 w-4" />}
              </Button>
            </div>
            <div className="flex gap-1">
              <Button size="sm" variant="outline" onClick={openTab} disabled={!html || loading}><ExternalLink className="h-4 w-4 me-1" />{ar ? 'فتح' : 'Open'}</Button>
              <Button size="sm" variant="outline" onClick={download} disabled={!html || loading}><Download className="h-4 w-4 me-1" />{ar ? 'تنزيل' : 'Download'}</Button>
            </div>
          </div>
          <div className="flex-1 bg-muted/40 flex justify-center">
            {!html && !loading && (
              <div className="m-auto text-center text-muted-foreground p-8">
                <Globe className="h-14 w-14 mx-auto mb-3 opacity-40" />
                <p>{ar ? 'ستظهر معاينة موقعك هنا' : 'Your site preview will appear here'}</p>
              </div>
            )}
            {loading && !html && <div className="m-auto flex items-center gap-2 text-muted-foreground"><Loader2 className="h-5 w-5 animate-spin" />{ar ? 'جاري التصميم…' : 'Designing…'}</div>}
            {html && view === 'code' && (
              <pre dir="ltr" className="w-full text-xs p-4 overflow-auto max-h-[75vh] whitespace-pre-wrap font-mono">{html}</pre>
            )}
            {html && view === 'preview' && !loading && (
              <iframe title="preview" srcDoc={html} sandbox="allow-same-origin"
                className={`bg-background border-0 h-[75vh] transition-all ${device === 'mobile' ? 'w-[390px] my-4 rounded-xl shadow-lg' : 'w-full'}`} />
            )}
          </div>
        </Card>
      </section>
    </div>
  );
};

export default WebsiteBuilder;
