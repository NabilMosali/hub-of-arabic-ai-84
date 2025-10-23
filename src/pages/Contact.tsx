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

const Contact = () => {
  const { t } = useLanguage();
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
      title: 'البريد الإلكتروني',
      description: 'راسلنا في أي وقت وسنرد عليك خلال 24 ساعة',
      contact: 'info@aihubnm.com',
      action: 'إرسال رسالة'
    },
    {
      icon: <MessageSquare className="h-6 w-6" />,
      title: 'واتساب',
      description: 'تواصل معنا مباشرة عبر واتساب للحصول على رد سريع',
      contact: '+967-770 336 665',
      action: 'فتح واتساب'
    },
    {
      icon: <Phone className="h-6 w-6" />,
      title: 'الهاتف',
      description: 'اتصل بنا مباشرة خلال ساعات العمل الرسمية',
      contact: '+967-770 336 665',
      action: 'اتصال'
    }
  ];

  const officeInfo = [
    {
      icon: <MapPin className="h-5 w-5" />,
      title: 'العنوان',
      value: 'الرياض، المملكة العربية السعودية'
    },
    {
      icon: <Clock className="h-5 w-5" />,
      title: 'ساعات العمل',
      value: 'الأحد - الخميس: 9:00 ص - 6:00 م'
    },
    {
      icon: <Users className="h-5 w-5" />,
      title: 'فريق الدعم',
      value: 'متاح 24/7 عبر الإنترنت'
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
              تواصل معنا
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-8">
              نحن هنا للإجابة على جميع استفساراتك ومساعدتك في رحلتك مع الذكاء الاصطناعي
            </p>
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
                <CardTitle className="text-2xl">أرسل لنا رسالة</CardTitle>
                <CardDescription>
                  املأ النموذج أدناه وسنتواصل معك في أقرب وقت ممكن
                </CardDescription>
              </CardHeader>
              <CardContent>
                {submitted ? (
                  <div className="text-center py-8">
                    <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
                    <h3 className="text-2xl font-semibold text-green-600 mb-2">تم إرسال رسالتك بنجاح!</h3>
                    <p className="text-muted-foreground mb-6">
                      شكراً لك على تواصلك معنا. سنرد عليك في أقرب وقت ممكن.
                    </p>
                    <Button 
                      onClick={() => setSubmitted(false)}
                      className="ai-button-secondary"
                    >
                      إرسال رسالة أخرى
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="firstName">الاسم الأول</Label>
                        <Input 
                          id="firstName" 
                          value={formData.firstName}
                          onChange={(e) => handleInputChange('firstName', e.target.value)}
                          placeholder="أدخل اسمك الأول" 
                          required 
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="lastName">الاسم الأخير</Label>
                        <Input 
                          id="lastName" 
                          value={formData.lastName}
                          onChange={(e) => handleInputChange('lastName', e.target.value)}
                          placeholder="أدخل اسمك الأخير" 
                          required 
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="email">البريد الإلكتروني</Label>
                      <Input 
                        id="email" 
                        type="email" 
                        value={formData.email}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        placeholder="أدخل بريدك الإلكتروني" 
                        required 
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="phone">رقم الهاتف (اختياري)</Label>
                      <Input 
                        id="phone" 
                        type="tel" 
                        value={formData.phone}
                        onChange={(e) => handleInputChange('phone', e.target.value)}
                        placeholder="أدخل رقم هاتفك" 
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="subject">الموضوع</Label>
                      <Input 
                        id="subject" 
                        value={formData.subject}
                        onChange={(e) => handleInputChange('subject', e.target.value)}
                        placeholder="موضوع رسالتك" 
                        required 
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="message">الرسالة</Label>
                      <Textarea 
                        id="message" 
                        value={formData.message}
                        onChange={(e) => handleInputChange('message', e.target.value)}
                        placeholder="اكتب رسالتك هنا..."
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
                          جاري الإرسال...
                        </>
                      ) : (
                        <>
                          <Send className="h-4 w-4 mr-2" />
                          إرسال الرسالة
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
                  <CardTitle className="text-2xl">معلومات التواصل</CardTitle>
                  <CardDescription>
                    تفاصيل مكتبنا وساعات العمل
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
                  <CardTitle>أسئلة شائعة</CardTitle>
                  <CardDescription>
                    إجابات للأسئلة الأكثر شيوعاً
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-medium mb-2">كم يستغرق الرد على الاستفسارات؟</h4>
                      <p className="text-sm text-muted-foreground">
                        نهدف للرد خلال 24 ساعة كحد أقصى، وفي معظم الأحيان نرد خلال ساعات قليلة.
                      </p>
                    </div>
                    <div>
                      <h4 className="font-medium mb-2">هل يمكنني طلب استشارة مخصصة؟</h4>
                      <p className="text-sm text-muted-foreground">
                        بالطبع! نقدم استشارات مخصصة للشركات والأفراد في مجال الذكاء الاصطناعي.
                      </p>
                    </div>
                    <div>
                      <h4 className="font-medium mb-2">كيف يمكنني المساهمة في المحتوى؟</h4>
                      <p className="text-sm text-muted-foreground">
                        يمكنك زيارة صفحة "انضم إلينا" لمعرفة كيفية المساهمة في المحتوى والمراجعات.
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
            <h2 className="text-3xl font-bold mb-4">موقعنا</h2>
            <p className="text-muted-foreground">
              نحن متواجدون في قلب الرياض لخدمتك
            </p>
          </div>
          <Card className="ai-card">
            <CardContent className="p-0">
              <div className="bg-gradient-to-br from-primary/20 to-primary/5 h-64 flex items-center justify-center rounded-lg">
                <div className="text-center">
                  <MapPin className="h-12 w-12 text-primary mx-auto mb-4" />
                  <h3 className="text-xl font-semibold mb-2">AI HUB المملكة العربية السعودية</h3>
                  <p className="text-muted-foreground">الرياض، المملكة العربية السعودية</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
};

export default Contact;