import React, { useRef, useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Languages, Upload, Download, Loader2 } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

const BookTranslator = () => {
  const { language, isRTL } = useLanguage();
  const [src, setSrc] = useState('');
  const [out, setOut] = useState('');
  const [target, setTarget] = useState('ar');
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const upload = async (f: File) => {
    setLoading(true);
    try {
      if (f.name.endsWith('.docx')) {
        const mammoth = await import('mammoth');
        const buf = await f.arrayBuffer();
        const r = await mammoth.extractRawText({ arrayBuffer: buf });
        setSrc(r.value);
      } else {
        setSrc(await f.text());
      }
    } catch (e: any) { toast({ title: 'Error', description: e.message, variant: 'destructive' }); }
    finally { setLoading(false); }
  };

  const translate = async () => {
    if (!src.trim()) return;
    setLoading(true); setOut('');
    try {
      const { data, error } = await supabase.functions.invoke('translate-text', {
        body: { text: src, target },
      });
      if (error || data?.error) throw new Error(data?.error || error?.message);
      setOut(data.translation);
      toast({ title: language === 'ar' ? `تمت الترجمة (${data.chunks} جزء)` : `Translated (${data.chunks} chunks)` });
    } catch (e: any) { toast({ title: 'Error', description: e.message, variant: 'destructive' }); }
    finally { setLoading(false); }
  };

  const dl = () => { const b = new Blob([out], { type: 'text/plain;charset=utf-8' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'translation.txt'; a.click(); };

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="min-h-screen bg-background container mx-auto px-4 py-12">
      <div className="text-center mb-10">
        <div className="inline-flex w-16 h-16 rounded-2xl bg-primary/10 text-primary items-center justify-center mb-4"><Languages className="w-8 h-8" /></div>
        <h1 className="text-4xl font-bold mb-3">{language === 'ar' ? 'مترجم الكتب' : 'Book Translator'}</h1>
        <p className="text-muted-foreground">{language === 'ar' ? 'ارفع ملف TXT أو DOCX واحصل على ترجمة كاملة بالذكاء الاصطناعي.' : 'Upload TXT or DOCX and get a full AI translation.'}</p>
      </div>

      <div className="max-w-6xl mx-auto space-y-4">
        <div className="flex flex-wrap gap-3 items-end">
          <input ref={inputRef} type="file" accept=".txt,.docx,.md" hidden onChange={e => e.target.files?.[0] && upload(e.target.files[0])} />
          <Button variant="outline" onClick={() => inputRef.current?.click()} disabled={loading}><Upload className="w-4 h-4 mr-2" />{language === 'ar' ? 'رفع ملف' : 'Upload'}</Button>
          <div>
            <Label>{language === 'ar' ? 'إلى لغة' : 'Target language'}</Label>
            <Select value={target} onValueChange={setTarget}>
              <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="ar">العربية</SelectItem>
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="fr">Français</SelectItem>
                <SelectItem value="es">Español</SelectItem>
                <SelectItem value="de">Deutsch</SelectItem>
                <SelectItem value="tr">Türkçe</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button onClick={translate} disabled={loading || !src}>
            {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Languages className="w-4 h-4 mr-2" />}
            {language === 'ar' ? 'ترجمة' : 'Translate'}
          </Button>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <Label>{language === 'ar' ? 'النص الأصلي' : 'Source'}</Label>
            <Textarea value={src} onChange={e => setSrc(e.target.value)} rows={20} placeholder={language === 'ar' ? 'الصق النص أو ارفع ملف...' : 'Paste text or upload a file...'} />
          </div>
          <div>
            <div className="flex justify-between items-center">
              <Label>{language === 'ar' ? 'الترجمة' : 'Translation'}</Label>
              {out && <Button size="sm" variant="ghost" onClick={dl}><Download className="w-4 h-4 mr-1" />{language === 'ar' ? 'تحميل' : 'Download'}</Button>}
            </div>
            <Textarea value={out} readOnly rows={20} placeholder={language === 'ar' ? 'ستظهر الترجمة هنا...' : 'Translation will appear here...'} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookTranslator;
