import React, { useState, useRef } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { FileText, Upload, Download, Loader2 } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

const DocumentTools = () => {
  const { language, isRTL } = useLanguage();
  const [docxText, setDocxText] = useState('');
  const [pdfText, setPdfText] = useState('');
  const [html, setHtml] = useState('<h1>Hello!</h1>\n<p>This will be converted to PDF.</p>');
  const [loading, setLoading] = useState(false);
  const docxRef = useRef<HTMLInputElement>(null);
  const pdfRef = useRef<HTMLInputElement>(null);
  const htmlPreview = useRef<HTMLDivElement>(null);

  const extractDocx = async (f: File) => {
    setLoading(true);
    try {
      const mammoth = await import('mammoth');
      const buf = await f.arrayBuffer();
      const r = await mammoth.extractRawText({ arrayBuffer: buf });
      setDocxText(r.value);
    } catch (e: any) { toast({ title: 'Error', description: e.message, variant: 'destructive' }); }
    finally { setLoading(false); }
  };

  const extractPdf = async (f: File) => {
    setLoading(true);
    try {
      const pdfjs: any = await import('pdfjs-dist');
      pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.mjs`;
      const buf = await f.arrayBuffer();
      const doc = await pdfjs.getDocument({ data: buf }).promise;
      let txt = '';
      for (let i = 1; i <= doc.numPages; i++) {
        const page = await doc.getPage(i);
        const c = await page.getTextContent();
        txt += c.items.map((it: any) => it.str).join(' ') + '\n\n';
      }
      setPdfText(txt);
    } catch (e: any) { toast({ title: 'Error', description: e.message, variant: 'destructive' }); }
    finally { setLoading(false); }
  };

  const htmlToPdf = async () => {
    setLoading(true);
    try {
      const [{ default: jsPDF }, { default: html2canvas }] = await Promise.all([
        import('jspdf'), import('html2canvas')
      ]);
      const node = htmlPreview.current!;
      const canvas = await html2canvas(node, { scale: 2, backgroundColor: '#fff' });
      const img = canvas.toDataURL('image/png');
      const pdf = new jsPDF({ unit: 'pt', format: 'a4' });
      const w = pdf.internal.pageSize.getWidth();
      const h = (canvas.height * w) / canvas.width;
      pdf.addImage(img, 'PNG', 0, 0, w, h);
      pdf.save('document.pdf');
    } catch (e: any) { toast({ title: 'Error', description: e.message, variant: 'destructive' }); }
    finally { setLoading(false); }
  };

  const dl = (t: string, name: string) => { const b = new Blob([t], { type: 'text/plain' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; a.click(); };

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="min-h-screen bg-background container mx-auto px-4 py-12">
      <div className="text-center mb-10">
        <div className="inline-flex w-16 h-16 rounded-2xl bg-primary/10 text-primary items-center justify-center mb-4"><FileText className="w-8 h-8" /></div>
        <h1 className="text-4xl font-bold mb-3">{language === 'ar' ? 'أدوات المستندات' : 'Document Tools'}</h1>
        <p className="text-muted-foreground">{language === 'ar' ? 'PDF و DOCX و HTML — كل شيء في المتصفح.' : 'PDF, DOCX, HTML — all in your browser.'}</p>
      </div>

      <Tabs defaultValue="pdf" className="max-w-4xl mx-auto">
        <TabsList className="grid grid-cols-3 mb-6">
          <TabsTrigger value="pdf">PDF → {language === 'ar' ? 'نص' : 'Text'}</TabsTrigger>
          <TabsTrigger value="docx">DOCX → {language === 'ar' ? 'نص' : 'Text'}</TabsTrigger>
          <TabsTrigger value="html">HTML → PDF</TabsTrigger>
        </TabsList>

        <TabsContent value="pdf" className="space-y-4">
          <input ref={pdfRef} type="file" accept="application/pdf" hidden onChange={e => e.target.files?.[0] && extractPdf(e.target.files[0])} />
          <Button onClick={() => pdfRef.current?.click()} disabled={loading}>
            {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
            {language === 'ar' ? 'اختر ملف PDF' : 'Choose PDF file'}
          </Button>
          {pdfText && (
            <>
              <Textarea value={pdfText} onChange={e => setPdfText(e.target.value)} rows={15} />
              <Button variant="outline" onClick={() => dl(pdfText, 'extracted.txt')}><Download className="w-4 h-4 mr-2" />{language === 'ar' ? 'تحميل النص' : 'Download text'}</Button>
            </>
          )}
        </TabsContent>

        <TabsContent value="docx" className="space-y-4">
          <input ref={docxRef} type="file" accept=".docx" hidden onChange={e => e.target.files?.[0] && extractDocx(e.target.files[0])} />
          <Button onClick={() => docxRef.current?.click()} disabled={loading}>
            {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
            {language === 'ar' ? 'اختر ملف DOCX' : 'Choose DOCX file'}
          </Button>
          {docxText && (
            <>
              <Textarea value={docxText} onChange={e => setDocxText(e.target.value)} rows={15} />
              <Button variant="outline" onClick={() => dl(docxText, 'extracted.txt')}><Download className="w-4 h-4 mr-2" />{language === 'ar' ? 'تحميل النص' : 'Download text'}</Button>
            </>
          )}
        </TabsContent>

        <TabsContent value="html" className="space-y-4">
          <Textarea value={html} onChange={e => setHtml(e.target.value)} rows={8} className="font-mono text-sm" />
          <div ref={htmlPreview} className="bg-white text-black p-6 rounded-xl border border-border" dangerouslySetInnerHTML={{ __html: html }} />
          <Button onClick={htmlToPdf} disabled={loading}>
            {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Download className="w-4 h-4 mr-2" />}
            {language === 'ar' ? 'تحويل إلى PDF' : 'Convert to PDF'}
          </Button>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default DocumentTools;
