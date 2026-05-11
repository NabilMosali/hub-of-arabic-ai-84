import React, { useEffect, useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Settings, Save, Send, KeyRound } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

const KEYS = ['openrouter', 'replicate', 'elevenlabs', 'removebg'];

const UserSettings = () => {
  const { language, isRTL } = useLanguage();
  const [keys, setKeys] = useState<Record<string, string>>({});
  const [webhook, setWebhook] = useState('');
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    try {
      const k = JSON.parse(localStorage.getItem('user_api_keys') || '{}');
      setKeys(k);
      setWebhook(localStorage.getItem('user_webhook') || '');
    } catch { /* ignore */ }
  }, []);

  const save = () => {
    localStorage.setItem('user_api_keys', JSON.stringify(keys));
    localStorage.setItem('user_webhook', webhook);
    toast({ title: language === 'ar' ? 'تم الحفظ' : 'Saved' });
  };

  const testWebhook = async () => {
    if (!webhook) return;
    setTesting(true);
    try {
      await fetch(webhook, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event: 'test', source: 'AI HUB Services Hub', timestamp: new Date().toISOString() }),
      });
      toast({ title: language === 'ar' ? 'تم الإرسال' : 'Sent', description: language === 'ar' ? 'تحقق من نقطة الاستقبال' : 'Check your endpoint' });
    } catch (e: any) {
      toast({ title: 'Error', description: e.message, variant: 'destructive' });
    } finally { setTesting(false); }
  };

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="min-h-screen bg-background container mx-auto px-4 py-12">
      <div className="text-center mb-10">
        <div className="inline-flex w-16 h-16 rounded-2xl bg-primary/10 text-primary items-center justify-center mb-4"><Settings className="w-8 h-8" /></div>
        <h1 className="text-4xl font-bold mb-3">{language === 'ar' ? 'إعدادات API و Webhooks' : 'API Keys & Webhooks'}</h1>
        <p className="text-muted-foreground">{language === 'ar' ? 'تُحفظ المفاتيح محلياً في متصفحك فقط. لا يتم إرسالها لخوادمنا.' : 'Keys are stored locally in your browser only.'}</p>
      </div>

      <div className="max-w-2xl mx-auto space-y-6">
        <div className="rounded-2xl border border-border bg-card p-6 space-y-4">
          <div className="flex items-center gap-2 mb-2"><KeyRound className="w-5 h-5 text-primary" /><h3 className="font-bold">{language === 'ar' ? 'مفاتيح API الشخصية' : 'Personal API Keys'}</h3></div>
          {KEYS.map(k => (
            <div key={k}>
              <Label className="capitalize">{k}</Label>
              <Input type="password" placeholder={`${k} api key`} value={keys[k] || ''} onChange={e => setKeys({ ...keys, [k]: e.target.value })} />
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 space-y-4">
          <div className="flex items-center gap-2 mb-2"><Send className="w-5 h-5 text-primary" /><h3 className="font-bold">Webhook URL</h3></div>
          <Input placeholder="https://your-endpoint.com/hook" value={webhook} onChange={e => setWebhook(e.target.value)} />
          <p className="text-xs text-muted-foreground">{language === 'ar' ? 'سيتم إرسال أحداث الإنشاء (صور، محادثات...) إلى هذا العنوان.' : 'Generation events will be sent to this URL.'}</p>
          <Button variant="outline" size="sm" onClick={testWebhook} disabled={!webhook || testing}>
            <Send className="w-4 h-4 mr-2" />{language === 'ar' ? 'إرسال اختبار' : 'Send test'}
          </Button>
        </div>

        <Button onClick={save} className="w-full"><Save className="w-4 h-4 mr-2" />{language === 'ar' ? 'حفظ الإعدادات' : 'Save Settings'}</Button>
      </div>
    </div>
  );
};

export default UserSettings;
