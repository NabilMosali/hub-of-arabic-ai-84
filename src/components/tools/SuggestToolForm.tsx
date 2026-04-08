import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Lightbulb, Send, Loader2, CheckCircle } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

const categories = [
  'chatbot', 'image', 'video', 'audio', 'writing', 'coding',
  'marketing', 'productivity', 'education', 'design', 'data',
  'automation', 'translation', 'research', 'business', 'other'
];

const categoryLabels: Record<string, string> = {
  chatbot: 'روبوت محادثة',
  image: 'صور',
  video: 'فيديو',
  audio: 'صوت',
  writing: 'كتابة',
  coding: 'برمجة',
  marketing: 'تسويق',
  productivity: 'إنتاجية',
  education: 'تعليم',
  design: 'تصميم',
  data: 'تحليل بيانات',
  automation: 'أتمتة',
  translation: 'ترجمة',
  research: 'بحث',
  business: 'أعمال',
  other: 'أخرى',
};

const SuggestToolForm = () => {
  const { toast } = useToast();
  const { isRTL } = useLanguage();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [form, setForm] = useState({
    tool_name: '',
    tool_url: '',
    category: '',
    description: '',
    suggested_by_name: '',
    suggested_by_email: '',
    suggested_by_phone: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.tool_name || !form.tool_url || !form.suggested_by_name || !form.suggested_by_email) {
      toast({ title: 'يرجى ملء الحقول المطلوبة', variant: 'destructive' });
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.from('tool_suggestions' as any).insert([{
        tool_name: form.tool_name,
        tool_url: form.tool_url,
        category: form.category || null,
        description: form.description || null,
        suggested_by_name: form.suggested_by_name,
        suggested_by_email: form.suggested_by_email,
        suggested_by_phone: form.suggested_by_phone || null,
      }]);

      if (error) throw error;

      setSuccess(true);
      toast({ title: '✅ تم إرسال اقتراحك بنجاح!', description: 'سنقوم بمراجعة الأداة وإضافتها قريباً.' });
      setTimeout(() => {
        setOpen(false);
        setSuccess(false);
        setForm({ tool_name: '', tool_url: '', category: '', description: '', suggested_by_name: '', suggested_by_email: '', suggested_by_phone: '' });
      }, 2000);
    } catch (error: any) {
      toast({ title: '❌ خطأ', description: error.message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2">
          <Lightbulb className="h-4 w-4" />
          اقتراح أداة جديدة
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto" dir="rtl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Lightbulb className="h-5 w-5 text-primary" />
            اقتراح أداة ذكاء اصطناعي
          </DialogTitle>
        </DialogHeader>

        {success ? (
          <div className="flex flex-col items-center gap-4 py-8">
            <CheckCircle className="h-16 w-16 text-green-500" />
            <p className="text-lg font-semibold">شكراً لاقتراحك!</p>
            <p className="text-muted-foreground text-center">سنراجع الأداة المقترحة ونضيفها إلى دليلنا قريباً</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>اسم الأداة *</Label>
                <Input placeholder="مثال: ChatGPT" value={form.tool_name} onChange={e => setForm(f => ({ ...f, tool_name: e.target.value }))} required />
              </div>
              <div className="space-y-2">
                <Label>رابط الأداة *</Label>
                <Input placeholder="https://example.com" type="url" value={form.tool_url} onChange={e => setForm(f => ({ ...f, tool_url: e.target.value }))} required />
              </div>
            </div>

            <div className="space-y-2">
              <Label>التصنيف</Label>
              <Select value={form.category} onValueChange={v => setForm(f => ({ ...f, category: v }))}>
                <SelectTrigger><SelectValue placeholder="اختر التصنيف" /></SelectTrigger>
                <SelectContent>
                  {categories.map(c => (
                    <SelectItem key={c} value={c}>{categoryLabels[c]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>وصف مختصر للأداة</Label>
              <Textarea placeholder="اشرح بإيجاز ما تفعله هذه الأداة..." value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={3} />
            </div>

            <div className="border-t pt-4 space-y-4">
              <p className="text-sm font-medium text-muted-foreground">بياناتك</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>الاسم الكامل *</Label>
                  <Input placeholder="اسمك" value={form.suggested_by_name} onChange={e => setForm(f => ({ ...f, suggested_by_name: e.target.value }))} required />
                </div>
                <div className="space-y-2">
                  <Label>البريد الإلكتروني *</Label>
                  <Input type="email" placeholder="email@example.com" value={form.suggested_by_email} onChange={e => setForm(f => ({ ...f, suggested_by_email: e.target.value }))} required />
                </div>
              </div>
              <div className="space-y-2">
                <Label>رقم الهاتف (اختياري)</Label>
                <Input placeholder="+966..." value={form.suggested_by_phone} onChange={e => setForm(f => ({ ...f, suggested_by_phone: e.target.value }))} />
              </div>
            </div>

            <Button type="submit" className="w-full gap-2" disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              {loading ? 'جاري الإرسال...' : 'إرسال الاقتراح'}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default SuggestToolForm;
