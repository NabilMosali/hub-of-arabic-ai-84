import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Clock, Users, BarChart3, BookOpen, Lightbulb, Target, ArrowRight, MessageCircle } from 'lucide-react';
import type { Course } from '@/hooks/useCourses';

const typeLabels: Record<string, { ar: string; en: string }> = {
  online: { ar: 'أونلاين', en: 'Online' },
  in_person: { ar: 'حضوري', en: 'In person' },
  workshop: { ar: 'ورشة عمل', en: 'Workshop' },
  corporate: { ar: 'تدريب مؤسسي', en: 'Corporate' },
};

const tipsByType: Record<string, { ar: string[]; en: string[] }> = {
  online: { ar: ['جهّز اتصال إنترنت مستقر وسماعات.', 'خصص وقتاً ثابتاً يومياً للمتابعة.'], en: ['Prepare stable internet and a headset.', 'Set a fixed daily study time.'] },
  in_person: { ar: ['احضر جهازك المحمول مشحوناً.', 'استفد من النقاش المباشر مع المدرب والزملاء.'], en: ['Bring a charged laptop.', 'Use live discussion with the trainer and peers.'] },
  workshop: { ar: ['جهّز مثالاً من عملك لتطبّق عليه.', 'ركّز على التطبيق العملي أكثر من التدوين.'], en: ['Bring a real example from your work.', 'Focus on hands-on practice over notes.'] },
  corporate: { ar: ['حدّد أهداف الفريق قبل بدء التدريب.', 'عيّن مسؤولاً لمتابعة التطبيق بعد التدريب.'], en: ['Define team goals before training.', 'Assign someone to follow up after.'] },
};

const CourseDetails = () => {
  const { id } = useParams();
  const { isRTL } = useLanguage();
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from('courses').select('*').eq('id', id!).eq('published', true).maybeSingle();
      setCourse(data as Course | null);
      setLoading(false);
    })();
  }, [id]);

  if (loading) return <div className="container mx-auto px-4 py-28 space-y-4"><Skeleton className="h-72 w-full" /><Skeleton className="h-40 w-full" /></div>;
  if (!course) return (
    <div className="container mx-auto px-4 py-32 text-center" dir={isRTL ? 'rtl' : 'ltr'}>
      <h1 className="text-2xl font-bold mb-4">{isRTL ? 'التدريب غير متوفر' : 'Course not found'}</h1>
      <Button asChild><Link to="/courses">{isRTL ? 'العودة إلى التدريبات' : 'Back to courses'}</Link></Button>
    </div>
  );

  const title = isRTL ? course.title_ar || course.title : course.title || course.title_ar;
  const desc = isRTL ? course.description_ar || course.description : course.description || course.description_ar;
  const type = course.course_type || 'online';
  const syllabus: string[] = Array.isArray(course.syllabus)
    ? course.syllabus.map((s: any) => (typeof s === 'string' ? s : isRTL ? s.title_ar || s.title : s.title || s.title_ar)).filter(Boolean)
    : [];
  const price = (isRTL ? course.price_ar || course.price : course.price) || (isRTL ? 'مجاني / حسب الطلب' : 'Free / on request');
  const tips = [
    ...(tipsByType[type] || tipsByType.online)[isRTL ? 'ar' : 'en'],
    ...(isRTL
      ? ['طبّق كل درس على مشروع حقيقي فور انتهائه.', 'دوّن الأوامر (البرومبتات) الناجحة في ملف خاص.', 'اسأل المدرب عن أدوات مجانية بديلة تناسب عملك.']
      : ['Apply each lesson to a real project right away.', 'Keep a file of prompts that worked.', 'Ask the trainer about free alternative tools.']),
  ];
  const outcomes = isRTL
    ? ['فهم عملي لأدوات الذكاء الاصطناعي في هذا المجال', 'تطبيقات جاهزة لعملك اليومي', 'شهادة حضور من AI HUB']
    : ['Practical grasp of AI tools in this field', 'Ready-to-use workflows for daily work', 'AI HUB attendance certificate'];

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="min-h-screen bg-background">
      <section className="relative overflow-hidden pt-28 pb-14">
        {course.image && <img src={course.image} alt={title} className="absolute inset-0 w-full h-full object-cover opacity-25" />}
        <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/80 to-background" />
        <div className="relative container mx-auto px-4 max-w-5xl">
          <Link to="/courses" className="text-sm text-muted-foreground hover:text-primary inline-flex items-center gap-1 mb-4">
            <ArrowRight className={`h-4 w-4 ${isRTL ? '' : 'rotate-180'}`} />{isRTL ? 'كل التدريبات' : 'All courses'}
          </Link>
          <div className="flex flex-wrap gap-2 mb-4">
            <Badge>{typeLabels[type]?.[isRTL ? 'ar' : 'en'] || type}</Badge>
            <Badge variant="secondary">{course.category}</Badge>
          </div>
          <h1 className="text-3xl md:text-5xl font-bold leading-tight mb-4">{title}</h1>
          <p className="text-lg text-muted-foreground leading-relaxed max-w-3xl">{desc}</p>
          <div className="flex flex-wrap gap-6 mt-6 text-sm text-muted-foreground">
            <span className="flex items-center gap-2"><Clock className="h-4 w-4 text-primary" />{course.duration}</span>
            <span className="flex items-center gap-2"><BarChart3 className="h-4 w-4 text-primary" />{course.level}</span>
            <span className="flex items-center gap-2"><Users className="h-4 w-4 text-primary" />{isRTL ? `حتى ${course.max_students} متدرب` : `Up to ${course.max_students} trainees`}</span>
          </div>
          <div className="flex flex-wrap items-center gap-4 mt-8">
            <span className="text-2xl font-bold text-primary">{price}</span>
            <Button asChild size="lg"><Link to="/contact"><MessageCircle className="h-4 w-4 me-2" />{isRTL ? 'احجز مقعدك أو استفسر' : 'Book or ask'}</Link></Button>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 max-w-5xl pb-20 grid md:grid-cols-2 gap-6">
        <Card className="p-6 md:col-span-2">
          <h2 className="text-xl font-bold flex items-center gap-2 mb-4"><BookOpen className="h-5 w-5 text-primary" />{isRTL ? 'شرح التدريب ومحاوره' : 'Course outline'}</h2>
          {syllabus.length ? (
            <ol className="space-y-3">
              {syllabus.map((s, i) => (
                <li key={i} className="flex gap-3"><span className="w-7 h-7 shrink-0 rounded-full bg-primary/15 text-primary flex items-center justify-center text-sm font-bold">{i + 1}</span><span className="text-muted-foreground">{s}</span></li>
              ))}
            </ol>
          ) : (
            <p className="text-muted-foreground leading-relaxed">{isRTL ? `يقدّم ${course.instructor} هذا التدريب بأسلوب عملي: شرح المفاهيم، ثم تطبيقات مباشرة على أدوات الذكاء الاصطناعي، ثم مشروع ختامي. تواصل معنا لاستلام المحاور التفصيلية.` : `${course.instructor} delivers this course hands-on: concepts, live practice with AI tools, then a final project. Contact us for the detailed outline.`}</p>
          )}
        </Card>
        <Card className="p-6">
          <h2 className="text-xl font-bold flex items-center gap-2 mb-4"><Target className="h-5 w-5 text-primary" />{isRTL ? 'ماذا ستتعلم' : 'What you will gain'}</h2>
          <ul className="space-y-2 list-disc ps-5 text-muted-foreground">{outcomes.map((o) => <li key={o}>{o}</li>)}</ul>
        </Card>
        <Card className="p-6">
          <h2 className="text-xl font-bold flex items-center gap-2 mb-4"><Lightbulb className="h-5 w-5 text-primary" />{isRTL ? 'نصائح للاستفادة القصوى' : 'Tips to get the most'}</h2>
          <ul className="space-y-2 list-disc ps-5 text-muted-foreground">{tips.map((t) => <li key={t}>{t}</li>)}</ul>
        </Card>
      </section>
    </div>
  );
};

export default CourseDetails;
