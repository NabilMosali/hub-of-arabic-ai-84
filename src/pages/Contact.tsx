import React, { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Mail, Phone, MapPin, MessageSquare, Send, Clock, Loader2, CheckCircle, Zap, ShieldCheck, Headphones, ArrowUpRight } from 'lucide-react';
import { useContactMessages } from '@/hooks/useContactMessages';
import { useToast } from '@/components/ui/use-toast';
import SocialFeedsSection from '@/components/home/SocialFeedsSection';
import WhatsAppContactForm from '@/components/common/WhatsAppContactForm';

const emptyForm = { firstName: '', lastName: '', email: '', phone: '', subject: '', message: '' };

const Contact = () => {
  const { t, isRTL } = useLanguage();
  const { submitContactMessage, loading, error } = useContactMessages();
  const { toast } = useToast();
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState(emptyForm);

  const channels = [
    { icon: MessageSquare, title: t('contact.whatsapp'), value: '+967 770 336 665', note: isRTL ? 'أسرع رد — خلال دقائق' : 'Fastest — replies in minutes', onClick: () => window.open('https://wa.me/967770336665', '_blank', 'noopener,noreferrer') },
    { icon: Mail, title: t('contact.email'), value: 'info@aihubnm.com', note: isRTL ? 'رد خلال 24 ساعة' : 'Reply within 24 hours', onClick: () => { window.location.href = 'mailto:info@aihubnm.com'; } },
    { icon: Phone, title: t('contact.phone'), value: '+967 770 336 665', note: isRTL ? 'خلال ساعات العمل' : 'During business hours', onClick: () => { window.location.href = 'tel:+967770336665'; } },
  ];

  const promises = [
    { icon: Zap, label: isRTL ? 'رد سريع' : 'Fast response' },
    { icon: ShieldCheck, label: isRTL ? 'بياناتك آمنة' : 'Your data is safe' },
    { icon: Headphones, label: isRTL ? 'دعم بالعربية والإنجليزية' : 'Arabic & English support' },
  ];

  const handleInputChange = (field: string, value: string) => setFormData(prev => ({ ...prev, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await submitContactMessage({
      first_name: formData.firstName,
      last_name: formData.lastName,
      email: formData.email,
      phone: formData.phone || undefined,
      subject: formData.subject,
      message: formData.message,
    });
    if (success) {
      setSubmitted(true);
      setFormData(emptyForm);
      toast({ title: t('contact.successTitle'), description: t('contact.successDesc'), duration: 5000 });
    } else {
      toast({ title: isRTL ? 'خطأ في الإرسال' : 'Sending failed', description: error || (isRTL ? 'يرجى المحاولة مرة أخرى.' : 'Please try again.'), variant: 'destructive', duration: 5000 });
    }
  };

  const faqs = [1, 2, 3].map(n => ({ q: t(`contact.faq${n}Q`), a: t(`contact.faq${n}A`) }));

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border bg-gradient-to-b from-primary/10 to-background">
        <div className="container mx-auto px-4 pt-20 pb-14 text-center max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
            <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
            {isRTL ? 'فريقنا متاح الآن' : 'Our team is available now'}
          </span>
          <h1 className="mt-6 text-4xl md:text-6xl font-bold gradient-text">{t('contact.title')}</h1>
          <p className="mt-5 text-lg md:text-xl text-muted-foreground">{t('contact.subtitle')}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-3">
            {promises.map(p => (
              <span key={p.label} className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                <p.icon className="h-4 w-4 text-primary" />{p.label}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Main: info sidebar + form */}
      <section className="py-14">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Sidebar */}
            <aside className="lg:col-span-5 space-y-4 lg:sticky lg:top-24">
              <h2 className="text-2xl font-bold">{isRTL ? 'اختر طريقة التواصل' : 'Choose how to reach us'}</h2>
              <p className="text-muted-foreground">{isRTL ? 'كل القنوات تصل إلى نفس الفريق — اختر الأنسب لك.' : 'Every channel reaches the same team — pick what suits you.'}</p>
              <div className="space-y-3 pt-2">
                {channels.map(c => (
                  <button key={c.title} onClick={c.onClick} className="group w-full flex items-center gap-4 rounded-xl border border-border bg-card p-4 text-start transition-all hover:border-primary/50 hover:shadow-md">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                      <c.icon className="h-5 w-5" />
                    </span>
                    <span className="flex-1 min-w-0">
                      <span className="block font-semibold text-foreground">{c.title}</span>
                      <span className="block text-sm text-foreground/80" dir="ltr" style={{ textAlign: isRTL ? 'right' : 'left' }}>{c.value}</span>
                      <span className="block text-xs text-muted-foreground mt-0.5">{c.note}</span>
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-muted-foreground group-hover:text-primary rtl:-scale-x-100" />
                  </button>
                ))}
              </div>
              <Card className="ai-card">
                <CardContent className="p-5 space-y-4">
                  <div className="flex items-start gap-3">
                    <Clock className="h-5 w-5 text-primary mt-0.5" />
                    <div><p className="font-medium">{t('contact.workingHours')}</p><p className="text-sm text-muted-foreground">{t('contact.workingHoursValue')}</p></div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MapPin className="h-5 w-5 text-primary mt-0.5" />
                    <div><p className="font-medium">{t('contact.address')}</p><p className="text-sm text-muted-foreground">{t('contact.addressValue')}</p></div>
                  </div>
                </CardContent>
              </Card>
            </aside>

            {/* Form */}
            <div className="lg:col-span-7">
              <Card className="ai-card overflow-hidden">
                <CardContent className="p-6 md:p-8">
                  <Tabs defaultValue="whatsapp">
                    <TabsList className="grid w-full grid-cols-2 mb-6">
                      <TabsTrigger value="whatsapp" className="gap-2"><MessageSquare className="h-4 w-4" />{isRTL ? 'عبر واتساب' : 'Via WhatsApp'}</TabsTrigger>
                      <TabsTrigger value="email" className="gap-2"><Mail className="h-4 w-4" />{isRTL ? 'عبر البريد' : 'Via email'}</TabsTrigger>
                    </TabsList>

                    <TabsContent value="whatsapp" className="mt-0 space-y-4">
                      <div>
                        <h3 className="text-xl font-semibold">{isRTL ? 'أرسل استفسارك مباشرة إلى واتساب' : 'Send your question straight to WhatsApp'}</h3>
                        <p className="text-sm text-muted-foreground mt-1">{isRTL ? 'تصل رسالتك إلى فريقنا فوراً مع اسمك ورقمك.' : 'Your message reaches our team instantly with your name and number.'}</p>
                      </div>
                      <WhatsAppContactForm variant="page" />
                    </TabsContent>

                    <TabsContent value="email" className="mt-0">
                      <div className="mb-6">
                        <h3 className="text-xl font-semibold">{t('contact.formTitle')}</h3>
                        <p className="text-sm text-muted-foreground mt-1">{t('contact.formDesc')}</p>
                      </div>
                      {submitted ? (
                        <div className="text-center py-10">
                          <CheckCircle className="h-14 w-14 text-primary mx-auto mb-4" />
                          <h3 className="text-xl font-semibold mb-2">{t('contact.successTitle')}</h3>
                          <p className="text-muted-foreground mb-6">{t('contact.successDesc')}</p>
                          <Button variant="outline" onClick={() => setSubmitted(false)}>{t('contact.sendAnother')}</Button>
                        </div>
                      ) : (
                        <form onSubmit={handleSubmit} className="space-y-5">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-2"><Label htmlFor="firstName">{t('contact.firstName')}</Label><Input id="firstName" value={formData.firstName} onChange={e => handleInputChange('firstName', e.target.value)} required /></div>
                            <div className="space-y-2"><Label htmlFor="lastName">{t('contact.lastName')}</Label><Input id="lastName" value={formData.lastName} onChange={e => handleInputChange('lastName', e.target.value)} required /></div>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-2"><Label htmlFor="email">{t('contact.emailLabel')}</Label><Input id="email" type="email" dir="ltr" value={formData.email} onChange={e => handleInputChange('email', e.target.value)} required /></div>
                            <div className="space-y-2"><Label htmlFor="phone">{t('contact.phoneLabel')}</Label><Input id="phone" type="tel" dir="ltr" value={formData.phone} onChange={e => handleInputChange('phone', e.target.value)} /></div>
                          </div>
                          <div className="space-y-2"><Label htmlFor="subject">{t('contact.subject')}</Label><Input id="subject" value={formData.subject} onChange={e => handleInputChange('subject', e.target.value)} required /></div>
                          <div className="space-y-2"><Label htmlFor="message">{t('contact.message')}</Label><Textarea id="message" value={formData.message} onChange={e => handleInputChange('message', e.target.value)} className="min-h-[140px]" required /></div>
                          <Button type="submit" size="lg" className="w-full ai-button-primary" disabled={loading}>
                            {loading ? <><Loader2 className="h-4 w-4 me-2 animate-spin" />{t('contact.sending')}</> : <><Send className="h-4 w-4 me-2" />{t('contact.send')}</>}
                          </Button>
                        </form>
                      )}
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-14 border-t border-border">
        <div className="container mx-auto px-4 max-w-3xl">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold mb-2">{t('contact.faqTitle')}</h2>
            <p className="text-muted-foreground">{t('contact.faqDesc')}</p>
          </div>
          <Accordion type="single" collapsible className="rounded-xl border border-border bg-card px-5">
            {faqs.map((f, i) => (
              <AccordionItem key={i} value={`f${i}`} className={i === faqs.length - 1 ? 'border-b-0' : ''}>
                <AccordionTrigger className="text-start">{f.q}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      <SocialFeedsSection />
    </div>
  );
};

export default Contact;
