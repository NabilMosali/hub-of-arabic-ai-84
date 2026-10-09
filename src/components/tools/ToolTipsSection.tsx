import { Card } from '@/components/ui/card';
import { Lightbulb, BookOpen } from 'lucide-react';

interface Props {
  name: string;
  category: string;
  pricing?: string;
  arabicSupport?: boolean;
  isRTL: boolean;
}

const categoryTips: Record<string, { ar: string[]; en: string[] }> = {
  كتابة: { ar: ['حدّد الجمهور والنبرة في أول سطر من طلبك.', 'اطلب عدة مسودات ثم اختر الأفضل ونقّحه.'], en: ['State audience and tone in the first line.', 'Ask for several drafts, then refine the best.'] },
  تصميم: { ar: ['صف الأسلوب والألوان والإضاءة بدقة.', 'احفظ الأوامر الناجحة لتكرار نفس الهوية.'], en: ['Describe style, colors and lighting precisely.', 'Save winning prompts to keep a consistent look.'] },
  صور: { ar: ['استخدم مراجع بصرية عند توفرها.', 'جرّب نسب أبعاد مختلفة حسب المنصة.'], en: ['Use visual references when available.', 'Try aspect ratios suited to each platform.'] },
  الفيديو: { ar: ['ابدأ بنص (سكربت) واضح ومقسّم لمشاهد.', 'اجعل المقاطع قصيرة ثم اجمعها.'], en: ['Start with a clear scene-by-scene script.', 'Generate short clips, then assemble them.'] },
  برمجة: { ar: ['أرفق رسالة الخطأ والسياق كاملاً.', 'راجع واختبر أي كود قبل اعتماده.'], en: ['Include the full error and context.', 'Review and test generated code before use.'] },
  تسويق: { ar: ['زوّد الأداة بمعلومات عن جمهورك ومنتجك.', 'اختبر أكثر من نسخة إعلانية (A/B).'], en: ['Feed it details on your audience and product.', 'A/B test multiple ad variations.'] },
};

const ToolTipsSection = ({ name, category, pricing, arabicSupport, isRTL }: Props) => {
  const match = Object.keys(categoryTips).find((k) => category?.includes(k));
  const specific = match ? categoryTips[match][isRTL ? 'ar' : 'en'] : [];
  const general = isRTL
    ? [
        `ابدأ بمهمة صغيرة لتتعرف على ${name} قبل استخدامه في عمل حقيقي.`,
        'اكتب طلبات واضحة ومحددة: الهدف، السياق، والشكل المطلوب للنتيجة.',
        pricing?.toLowerCase().includes('paid') ? 'استفد من الفترة التجريبية قبل الاشتراك.' : 'ابدأ بالخطة المجانية وقيّم النتائج قبل الترقية.',
        arabicSupport ? 'الأداة تدعم العربية — جرّب الكتابة بالعربية مباشرة.' : 'إن لم تدعم العربية جيداً، اكتب طلبك بالإنجليزية ثم ترجم النتيجة.',
        'لا تشارك بيانات حساسة أو سرية، وراجع النتائج قبل نشرها.',
      ]
    : [
        `Start with a small task to learn ${name} before real work.`,
        'Write clear prompts: goal, context, and desired output format.',
        pricing?.toLowerCase().includes('paid') ? 'Use the free trial before subscribing.' : 'Start on the free plan and evaluate before upgrading.',
        arabicSupport ? 'Supports Arabic — try prompting in Arabic directly.' : 'If Arabic is weak, prompt in English and translate the output.',
        "Don't share sensitive data, and review outputs before publishing.",
      ];
  const steps = isRTL
    ? ['افتح الموقع الرسمي وأنشئ حساباً.', 'اختر القالب أو الوضع المناسب لمهمتك.', 'أدخل طلبك أو ارفع ملفك.', 'راجع النتيجة وعدّلها ثم صدّرها.']
    : ['Open the official site and sign up.', 'Pick the template or mode for your task.', 'Enter your prompt or upload a file.', 'Review, refine and export the result.'];

  return (
    <section className="grid md:grid-cols-2 gap-6">
      <Card className="p-6 border-border/50 bg-card/80">
        <h2 className="text-xl font-bold text-foreground flex items-center gap-3 mb-4">
          <BookOpen className="h-5 w-5 text-primary" />
          {isRTL ? 'شرح الاستخدام' : 'How to use'}
        </h2>
        <ol className="space-y-3">
          {steps.map((s, i) => (
            <li key={i} className="flex gap-3 text-muted-foreground">
              <span className="w-7 h-7 shrink-0 rounded-full bg-primary/15 text-primary flex items-center justify-center text-sm font-bold">{i + 1}</span>
              <span>{s}</span>
            </li>
          ))}
        </ol>
      </Card>
      <Card className="p-6 border-border/50 bg-card/80">
        <h2 className="text-xl font-bold text-foreground flex items-center gap-3 mb-4">
          <Lightbulb className="h-5 w-5 text-primary" />
          {isRTL ? 'نصائح للاستفادة القصوى' : 'Pro tips'}
        </h2>
        <ul className="space-y-2 list-disc ps-5 text-muted-foreground">
          {[...specific, ...general].map((t, i) => <li key={i}>{t}</li>)}
        </ul>
      </Card>
    </section>
  );
};

export default ToolTipsSection;
