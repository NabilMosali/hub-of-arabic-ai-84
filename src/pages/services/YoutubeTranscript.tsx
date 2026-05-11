import React, { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Youtube, Loader2, Download, Copy } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

const YoutubeTranscript = () => {
  const { language, isRTL } = useLanguage();
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState<string | null>(null);
  const [transcript, setTranscript] = useState('');
  const [summary, setSummary] = useState('');

  const run = async (action: 'transcript' | 'summary' | 'translate') => {
    if (!url) return;
    setLoading(action);
    setTranscript(''); setSummary('');
    try {
      const { data, error } = await supabase.functions.invoke('youtube-transcript', {
        body: { url, action, language },
      });
      if (error || data?.error) throw new Error(data?.error || error?.message);
      setTranscript(data.transcript || '');
      setSummary(data.summary || '');
    } catch (e: any) {
      toast({ title: language === 'ar' ? 'فشل' : 'Failed', description: e.message, variant: 'destructive' });
    } finally { setLoading(null); }
  };

  const copy = (t: string) => { navigator.clipboard.writeText(t); toast({ title: language === 'ar' ? 'تم النسخ' : 'Copied' }); };
  const dl = (t: string, name: string) => { const b = new Blob([t], { type: 'text/plain' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; a.click(); };

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="min-h-screen bg-background container mx-auto px-4 py-12">
      <div className="text-center mb-10">
        <div className="inline-flex w-16 h-16 rounded-2xl bg-red-500/10 text-red-500 items-center justify-center mb-4"><Youtube className="w-8 h-8" /></div>
        <h1 className="text-4xl font-bold mb-3">{language === 'ar' ? 'تفريغ وتلخيص فيديوهات يوتيوب' : 'YouTube Transcript & Summary'}</h1>
        <p className="text-muted-foreground">{language === 'ar' ? 'استخرج النص الكامل ولخّصه بالذكاء الاصطناعي.' : 'Extract full transcript and summarize with AI.'}</p>
      </div>

      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex gap-2">
          <Input placeholder="https://youtube.com/watch?v=..." value={url} onChange={e => setUrl(e.target.value)} />
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => run('transcript')} disabled={!!loading}>
            {loading === 'transcript' ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
            {language === 'ar' ? 'استخراج النص' : 'Get Transcript'}
          </Button>
          <Button variant="secondary" onClick={() => run('summary')} disabled={!!loading}>
            {loading === 'summary' ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
            {language === 'ar' ? 'تلخيص ذكي' : 'AI Summary'}
          </Button>
          <Button variant="outline" onClick={() => run('translate')} disabled={!!loading}>
            {loading === 'translate' ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
            {language === 'ar' ? 'ترجمة' : 'Translate'}
          </Button>
        </div>

        {(transcript || summary) && (
          <Tabs defaultValue={summary ? 'summary' : 'transcript'}>
            <TabsList>
              {summary && <TabsTrigger value="summary">{language === 'ar' ? 'الملخص' : 'Summary'}</TabsTrigger>}
              {transcript && <TabsTrigger value="transcript">{language === 'ar' ? 'النص الكامل' : 'Transcript'}</TabsTrigger>}
            </TabsList>
            {summary && (
              <TabsContent value="summary">
                <div className="rounded-xl border border-border bg-card p-6 whitespace-pre-wrap">{summary}</div>
                <div className="flex gap-2 mt-3">
                  <Button size="sm" variant="outline" onClick={() => copy(summary)}><Copy className="w-4 h-4 mr-2" />{language === 'ar' ? 'نسخ' : 'Copy'}</Button>
                  <Button size="sm" variant="outline" onClick={() => dl(summary, 'summary.txt')}><Download className="w-4 h-4 mr-2" />{language === 'ar' ? 'تحميل' : 'Download'}</Button>
                </div>
              </TabsContent>
            )}
            {transcript && (
              <TabsContent value="transcript">
                <div className="rounded-xl border border-border bg-card p-6 whitespace-pre-wrap max-h-[500px] overflow-auto text-sm">{transcript}</div>
                <div className="flex gap-2 mt-3">
                  <Button size="sm" variant="outline" onClick={() => copy(transcript)}><Copy className="w-4 h-4 mr-2" />{language === 'ar' ? 'نسخ' : 'Copy'}</Button>
                  <Button size="sm" variant="outline" onClick={() => dl(transcript, 'transcript.txt')}><Download className="w-4 h-4 mr-2" />{language === 'ar' ? 'تحميل' : 'Download'}</Button>
                </div>
              </TabsContent>
            )}
          </Tabs>
        )}
      </div>
    </div>
  );
};

export default YoutubeTranscript;
