import React, { useState, useRef } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Upload, Download, Loader2, Wand2 } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

const BackgroundRemover = () => {
  const { language, isRTL } = useLanguage();
  const [original, setOriginal] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    setOriginal(URL.createObjectURL(file));
    setResult(null);
    setLoading(true);
    try {
      const { removeBackground } = await import('@imgly/background-removal');
      const blob = await removeBackground(file);
      setResult(URL.createObjectURL(blob));
      toast({ title: language === 'ar' ? 'تم بنجاح' : 'Done!' });
    } catch (e: any) {
      toast({ title: language === 'ar' ? 'فشل' : 'Failed', description: e.message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="min-h-screen bg-background container mx-auto px-4 py-12">
      <div className="text-center mb-10">
        <div className="inline-flex w-16 h-16 rounded-2xl bg-primary/10 text-primary items-center justify-center mb-4">
          <Wand2 className="w-8 h-8" />
        </div>
        <h1 className="text-4xl font-bold mb-3">{language === 'ar' ? 'إزالة خلفية الصور' : 'Background Remover'}</h1>
        <p className="text-muted-foreground">{language === 'ar' ? 'يعمل بالكامل في متصفحك — صورك لا تغادر جهازك.' : 'Runs entirely in your browser — your images never leave your device.'}</p>
      </div>

      <div className="max-w-4xl mx-auto">
        <input ref={inputRef} type="file" accept="image/*" hidden onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} />

        {!original && (
          <div onClick={() => inputRef.current?.click()} className="border-2 border-dashed border-border rounded-2xl p-16 text-center cursor-pointer hover:border-primary transition">
            <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-lg font-medium">{language === 'ar' ? 'اضغط لاختيار صورة' : 'Click to select an image'}</p>
          </div>
        )}

        {original && (
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <p className="text-sm text-muted-foreground mb-2">{language === 'ar' ? 'الأصلي' : 'Original'}</p>
              <img src={original} className="w-full rounded-xl border border-border" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-2">{language === 'ar' ? 'النتيجة' : 'Result'}</p>
              <div className="aspect-square rounded-xl border border-border flex items-center justify-center bg-[conic-gradient(at_50%_50%,hsl(var(--muted))_25%,transparent_25%,transparent_50%,hsl(var(--muted))_50%,hsl(var(--muted))_75%,transparent_75%)] bg-[length:20px_20px]">
                {loading ? <Loader2 className="w-8 h-8 animate-spin text-primary" /> : result ? <img src={result} className="w-full h-full object-contain" /> : <p className="text-muted-foreground text-sm">{language === 'ar' ? 'في الانتظار' : 'Waiting'}</p>}
              </div>
            </div>
          </div>
        )}

        {(original || result) && (
          <div className="flex justify-center gap-3 mt-6">
            <Button variant="outline" onClick={() => { setOriginal(null); setResult(null); }}>
              {language === 'ar' ? 'صورة جديدة' : 'New Image'}
            </Button>
            {result && (
              <Button asChild><a href={result} download="no-bg.png"><Download className="w-4 h-4 mr-2" />{language === 'ar' ? 'تحميل' : 'Download'}</a></Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default BackgroundRemover;
