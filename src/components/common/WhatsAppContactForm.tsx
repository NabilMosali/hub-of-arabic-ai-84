import React, { useState } from 'react';
import { z } from 'zod';
import { Loader2, MessageCircle, Send, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { WHATSAPP_NUMBER, whatsappLink } from '@/components/common/WhatsAppButton';

/** Topics a visitor can pick so the WhatsApp message arrives already categorised. */
const TOPICS = [
  { id: 'general', ar: 'استفسار عام', en: 'General inquiry' },
  { id: 'training', ar: 'دورة تدريبية', en: 'Training course' },
  { id: 'consulting', ar: 'استشارة', en: 'Consulting' },
  { id: 'automation', ar: 'أتمتة ووكلاء ذكاء اصطناعي', en: 'Automation & AI agents' },
  { id: 'services', ar: 'خدمة من خدمات المركز', en: 'A center service' },
  { id: 'partnership', ar: 'شراكة أو تعاون', en: 'Partnership' },
];

const MAX_MESSAGE = 800;

/** Control characters and markup would corrupt the wa.me link; collapse whitespace. */
const sanitize = (value: string, max = MAX_MESSAGE) =>
  value
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim()
    .slice(0, max);

const formSchema = z.object({
  fullName: z.string().trim().min(2, 'name').max(100, 'name'),
  phone: z
    .string()
    .trim()
    .max(20, 'phone')
    .regex(/^[+0-9\s-]*$/, 'phone')
    .optional()
    .or(z.literal('')),
  email: z.string().trim().max(255, 'email').email('email').optional().or(z.literal('')),
  topic: z.string().trim().min(1, 'topic').max(40, 'topic'),
  message: z.string().trim().min(5, 'message').max(MAX_MESSAGE, 'message'),
});

type FormState = {
  fullName: string;
  phone: string;
  email: string;
  topic: string;
  message: string;
};

const FIELD_ERRORS: Record<string, { ar: string; en: string }> = {
  name: { ar: 'الرجاء إدخال الاسم الكامل (حرفان على الأقل)', en: 'Please enter your full name (2 characters minimum)' },
  phone: { ar: 'رقم الهاتف غير صحيح (أرقام فقط)', en: 'Invalid phone number (digits only)' },
  email: { ar: 'البريد الإلكتروني غير صحيح', en: 'Invalid email address' },
  topic: { ar: 'الرجاء اختيار موضوع الطلب', en: 'Please choose a topic' },
  message: { ar: 'الرجاء كتابة رسالتك (5 أحرف على الأقل)', en: 'Please write your message (5 characters minimum)' },
};

interface WhatsAppContactFormProps {
  /** Compact fits inside a dialog; page fits inside a section. */
  variant?: 'page' | 'compact';
  /** Called after the chat opens, e.g. to close a dialog. */
  onSent?: () => void;
}

/**
 * In-site request form whose submit opens a WhatsApp chat with AI HUB,
 * pre-filled with the visitor's answers plus the page they were reading.
 */
const WhatsAppContactForm = ({ variant = 'page', onSent }: WhatsAppContactFormProps) => {
  const { isRTL } = useLanguage();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [sentDirect, setSentDirect] = useState(true);
  const [errors, setErrors] = useState<string[]>([]);
  const [form, setForm] = useState<FormState>({
    fullName: '',
    phone: '',
    email: '',
    topic: 'general',
    message: '',
  });

  const set = (field: keyof FormState) => (value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const buildMessage = (data: FormState) => {
    const topic = TOPICS.find((item) => item.id === data.topic) ?? TOPICS[0];
    const pageTitle = typeof document !== 'undefined' ? document.title : '';
    const pageUrl = typeof window !== 'undefined' ? window.location.href : '';

    const lines: (string | false)[] = isRTL
      ? [
          'مرحبًا AI HUB،',
          `أرغب في الاستفسار عن: ${topic.ar}`,
          '',
          `الاسم: ${data.fullName}`,
          data.phone && `الهاتف: ${data.phone}`,
          data.email && `البريد: ${data.email}`,
          '',
          'التفاصيل:',
          data.message,
          '',
          `الصفحة: ${pageTitle}`,
          `الرابط: ${pageUrl}`,
        ]
      : [
          'Hello AI HUB,',
          `I would like to ask about: ${topic.en}`,
          '',
          `Name: ${data.fullName}`,
          data.phone && `Phone: ${data.phone}`,
          data.email && `Email: ${data.email}`,
          '',
          'Details:',
          data.message,
          '',
          `Page: ${pageTitle}`,
          `URL: ${pageUrl}`,
        ];

    return lines.filter((line) => line !== false).join('\n');
  };

  /** Keep a copy of every request in the inbox; never blocks the delivery. */
  const saveCopy = async (data: FormState, text: string) => {
    try {
      const topic = TOPICS.find((item) => item.id === data.topic) ?? TOPICS[0];
      await supabase.from('contact_messages').insert({
        first_name: data.fullName.split(' ')[0] || data.fullName,
        last_name: data.fullName.split(' ').slice(1).join(' ') || data.fullName,
        email: data.email || (user ? `${user.id}@whatsapp.aihubnm.com` : 'whatsapp@aihubnm.com'),
        phone: data.phone || undefined,
        subject: `[WhatsApp] ${topic.en}`,
        message: text,
      });
    } catch (err) {
      console.error('Could not save a copy of the WhatsApp request:', err);
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const data: FormState = {
      fullName: sanitize(form.fullName, 100),
      phone: sanitize(form.phone, 20),
      email: sanitize(form.email, 255),
      topic: form.topic,
      message: sanitize(form.message),
    };

    const parsed = formSchema.safeParse(data);
    if (!parsed.success) {
      const codes = Array.from(
        new Set(
          parsed.error.issues.map((issue) => {
            const field = issue.path[0];
            return field === 'fullName' ? 'name' : typeof field === 'string' ? field : 'name';
          }),
        ),
      );
      setErrors(codes);
      return;
    }
    setErrors([]);

    const text = buildMessage(data);
    setLoading(true);
    try {
      const pageTitle = typeof document !== 'undefined' ? document.title : '';
      const pageUrl = typeof window !== 'undefined' ? window.location.href : '';

      // Deliver straight into the AI HUB WhatsApp Business inbox — no new tab.
      const { error } = await supabase.functions.invoke('send-whatsapp', {
        body: {
          fullName: data.fullName,
          phone: data.phone,
          email: data.email,
          topic: data.topic,
          message: data.message,
          pageUrl,
          pageTitle,
        },
      });

      if (error) {
        // Direct delivery unavailable (e.g. template still in review):
        // fall back to opening a ready-made WhatsApp chat so the visitor is never blocked.
        window.open(whatsappLink(text), '_blank', 'noopener,noreferrer');
        setSentDirect(false);
      } else {
        setSentDirect(true);
      }
      setSent(true);
      await saveCopy(data, text);
      onSent?.();
    } catch (err) {
      console.error('WhatsApp direct send failed:', err);
      window.open(whatsappLink(text), '_blank', 'noopener,noreferrer');
      setSentDirect(false);
      setSent(true);
    } finally {
      setLoading(false);
    }
  };

  const labelClass = 'text-sm font-medium';
  const isCompact = variant === 'compact';

  if (sent) {
    return (
      <div className="text-center py-6 space-y-3">
        <CheckCircle2 className="h-12 w-12 text-green-500 mx-auto" />
        <h3 className="text-lg font-semibold">
          {sentDirect
            ? isRTL ? 'وصلت رسالتك إلى واتساب مباشرة' : 'Your message reached WhatsApp directly'
            : isRTL ? 'فُتحت محادثة واتساب' : 'WhatsApp chat opened'}
        </h3>
        <p className="text-sm text-muted-foreground">
          {sentDirect
            ? isRTL
              ? 'استلمنا استفسارك في واتساب وسنرد عليك بسرعة، دون الحاجة لفتح أي صفحة.'
              : 'We received your inquiry in WhatsApp and will reply shortly — no new tab needed.'
            : isRTL
              ? 'أكمل رسالتك في واتساب وسنرد عليك بسرعة. إذا لم تُفتح المحادثة، اضغط الزر أدناه.'
              : 'Finish your message in WhatsApp and we will reply quickly. If the chat did not open, use the button below.'}
        </p>
        {!sentDirect && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.open(whatsappLink(buildMessage(form)), '_blank', 'noopener,noreferrer')}
          >
            <MessageCircle className="h-4 w-4 me-2" />
            {isRTL ? 'فتح واتساب' : 'Open WhatsApp'}
          </Button>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className={isCompact ? 'space-y-3' : 'space-y-4'} noValidate>
      <div className={isCompact ? 'space-y-1' : 'grid grid-cols-1 md:grid-cols-2 gap-4'}>
        <div className="space-y-1.5">
          <Label htmlFor="wa-name" className={labelClass}>
            {isRTL ? 'الاسم الكامل' : 'Full name'} <span className="text-destructive">*</span>
          </Label>
          <Input
            id="wa-name"
            value={form.fullName}
            onChange={(e) => set('fullName')(e.target.value)}
            placeholder={isRTL ? 'مثال: أحمد علي' : 'e.g. Ahmed Ali'}
            maxLength={100}
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="wa-phone" className={labelClass}>
            {isRTL ? 'رقم الهاتف' : 'Phone'}
          </Label>
          <Input
            id="wa-phone"
            type="tel"
            inputMode="tel"
            value={form.phone}
            onChange={(e) => set('phone')(e.target.value)}
            placeholder={isRTL ? '+967 7x xxx xxxx' : '+967 7x xxx xxxx'}
            maxLength={20}
          />
        </div>
      </div>

      <div className={isCompact ? 'space-y-1' : 'grid grid-cols-1 md:grid-cols-2 gap-4'}>
        <div className="space-y-1.5">
          <Label htmlFor="wa-email" className={labelClass}>
            {isRTL ? 'البريد الإلكتروني' : 'Email'}
          </Label>
          <Input
            id="wa-email"
            type="email"
            value={form.email}
            onChange={(e) => set('email')(e.target.value)}
            placeholder={isRTL ? 'name@example.com' : 'name@example.com'}
            maxLength={255}
          />
        </div>
        <div className="space-y-1.5">
          <Label className={labelClass}>
            {isRTL ? 'موضوع الطلب' : 'Topic'} <span className="text-destructive">*</span>
          </Label>
          <Select value={form.topic} onValueChange={set('topic')}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent dir={isRTL ? 'rtl' : 'ltr'}>
              {TOPICS.map((item) => (
                <SelectItem key={item.id} value={item.id}>
                  {isRTL ? item.ar : item.en}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="wa-message" className={labelClass}>
          {isRTL ? 'رسالتك' : 'Your message'} <span className="text-destructive">*</span>
        </Label>
        <Textarea
          id="wa-message"
          value={form.message}
          onChange={(e) => set('message')(e.target.value.slice(0, MAX_MESSAGE))}
          placeholder={
            isRTL
              ? 'اكتب ما تحتاجه بالتفصيل: المجال، المدة، عدد الأشخاص...'
              : 'Describe what you need: field, duration, number of people...'
          }
          className="min-h-[110px]"
          maxLength={MAX_MESSAGE}
          required
        />
        <p className="text-xs text-muted-foreground text-end">
          {form.message.length}/{MAX_MESSAGE}
        </p>
      </div>

      {errors.length > 0 && (
        <div
          role="alert"
          className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2.5 text-sm text-destructive space-y-1"
        >
          {errors.map((code) => (
            <p key={code}>{isRTL ? FIELD_ERRORS[code]?.ar : FIELD_ERRORS[code]?.en}</p>
          ))}
        </div>
      )}
      <Button type="submit" className="w-full ai-button-primary" disabled={loading}>
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 me-2 animate-spin" />
            {isRTL ? 'جاري الإرسال...' : 'Sending...'}
          </>
        ) : (
          <>
            <Send className="h-4 w-4 me-2" />
            {isRTL ? 'إرسال مباشر إلى واتساب' : 'Send directly to WhatsApp'}
          </>
        )}
      </Button>

      <p className="text-xs text-muted-foreground text-center leading-relaxed">
        {isRTL
          ? 'تُرسل رسالتك مباشرة إلى واتساب AI HUB بمجرد الضغط، بدون فتح أي صفحة جديدة.'
          : 'Your message is sent straight to the AI HUB WhatsApp the moment you press send — no new page.'}
      </p>
    </form>
  );
};

export default WhatsAppContactForm;
