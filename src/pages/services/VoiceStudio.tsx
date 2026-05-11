import React, { useEffect, useState, useRef } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Mic, Play, Square, Plus, Trash2 } from 'lucide-react';

interface DialogLine { speaker: 'A' | 'B'; text: string; }

const VoiceStudio = () => {
  const { language, isRTL } = useLanguage();
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [text, setText] = useState(language === 'ar' ? 'مرحباً بكم في استوديو الصوت بالذكاء الاصطناعي' : 'Welcome to the AI Voice Studio');
  const [voice, setVoice] = useState<string>('');
  const [rate, setRate] = useState([1]);
  const [pitch, setPitch] = useState([1]);
  const [voiceA, setVoiceA] = useState<string>('');
  const [voiceB, setVoiceB] = useState<string>('');
  const [lines, setLines] = useState<DialogLine[]>([
    { speaker: 'A', text: language === 'ar' ? 'مرحباً، كيف حالك؟' : 'Hello, how are you?' },
    { speaker: 'B', text: language === 'ar' ? 'بخير، شكراً لك!' : "I'm good, thanks!" },
  ]);
  const playingRef = useRef(false);

  useEffect(() => {
    const load = () => {
      const v = window.speechSynthesis.getVoices();
      setVoices(v);
      if (v.length && !voice) {
        const ar = v.find(x => x.lang.startsWith('ar')) || v[0];
        setVoice(ar.name);
        setVoiceA(ar.name);
        setVoiceB((v.find(x => x.lang.startsWith('ar') && x.name !== ar.name) || v[1] || ar).name);
      }
    };
    load();
    window.speechSynthesis.onvoiceschanged = load;
  }, []);

  const speak = (txt: string, voiceName: string, r = rate[0], p = pitch[0]) => new Promise<void>((resolve) => {
    const u = new SpeechSynthesisUtterance(txt);
    const v = voices.find(x => x.name === voiceName);
    if (v) u.voice = v;
    u.rate = r; u.pitch = p;
    u.onend = () => resolve();
    u.onerror = () => resolve();
    window.speechSynthesis.speak(u);
  });

  const playSingle = () => speak(text, voice);
  const stop = () => { playingRef.current = false; window.speechSynthesis.cancel(); };

  const playDialog = async () => {
    playingRef.current = true;
    for (const line of lines) {
      if (!playingRef.current) break;
      await speak(line.text, line.speaker === 'A' ? voiceA : voiceB);
    }
    playingRef.current = false;
  };

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="min-h-screen bg-background container mx-auto px-4 py-12">
      <div className="text-center mb-10">
        <div className="inline-flex w-16 h-16 rounded-2xl bg-primary/10 text-primary items-center justify-center mb-4"><Mic className="w-8 h-8" /></div>
        <h1 className="text-4xl font-bold mb-3">{language === 'ar' ? 'استوديو الصوت' : 'Voice Studio'}</h1>
        <p className="text-muted-foreground">{language === 'ar' ? 'تحويل النص إلى كلام وإنشاء حوارات صوتية مجاناً' : 'Free text-to-speech and dialog generation'}</p>
      </div>

      <Tabs defaultValue="tts" className="max-w-4xl mx-auto">
        <TabsList className="grid grid-cols-2 mb-6">
          <TabsTrigger value="tts">{language === 'ar' ? 'تحويل نص لصوت' : 'Text to Speech'}</TabsTrigger>
          <TabsTrigger value="dialog">{language === 'ar' ? 'مولد الحوار' : 'Dialog Generator'}</TabsTrigger>
        </TabsList>

        <TabsContent value="tts" className="space-y-4">
          <Textarea value={text} onChange={e => setText(e.target.value)} rows={6} />
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <Label>{language === 'ar' ? 'الصوت' : 'Voice'}</Label>
              <Select value={voice} onValueChange={setVoice}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{voices.map(v => <SelectItem key={v.name} value={v.name}>{v.name} ({v.lang})</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label>{language === 'ar' ? 'السرعة' : 'Rate'}: {rate[0].toFixed(1)}</Label>
              <Slider value={rate} onValueChange={setRate} min={0.5} max={2} step={0.1} />
            </div>
            <div>
              <Label>{language === 'ar' ? 'الطبقة' : 'Pitch'}: {pitch[0].toFixed(1)}</Label>
              <Slider value={pitch} onValueChange={setPitch} min={0.5} max={2} step={0.1} />
            </div>
          </div>
          <div className="flex gap-2">
            <Button onClick={playSingle}><Play className="w-4 h-4 mr-2" />{language === 'ar' ? 'تشغيل' : 'Play'}</Button>
            <Button variant="outline" onClick={stop}><Square className="w-4 h-4 mr-2" />{language === 'ar' ? 'إيقاف' : 'Stop'}</Button>
          </div>
        </TabsContent>

        <TabsContent value="dialog" className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label>{language === 'ar' ? 'صوت المتحدث A' : 'Speaker A voice'}</Label>
              <Select value={voiceA} onValueChange={setVoiceA}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{voices.map(v => <SelectItem key={v.name} value={v.name}>{v.name} ({v.lang})</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label>{language === 'ar' ? 'صوت المتحدث B' : 'Speaker B voice'}</Label>
              <Select value={voiceB} onValueChange={setVoiceB}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{voices.map(v => <SelectItem key={v.name} value={v.name}>{v.name} ({v.lang})</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            {lines.map((line, i) => (
              <div key={i} className="flex gap-2 items-start">
                <Select value={line.speaker} onValueChange={v => { const n = [...lines]; n[i].speaker = v as 'A' | 'B'; setLines(n); }}>
                  <SelectTrigger className="w-20"><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="A">A</SelectItem><SelectItem value="B">B</SelectItem></SelectContent>
                </Select>
                <Input value={line.text} onChange={e => { const n = [...lines]; n[i].text = e.target.value; setLines(n); }} className="flex-1" />
                <Button size="icon" variant="ghost" onClick={() => setLines(lines.filter((_, x) => x !== i))}><Trash2 className="w-4 h-4" /></Button>
              </div>
            ))}
            <Button variant="outline" size="sm" onClick={() => setLines([...lines, { speaker: lines[lines.length - 1]?.speaker === 'A' ? 'B' : 'A', text: '' }])}><Plus className="w-4 h-4 mr-2" />{language === 'ar' ? 'إضافة سطر' : 'Add line'}</Button>
          </div>

          <div className="flex gap-2">
            <Button onClick={playDialog}><Play className="w-4 h-4 mr-2" />{language === 'ar' ? 'تشغيل الحوار' : 'Play Dialog'}</Button>
            <Button variant="outline" onClick={stop}><Square className="w-4 h-4 mr-2" />{language === 'ar' ? 'إيقاف' : 'Stop'}</Button>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default VoiceStudio;
