import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Mail, CheckCircle, Loader2, Send } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useLanguage } from '@/contexts/LanguageContext';

interface NewsletterSignupProps {
  variant?: 'full' | 'inline';
  className?: string;
}

const NewsletterSignup = ({ variant = 'full', className = '' }: NewsletterSignupProps) => {
  const { toast } = useToast();
  const { language, isRTL } = useLanguage();
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email) {
      toast({
        title: isRTL ? "خطأ" : "Error",
        description: isRTL ? "يرجى إدخال البريد الإلكتروني" : "Please enter your email",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Use the new double opt-in edge function
      const response = await fetch(
        'https://ytipvfrlsmazamdyfidk.supabase.co/functions/v1/newsletter-subscribe',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: email.toLowerCase().trim(),
            name: name.trim() || undefined,
            language: language
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Subscription failed');
      }

      if (data.alreadySubscribed) {
        toast({
          title: isRTL ? "مشترك بالفعل" : "Already Subscribed",
          description: data.message,
        });
      } else {
        toast({
          title: isRTL ? "تحقق من بريدك الإلكتروني" : "Check Your Email",
          description: data.message,
        });
        setIsSubscribed(true);
        setEmail('');
        setName('');
      }
    } catch (error: any) {
      console.error('Error subscribing to newsletter:', error);
      toast({
        title: isRTL ? "خطأ في الاشتراك" : "Subscription Error",
        description: isRTL ? "حدث خطأ أثناء الاشتراك. يرجى المحاولة مرة أخرى." : "An error occurred. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (variant === 'inline') {
    return (
      <div className={`bg-gradient-to-r from-primary/10 to-primary/5 rounded-lg p-6 ${className}`}>
        <div className="flex items-center gap-4 mb-4">
          <div className="bg-primary/20 rounded-full p-3">
            <Mail className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h3 className="text-lg font-semibold">
              {isRTL ? 'اشترك في القائمة البريدية' : 'Subscribe to Newsletter'}
            </h3>
            <p className="text-sm text-muted-foreground">
              {isRTL ? 'احصل على أحدث أخبار ومقالات الذكاء الاصطناعي' : 'Get the latest AI news and articles'}
            </p>
          </div>
        </div>
        
        {isSubscribed ? (
          <div className="flex items-center gap-2 text-green-600 bg-green-100 dark:bg-green-900/20 p-4 rounded-lg">
            <Send className="h-5 w-5" />
            <span className="text-sm font-medium">
              {isRTL ? 'تم إرسال رابط التأكيد! تحقق من بريدك الإلكتروني.' : 'Confirmation link sent! Check your email.'}
            </span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <Input
              type="text"
              placeholder={isRTL ? 'الاسم (اختياري)' : 'Name (optional)'}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="bg-background"
            />
            <Input
              type="email"
              placeholder={isRTL ? 'البريد الإلكتروني' : 'Email address'}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="bg-background"
            />
            <Button 
              type="submit" 
              className="w-full ai-button-primary" 
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {isRTL ? 'جاري الإرسال...' : 'Sending...'}
                </>
              ) : (
                <>
                  <Mail className="h-4 w-4 mr-2" />
                  {isRTL ? 'اشترك الآن' : 'Subscribe Now'}
                </>
              )}
            </Button>
          </form>
        )}
      </div>
    );
  }

  return (
    <section className={`py-16 bg-gradient-to-br from-primary/5 to-primary/10 ${className}`}>
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mx-auto">
          <Card className="ai-card">
            <CardHeader className="text-center">
              <div className="bg-primary/20 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <Mail className="h-8 w-8 text-primary" />
              </div>
              <CardTitle className="text-2xl">
                {isRTL ? 'اشترك في القائمة البريدية' : 'Subscribe to Newsletter'}
              </CardTitle>
              <CardDescription className="text-base">
                {isRTL 
                  ? 'كن أول من يعلم بأحدث أخبار ومقالات الذكاء الاصطناعي باللغة العربية'
                  : 'Be the first to know about the latest AI news and articles'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isSubscribed ? (
                <div className="text-center">
                  <div className="bg-blue-100 dark:bg-blue-900/20 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                    <Send className="h-8 w-8 text-blue-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-blue-600 mb-2">
                    {isRTL ? 'تحقق من بريدك الإلكتروني!' : 'Check Your Email!'}
                  </h3>
                  <p className="text-muted-foreground">
                    {isRTL 
                      ? 'تم إرسال رابط التأكيد إلى بريدك الإلكتروني. يرجى الضغط على الرابط لتأكيد اشتراكك.'
                      : 'A confirmation link has been sent to your email. Please click the link to confirm your subscription.'}
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <Input
                    type="text"
                    placeholder={isRTL ? 'الاسم (اختياري)' : 'Name (optional)'}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                  <Input
                    type="email"
                    placeholder={isRTL ? 'البريد الإلكتروني' : 'Email address'}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                  
                  <Button 
                    type="submit" 
                    className="w-full ai-button-primary" 
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        {isRTL ? 'جاري الإرسال...' : 'Sending...'}
                      </>
                    ) : (
                      <>
                        <Mail className="h-4 w-4 mr-2" />
                        {isRTL ? 'اشترك في القائمة البريدية' : 'Subscribe to Newsletter'}
                      </>
                    )}
                  </Button>
                  
                  <p className="text-xs text-muted-foreground text-center">
                    {isRTL 
                      ? 'ستصلك رسالة تأكيد على بريدك الإلكتروني. يجب تأكيد الاشتراك لاستلام النشرات البريدية.'
                      : "You'll receive a confirmation email. You must confirm to receive newsletters."}
                  </p>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default NewsletterSignup;