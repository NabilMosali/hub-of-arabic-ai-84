import React, { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, CheckCircle2, GraduationCap } from 'lucide-react';

interface CourseRegistrationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  courseTitle: string;
  courseTitleAr: string;
}

const CourseRegistrationDialog: React.FC<CourseRegistrationDialogProps> = ({
  open,
  onOpenChange,
  courseTitle,
  courseTitleAr,
}) => {
  const { isRTL } = useLanguage();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    notes: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase.from('course_registrations').insert({
        full_name: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        notes: formData.notes,
        course_title: isRTL ? courseTitleAr : courseTitle,
        status: 'pending',
      });

      if (error) throw error;

      setSuccess(true);
      toast({
        title: isRTL ? 'تم التسجيل بنجاح!' : 'Registration Successful!',
        description: isRTL 
          ? 'سنتواصل معك قريباً لتأكيد التسجيل' 
          : 'We will contact you soon to confirm your registration',
      });

      // Reset form after 2 seconds
      setTimeout(() => {
        setSuccess(false);
        setFormData({ fullName: '', email: '', phone: '', notes: '' });
        onOpenChange(false);
      }, 2000);
    } catch (error) {
      console.error('Registration error:', error);
      toast({
        title: isRTL ? 'حدث خطأ' : 'Error',
        description: isRTL 
          ? 'حدث خطأ أثناء التسجيل. حاول مرة أخرى' 
          : 'An error occurred. Please try again',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md">
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mb-4">
              <CheckCircle2 className="w-10 h-10 text-green-600" />
            </div>
            <h3 className="text-xl font-bold mb-2">
              {isRTL ? 'تم التسجيل بنجاح!' : 'Registration Successful!'}
            </h3>
            <p className="text-muted-foreground">
              {isRTL 
                ? 'سنتواصل معك قريباً لتأكيد التسجيل' 
                : 'We will contact you soon to confirm your registration'
              }
            </p>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <GraduationCap className="w-6 h-6 text-primary" />
            {isRTL ? 'التسجيل في الدورة' : 'Course Registration'}
          </DialogTitle>
          <DialogDescription className="text-base">
            {isRTL ? courseTitleAr : courseTitle}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="fullName">
              {isRTL ? 'الاسم الكامل' : 'Full Name'} *
            </Label>
            <Input
              id="fullName"
              required
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              placeholder={isRTL ? 'أدخل اسمك الكامل' : 'Enter your full name'}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">
              {isRTL ? 'البريد الإلكتروني' : 'Email'} *
            </Label>
            <Input
              id="email"
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder={isRTL ? 'أدخل بريدك الإلكتروني' : 'Enter your email'}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">
              {isRTL ? 'رقم الهاتف' : 'Phone Number'}
            </Label>
            <Input
              id="phone"
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              placeholder={isRTL ? 'أدخل رقم هاتفك' : 'Enter your phone number'}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">
              {isRTL ? 'ملاحظات إضافية' : 'Additional Notes'}
            </Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder={isRTL ? 'أي ملاحظات أو أسئلة...' : 'Any notes or questions...'}
              rows={3}
            />
          </div>

          <Button 
            type="submit" 
            className="w-full ai-button-primary" 
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                {isRTL ? 'جاري التسجيل...' : 'Registering...'}
              </>
            ) : (
              isRTL ? 'تأكيد التسجيل' : 'Confirm Registration'
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CourseRegistrationDialog;
