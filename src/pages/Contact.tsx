import React, { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Mail, Phone, MapPin, MessageSquare, Send, Clock, Users, Loader2, CheckCircle } from 'lucide-react';
import { useContactMessages } from '@/hooks/useContactMessages';
import { useToast } from '@/components/ui/use-toast';
import SocialFeedsSection from '@/components/home/SocialFeedsSection';
import WhatsAppContactForm from '@/components/common/WhatsAppContactForm';

const Contact = () => {
  const { t, isRTL } = useLanguage();
  const { submitContactMessage, loading, error } = useContactMessages();
  const { toast } = useToast();
  const [submitted, setSubmitted] = useState(false);
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });

  const contactMethods = [
    {
      icon: <Mail className="h-6 w-6" />,
      title: t('contact.email'),
      description: t('contact.emailDesc'),
      contact: 'info@aihubnm.com',
      action: t('contact.emailAction')
    },
    {
      icon: <MessageSquare className="h-6 w-6" />,
      title: t('contact.whatsapp'),
      description: t('contact.whatsappDesc'),
      contact: '+967-770336665',
      action: t('contact.whatsappAction')
    },
    {
      icon: <Phone className="h-6 w-6" />,
      title: t('contact.phone'),
      description: t('contact.phoneDesc'),
      contact: '+967-770336665',
      action: t('contact.phoneAction')
    }
  ];

  const officeInfo = [
    {
      icon: <MapPin className="h-5 w-5" />,
      title: t('contact.address'),
      value: t('contact.addressValue')
    },
    {
      icon: <Clock className="h-5 w-5" />,
      title: t('contact.workingHours'),
      value: t('contact.workingHoursValue')
    },
    {
      icon: <Users className="h-5 w-5" />,
      title: t('contact.supportTeam'),
      value: t('contact.supportTeamValue')
    }
  ];

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const messageData = {
      first_name: formData.firstName,
      last_name: formData.lastName,
      email: formData.email,
      phone: formData.phone || undefined,
      subject: formData.subject,
      message: formData.message
    };

    const success = await submitContactMessage(messageData);
    
    if (success) {
      setSubmitted(true);
      setFormData({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        subject: '',
        message: ''
      });
      toast({
        title: "تم إرسال الرسالة بنجاح",
        description: "شكراً لك! سنتواصل معك في أقرب وقت ممكن.",
        duration: 5000,
      });
    } else {
      toast({
        title: "خطأ في الإرسال",
        description: error || "حدث خطأ أثناء إرسال الرسالة. يرجى المحاولة مرة أخرى.",
        variant: "destructive",
        duration: 5000,
      });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="py-24 bg-gradient-to-br from-green-500/20 to-blue-500/20">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-4xl md:text-6xl font-bold gradient-text mb-6">
              {t('contact.title')}
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-8">
              {t('contact.subtitle')}
            </p>
          </div>
        </div>
      </section>

      {/* WhatsApp request form — fills the chat with the visitor's details */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
            <div className="space-y-6 lg:sticky lg:top-24">
              <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary">
                <MessageSquare className="h-4 w-4" />
                {t('contact.whatsapp')}
              </div>
              <h2 className="text-3xl md:text-4xl font-bold gradient-text">
                {isRTL
                  ? 'أرسل استفسارك مباشرة إلى واتساب'
                  : 'Send your question straight to WhatsApp'}
              </h2>
              <p className="text-muted-foreground text-lg">
                {isRTL
                  ? 'املأ البيانات وتصل رسالتك مباشرة إلى واتساب AI HUB مع اسمك ورقمك والصفحة التي تتصفحها — بدون فتح أي صفحة جديدة.'
                  : 'Fill in your details and your message lands directly in the AI HUB WhatsApp — name, number and the page you are on, no new tab.'}
              </p>
              <div className="flex flex-wrap gap-3">
                <Button
                  variant="outline"
                  onClick={() => window.open('https://wa.me/967770336665', '_blank', 'noopener,noreferrer')}
                >
                  <MessageSquare className="h-4 w-4 me-2" />
                  {isRTL ? 'محادثة مباشرة' : 'Direct chat'}
                </Button>
                <Button variant="outline" onClick={() => { window.location.href = 'mailto:info@aihubnm.com'; }}>
                  <Mail className="h-4 w-4 me-2" />
                  info@aihubnm.com
                </Button>
              </div>
            </div>
            <WhatsAppContactForm variant="page" />
          </div>
        </div>
      </section>

      {/* Contact Methods */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            {contactMethods.map((method, index) => (
              <Card 
                key={index} 
                className="ai-card text-center group cursor-pointer hover:scale-105 transition-transform"
                onClick={() => {
                  if (method.title === 'واتساب') {
                    window.open('https://wa.me/967770336665', '_blank');
                  } else if (method.title === 'البريد الإلكتروني') {
                    window.location.href = 'mailto:info@aihubnm.com';
                  } else if (method.title === 'الهاتف') {
                    window.location.href = 'tel:+967770336665';
                  }
                }}
              >
                <CardHeader>
                  <div className="flex justify-center mb-4">
                    <div className="bg-primary/10 rounded-full p-4 group-hover:bg-primary/20 transition-colors">
                      {method.icon}
                    </div>
                  </div>
                  <CardTitle className="group-hover:text-primary transition-colors">
                    {method.title}
                  </CardTitle>
                  <CardDescription>
                    {method.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="font-medium text-primary mb-4">{method.contact}</p>
                  <Button className="w-full ai-button-primary">
                    {method.action}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Form & Info */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Contact Form */}
            <Card className="ai-card">
              <CardHeader>
                <CardTitle className="text-2xl">{t('contact.formTitle')}</CardTitle>
                <CardDescription>
                  {t('contact.formDesc')}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {submitted ? (
                  <div className="text-center py-8">
                    <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
                    <h3 className="text-2xl font-semibold text-green-600 mb-2">{t('contact.successTitle')}</h3>
                    <p className="text-muted-foreground mb-6">
                      {t('contact.successDesc')}
                    </p>
                    <Button 
                      onClick={() => setSubmitted(false)}
                      className="ai-button-secondary"
                    >
                      {t('contact.sendAnother')}
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="firstName">{t('contact.firstName')}</Label>
                        <Input 
                          id="firstName" 
                          value={formData.firstName}
                          onChange={(e) => handleInputChange('firstName', e.target.value)}
                          placeholder={t('contact.firstName')}
                          required 
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="lastName">{t('contact.lastName')}</Label>
                        <Input 
                          id="lastName" 
                          value={formData.lastName}
                          onChange={(e) => handleInputChange('lastName', e.target.value)}
                          placeholder={t('contact.lastName')}
                          required 
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="email">{t('contact.emailLabel')}</Label>
                      <Input 
                        id="email" 
                        type="email" 
                        value={formData.email}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        placeholder={t('contact.emailLabel')}
                        required 
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="phone">{t('contact.phoneLabel')}</Label>
                      <Input 
                        id="phone" 
                        type="tel" 
                        value={formData.phone}
                        onChange={(e) => handleInputChange('phone', e.target.value)}
                        placeholder={t('contact.phoneLabel')}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="subject">{t('contact.subject')}</Label>
                      <Input 
                        id="subject" 
                        value={formData.subject}
                        onChange={(e) => handleInputChange('subject', e.target.value)}
                        placeholder={t('contact.subject')}
                        required 
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="message">{t('contact.message')}</Label>
                      <Textarea 
                        id="message" 
                        value={formData.message}
                        onChange={(e) => handleInputChange('message', e.target.value)}
                        placeholder={t('contact.message')}
                        className="min-h-[120px]"
                        required 
                      />
                    </div>
                    
                    <Button 
                      type="submit" 
                      className="w-full ai-button-primary" 
                      disabled={loading}
                    >
                      {loading ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          {t('contact.sending')}
                        </>
                      ) : (
                        <>
                          <Send className="h-4 w-4 mr-2" />
                          {t('contact.send')}
                        </>
                      )}
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>

            {/* Office Information */}
            <div className="space-y-8">
              <Card className="ai-card">
                <CardHeader>
                  <CardTitle className="text-2xl">{t('contact.infoTitle')}</CardTitle>
                  <CardDescription>
                    {t('contact.infoDesc')}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {officeInfo.map((info, index) => (
                      <div key={index} className="flex items-start gap-4">
                        <div className="bg-primary/10 rounded-lg p-2">
                          {info.icon}
                        </div>
                        <div>
                          <h4 className="font-medium mb-1">{info.title}</h4>
                          <p className="text-muted-foreground">{info.value}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* FAQ Card */}
              <Card className="ai-card">
                <CardHeader>
                  <CardTitle>{t('contact.faqTitle')}</CardTitle>
                  <CardDescription>
                    {t('contact.faqDesc')}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-medium mb-2">{t('contact.faq1Q')}</h4>
                      <p className="text-sm text-muted-foreground">
                        {t('contact.faq1A')}
                      </p>
                    </div>
                    <div>
                      <h4 className="font-medium mb-2">{t('contact.faq2Q')}</h4>
                      <p className="text-sm text-muted-foreground">
                        {t('contact.faq2A')}
                      </p>
                    </div>
                    <div>
                      <h4 className="font-medium mb-2">{t('contact.faq3Q')}</h4>
                      <p className="text-sm text-muted-foreground">
                        {t('contact.faq3A')}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Map Section */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">{t('contact.locationTitle')}</h2>
            <p className="text-muted-foreground">
              {t('contact.locationDesc')}
            </p>
          </div>
          <Card className="ai-card">
            <CardContent className="p-0">
              <div className="bg-gradient-to-br from-primary/20 to-primary/5 h-64 flex items-center justify-center rounded-lg">
                <div className="text-center">
                  <MapPin className="h-12 w-12 text-primary mx-auto mb-4" />
                  <h3 className="text-xl font-semibold mb-2">{t('contact.locationName')}</h3>
                  <p className="text-muted-foreground">{t('contact.addressValue')}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Social Media Feeds Section */}
      <SocialFeedsSection />
    </div>
  );
};

export default Contact;