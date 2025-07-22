import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Mail, CheckCircle, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface NewsletterSignupProps {
  variant?: 'full' | 'inline';
  className?: string;
}

const NewsletterSignup = ({ variant = 'full', className = '' }: NewsletterSignupProps) => {
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email) {
      toast({
        title: "خطأ",
        description: "يرجى إدخال البريد الإلكتروني",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const { error } = await supabase
        .from('newsletter_subscriptions')
        .insert([
          {
            email: email.toLowerCase().trim(),
            name: name.trim() || null,
          }
        ]);

      if (error) {
        if (error.code === '23505') { // Unique constraint violation
          toast({
            title: "مشترك بالفعل",
            description: "هذا البريد الإلكتروني مشترك بالفعل في القائمة البريدية.",
            variant: "destructive",
          });
        } else {
          throw error;
        }
      } else {
        toast({
          title: "تم الاشتراك بنجاح!",
          description: "شكراً لاشتراكك في القائمة البريدية. ستصلك أحدث الأخبار والمقالات.",
        });
        setIsSubscribed(true);
        setEmail('');
        setName('');
      }
    } catch (error) {
      console.error('Error subscribing to newsletter:', error);
      toast({
        title: "خطأ في الاشتراك",
        description: "حدث خطأ أثناء الاشتراك. يرجى المحاولة مرة أخرى.",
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
            <h3 className="text-lg font-semibold">اشترك في القائمة البريدية</h3>
            <p className="text-sm text-muted-foreground">
              احصل على أحدث أخبار ومقالات الذكاء الاصطناعي
            </p>
          </div>
        </div>
        
        {isSubscribed ? (
          <div className="flex items-center gap-2 text-green-600">
            <CheckCircle className="h-5 w-5" />
            <span className="text-sm font-medium">تم الاشتراك بنجاح!</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Input
                type="text"
                placeholder="الاسم (اختياري)"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-background"
              />
              <Input
                type="email"
                placeholder="البريد الإلكتروني"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="bg-background"
              />
            </div>
            <Button 
              type="submit" 
              className="w-full ai-button-primary" 
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  جاري الاشتراك...
                </>
              ) : (
                <>
                  <Mail className="h-4 w-4 mr-2" />
                  اشترك الآن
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
              <CardTitle className="text-2xl">اشترك في القائمة البريدية</CardTitle>
              <CardDescription className="text-base">
                كن أول من يعلم بأحدث أخبار ومقالات الذكاء الاصطناعي باللغة العربية
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isSubscribed ? (
                <div className="text-center">
                  <div className="bg-green-100 dark:bg-green-900/20 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                    <CheckCircle className="h-8 w-8 text-green-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-green-600 mb-2">
                    تم الاشتراك بنجاح!
                  </h3>
                  <p className="text-muted-foreground">
                    شكراً لاشتراكك في القائمة البريدية. ستصلك أحدث الأخبار والمقالات على بريدك الإلكتروني.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-3">
                    <Input
                      type="text"
                      placeholder="الاسم (اختياري)"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                    <Input
                      type="email"
                      placeholder="البريد الإلكتروني"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                  
                  <Button 
                    type="submit" 
                    className="w-full ai-button-primary" 
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        جاري الاشتراك...
                      </>
                    ) : (
                      <>
                        <Mail className="h-4 w-4 mr-2" />
                        اشترك في القائمة البريدية
                      </>
                    )}
                  </Button>
                  
                  <p className="text-xs text-muted-foreground text-center">
                    بالاشتراك، أنت توافق على تلقي رسائل بريد إلكتروني منا. يمكنك إلغاء الاشتراك في أي وقت.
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