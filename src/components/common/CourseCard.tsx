import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Clock, Users, BookOpen, Trophy, Loader2, CheckCircle } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import { z } from 'zod';

const regSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().max(20).regex(/^[+0-9\s-]*$/).optional().or(z.literal('')),
});

interface Course {
  id: string;
  title: string;
  description: string;
  duration: string;
  level: string;
  students: number;
  rating: number;
  category: string;
  instructor: string;
  image: string;
  skills: string[];
  price?: string | null;
  typeLabel?: string;
}

interface CourseCardProps {
  course: Course;
}

const CourseCard: React.FC<CourseCardProps> = ({ course }) => {
  const { isRTL } = useLanguage();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: ''
  });

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    const v = regSchema.safeParse(formData);
    if (!v.success) {
      const f = v.error.issues[0]?.path[0];
      toast.error(isRTL
        ? (f === 'email' ? 'البريد الإلكتروني غير صحيح' : f === 'phone' ? 'رقم الهاتف غير صحيح (أرقام فقط)' : 'الرجاء إدخال الاسم الكامل (حرفان على الأقل)')
        : (f === 'email' ? 'Invalid email address' : f === 'phone' ? 'Invalid phone number' : 'Please enter your full name'));
      return;
    }
    setLoading(true);

    try {
      // Using type assertion since table was just created
      const { error } = await (supabase as any)
        .from('course_registrations')
        .insert({
          full_name: formData.fullName,
          email: formData.email,
          phone: formData.phone || null,
          course_id: course.id,
          course_title: course.title,
          status: 'pending'
        });

      if (error) throw error;

      setSubmitted(true);
      toast.success('تم التسجيل بنجاح! سنتواصل معك قريباً');
    } catch (error) {
      console.error('Error registering:', error);
      toast.error('حدث خطأ أثناء التسجيل. يرجى المحاولة مرة أخرى.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="group hover:shadow-lg transition-all duration-300 overflow-hidden">
      <div className="relative overflow-hidden">
        <img 
          src={course.image}
          alt={course.title}
          className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-4 right-4">
          <Badge className="bg-primary/90 text-white">
            {course.category}
          </Badge>
        </div>
        {course.typeLabel && (
          <div className="absolute top-4 left-4">
            <Badge variant="secondary">{course.typeLabel}</Badge>
          </div>
        )}
        <div className="absolute bottom-3 left-3 right-3 flex justify-end">
          <span className="rounded-full bg-background/90 px-3 py-1 text-sm font-bold text-primary shadow">
            {course.price || (isRTL ? 'مجاني / حسب الطلب' : 'Free / on request')}
          </span>
        </div>
      </div>
      
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between mb-2">
          <Badge variant="outline" className="text-xs">
            {course.level}
          </Badge>
          <div className="flex items-center text-orange-500">
            <Trophy className="h-4 w-4 mr-1" />
            <span className="text-sm font-medium">{course.rating}</span>
          </div>
        </div>
        
        <CardTitle className="text-lg line-clamp-2 group-hover:text-primary transition-colors">
          {course.title}
        </CardTitle>
        
        <CardDescription className="line-clamp-3 text-sm">
          {course.description}
        </CardDescription>
      </CardHeader>

      <CardContent className="pt-0">
        <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
          <div className="flex items-center">
            <Clock className="h-4 w-4 mr-1" />
            <span>{course.duration}</span>
          </div>
          <div className="flex items-center">
            <Users className="h-4 w-4 mr-1" />
            <span>{course.students} طالب</span>
          </div>
        </div>

        <div className="mb-4">
          <p className="text-sm text-muted-foreground mb-2">{isRTL ? 'المدرب' : 'Instructor'}: {course.instructor}</p>
          <div className="flex flex-wrap gap-1">
            {course.skills.slice(0, 3).map((skill, index) => (
              <Badge key={index} variant="secondary" className="text-xs">
                {skill}
              </Badge>
            ))}
          </div>
        </div>

        <Button asChild variant="outline" className="w-full mb-2">
          <Link to={`/courses/${course.id}`}>{isRTL ? 'تفاصيل التدريب' : 'Course details'}</Link>
        </Button>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="ai-button-primary w-full">
              {isRTL ? 'التسجيل الآن' : 'Enroll Now'}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-primary" />
                {isRTL ? 'التسجيل في الدورة' : 'Enroll in Course'}
              </DialogTitle>
            </DialogHeader>
            
            {submitted ? (
              <div className="text-center py-8">
                <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-green-600 mb-2">
                  {isRTL ? 'تم التسجيل بنجاح!' : 'Registration Successful!'}
                </h3>
                <p className="text-muted-foreground mb-4">
                  {isRTL 
                    ? 'شكراً لتسجيلك. سنتواصل معك قريباً لتأكيد التسجيل.'
                    : 'Thank you for registering. We will contact you soon to confirm.'
                  }
                </p>
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setSubmitted(false);
                    setIsDialogOpen(false);
                    setFormData({ fullName: '', email: '', phone: '' });
                  }}
                >
                  {isRTL ? 'إغلاق' : 'Close'}
                </Button>
              </div>
            ) : (
              <form onSubmit={handleRegister} className="space-y-4">
                <div className="p-3 bg-primary/10 rounded-lg mb-4">
                  <p className="text-sm font-medium">{course.title}</p>
                  <p className="text-xs text-muted-foreground">{course.duration} • {course.level}</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="fullName">{isRTL ? 'الاسم الكامل' : 'Full Name'} *</Label>
                  <Input
                    id="fullName"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    placeholder={isRTL ? 'أدخل اسمك الكامل' : 'Enter your full name'}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">{isRTL ? 'البريد الإلكتروني' : 'Email'} *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder={isRTL ? 'أدخل بريدك الإلكتروني' : 'Enter your email'}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">{isRTL ? 'رقم الهاتف' : 'Phone Number'}</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder={isRTL ? 'أدخل رقم هاتفك' : 'Enter your phone number'}
                  />
                </div>

                <Button type="submit" className="w-full ai-button-primary" disabled={loading}>
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      {isRTL ? 'جاري التسجيل...' : 'Registering...'}
                    </>
                  ) : (
                    isRTL ? 'تأكيد التسجيل' : 'Confirm Registration'
                  )}
                </Button>
              </form>
            )}
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
};

export default CourseCard;
