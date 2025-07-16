import React from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Users, Pen, Video, Code, Brain, Star, CheckCircle, ArrowRight } from 'lucide-react';

const Join = () => {
  const { t } = useLanguage();

  const roles = [
    {
      id: 'writer',
      title: 'كاتب محتوى',
      description: 'اكتب مقالات ومراجعات حول أدوات ونماذج الذكاء الاصطناعي',
      icon: <Pen className="h-6 w-6" />,
      requirements: ['خبرة في الكتابة التقنية', 'معرفة بالذكاء الاصطناعي', 'إجادة اللغة العربية'],
      benefits: ['مرونة في العمل', 'تطوير المهارات', 'شبكة مهنية واسعة']
    },
    {
      id: 'reviewer',
      title: 'مراجع تقني',
      description: 'راجع وقيم أدوات ونماذج الذكاء الاصطناعي الجديدة',
      icon: <Brain className="h-6 w-6" />,
      requirements: ['خبرة تقنية عملية', 'تجربة مع أدوات الذكاء الاصطناعي', 'قدرة على التحليل'],
      benefits: ['الوصول المبكر للأدوات', 'تعلم التقنيات الجديدة', 'بناء السمعة المهنية']
    },
    {
      id: 'video',
      title: 'منشئ فيديوهات',
      description: 'أنشئ محتوى فيديو تعليمي باللغة العربية حول الذكاء الاصطناعي',
      icon: <Video className="h-6 w-6" />,
      requirements: ['مهارات إنتاج الفيديو', 'قدرة على الشرح', 'معدات تسجيل جيدة'],
      benefits: ['منصة للإبداع', 'جمهور واسع', 'دعم فني ومالي']
    },
    {
      id: 'developer',
      title: 'مطور',
      description: 'طور أدوات وتطبيقات تدعم مجتمع الذكاء الاصطناعي العربي',
      icon: <Code className="h-6 w-6" />,
      requirements: ['خبرة في البرمجة', 'معرفة بتقنيات الذكاء الاصطناعي', 'العمل الجماعي'],
      benefits: ['مشاريع مثيرة', 'تعلم تقنيات جديدة', 'مساهمة في المجتمع']
    }
  ];

  const benefits = [
    'الانضمام إلى مجتمع من الخبراء في الذكاء الاصطناعي',
    'الوصول الحصري إلى أحدث الأدوات والتقنيات',
    'فرص التطوير المهني والتعلم المستمر',
    'شبكة علاقات مهنية واسعة في المجال',
    'مرونة في العمل وإدارة الوقت',
    'دعم ومساندة من الفريق التقني',
    'فرص للمشاركة في المؤتمرات والفعاليات',
    'تعويض مالي مناسب للمساهمات المميزة'
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle form submission
    console.log('Application submitted');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="py-24 bg-gradient-to-br from-purple-500/20 to-pink-500/20">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-4xl md:text-6xl font-bold gradient-text mb-6">
              انضم إلى فريق AI HUB
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-8">
              كن جزءاً من مجتمع رائد في نشر المعرفة حول الذكاء الاصطناعي باللغة العربية
            </p>
          </div>
        </div>
      </section>

      {/* Roles Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">الأدوار المتاحة</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              اختر الدور الذي يناسب مهاراتك وخبراتك وساهم في بناء أكبر منصة عربية للذكاء الاصطناعي
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
            {roles.map((role) => (
              <Card key={role.id} className="ai-card group cursor-pointer hover:scale-[1.02] transition-transform">
                <CardHeader>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="bg-primary/10 rounded-full p-3 group-hover:bg-primary/20 transition-colors">
                      {role.icon}
                    </div>
                    <div>
                      <CardTitle className="group-hover:text-primary transition-colors">
                        {role.title}
                      </CardTitle>
                    </div>
                  </div>
                  <CardDescription className="text-base">
                    {role.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {/* Requirements */}
                    <div>
                      <h4 className="font-medium mb-2">المتطلبات:</h4>
                      <div className="space-y-1">
                        {role.requirements.map((req, index) => (
                          <div key={index} className="flex items-center gap-2 text-sm text-muted-foreground">
                            <CheckCircle className="h-4 w-4 text-green-500" />
                            <span>{req}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Benefits */}
                    <div>
                      <h4 className="font-medium mb-2">المميزات:</h4>
                      <div className="space-y-1">
                        {role.benefits.map((benefit, index) => (
                          <div key={index} className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Star className="h-4 w-4 text-yellow-500" />
                            <span>{benefit}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">لماذا تنضم إلينا؟</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              نقدم بيئة عمل محفزة ومرنة تتيح لك التطور والنمو في مجال الذكاء الاصطناعي
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {benefits.map((benefit, index) => (
              <Card key={index} className="ai-card text-center">
                <CardContent className="pt-6">
                  <div className="bg-primary/10 rounded-full p-3 w-12 h-12 mx-auto mb-4 flex items-center justify-center">
                    <CheckCircle className="h-6 w-6 text-primary" />
                  </div>
                  <p className="text-sm text-muted-foreground">{benefit}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Application Form */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto">
            <Card className="ai-card">
              <CardHeader className="text-center">
                <CardTitle className="text-2xl">نموذج التقديم</CardTitle>
                <CardDescription>
                  املأ النموذج أدناه وسنتواصل معك خلال 48 ساعة
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Personal Information */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="firstName">الاسم الأول *</Label>
                      <Input id="firstName" placeholder="أدخل اسمك الأول" required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lastName">الاسم الأخير *</Label>
                      <Input id="lastName" placeholder="أدخل اسمك الأخير" required />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="email">البريد الإلكتروني *</Label>
                    <Input id="email" type="email" placeholder="أدخل بريدك الإلكتروني" required />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="phone">رقم الهاتف *</Label>
                    <Input id="phone" type="tel" placeholder="أدخل رقم هاتفك" required />
                  </div>

                  {/* Role Selection */}
                  <div className="space-y-2">
                    <Label htmlFor="role">الدور المرغوب *</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="اختر الدور الذي تريد التقدم له" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="writer">كاتب محتوى</SelectItem>
                        <SelectItem value="reviewer">مراجع تقني</SelectItem>
                        <SelectItem value="video">منشئ فيديوهات</SelectItem>
                        <SelectItem value="developer">مطور</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Experience */}
                  <div className="space-y-2">
                    <Label htmlFor="experience">سنوات الخبرة *</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="اختر مستوى خبرتك" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="entry">أقل من سنة</SelectItem>
                        <SelectItem value="junior">1-3 سنوات</SelectItem>
                        <SelectItem value="mid">3-5 سنوات</SelectItem>
                        <SelectItem value="senior">أكثر من 5 سنوات</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Skills */}
                  <div className="space-y-2">
                    <Label htmlFor="skills">المهارات الرئيسية *</Label>
                    <Textarea 
                      id="skills" 
                      placeholder="اذكر مهاراتك الرئيسية المتعلقة بالدور المطلوب..."
                      className="min-h-[100px]"
                      required 
                    />
                  </div>

                  {/* Portfolio */}
                  <div className="space-y-2">
                    <Label htmlFor="portfolio">رابط أعمالك السابقة</Label>
                    <Input id="portfolio" placeholder="رابط موقعك الشخصي أو أعمالك السابقة" />
                  </div>

                  {/* Motivation */}
                  <div className="space-y-2">
                    <Label htmlFor="motivation">لماذا تريد الانضمام إلينا؟ *</Label>
                    <Textarea 
                      id="motivation" 
                      placeholder="أخبرنا عن دوافعك للانضمام إلى فريق AI HUB..."
                      className="min-h-[120px]"
                      required 
                    />
                  </div>

                  {/* Availability */}
                  <div className="space-y-2">
                    <Label htmlFor="availability">الوقت المتاح للعمل أسبوعياً *</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="كم ساعة تستطيع العمل أسبوعياً؟" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="part-time">5-10 ساعات</SelectItem>
                        <SelectItem value="half-time">10-20 ساعة</SelectItem>
                        <SelectItem value="full-time">أكثر من 20 ساعة</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Agreement */}
                  <div className="flex items-center space-x-2 rtl:space-x-reverse">
                    <Checkbox id="terms" required />
                    <Label htmlFor="terms" className="text-sm">
                      أوافق على شروط وأحكام الانضمام إلى فريق AI HUB *
                    </Label>
                  </div>

                  {/* Submit Button */}
                  <Button type="submit" className="w-full ai-button-primary">
                    <ArrowRight className="h-4 w-4 mr-2" />
                    إرسال الطلب
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Next Steps */}
      <section className="py-16 bg-gradient-to-br from-primary/10 to-primary/5">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-6">الخطوات التالية</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="bg-primary/20 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-primary">1</span>
              </div>
              <h3 className="font-semibold mb-2">مراجعة الطلب</h3>
              <p className="text-sm text-muted-foreground">
                سنراجع طلبك خلال 48 ساعة ونتأكد من ملاءمتك للدور
              </p>
            </div>
            <div className="text-center">
              <div className="bg-primary/20 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-primary">2</span>
              </div>
              <h3 className="font-semibold mb-2">مقابلة شخصية</h3>
              <p className="text-sm text-muted-foreground">
                مقابلة قصيرة لمناقشة خبراتك والإجابة على استفساراتك
              </p>
            </div>
            <div className="text-center">
              <div className="bg-primary/20 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-primary">3</span>
              </div>
              <h3 className="font-semibold mb-2">البدء في العمل</h3>
              <p className="text-sm text-muted-foreground">
                الانضمام إلى الفريق والبدء في المساهمة في المحتوى
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Join;