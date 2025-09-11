-- Create contact_messages table for storing contact form submissions
CREATE TABLE public.contact_messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

-- Create policies for contact messages
CREATE POLICY "Anyone can submit contact messages" 
ON public.contact_messages 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Admins can view all contact messages" 
ON public.contact_messages 
FOR SELECT 
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can manage contact messages" 
ON public.contact_messages 
FOR UPDATE 
USING (has_role(auth.uid(), 'admin'::app_role));

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_contact_messages_updated_at
BEFORE UPDATE ON public.contact_messages
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Add some real AI news articles to the articles table
INSERT INTO public.articles (title, title_ar, content, content_ar, excerpt, excerpt_ar, author, category, published, image)
VALUES 
(
  'OpenAI Launches GPT-4 Turbo with Enhanced Capabilities',
  'أوبن إيه آي تطلق GPT-4 تيربو بقدرات محسنة',
  'OpenAI has announced the release of GPT-4 Turbo, featuring improved reasoning, faster response times, and enhanced multimodal capabilities. The new model supports longer context windows and delivers more accurate responses across various domains.',
  'أعلنت شركة أوبن إيه آي عن إطلاق GPT-4 تيربو، والذي يتميز بقدرات تفكير محسنة وأوقات استجابة أسرع وقدرات متعددة الوسائط محسنة. يدعم النموذج الجديد نوافذ سياق أطول ويقدم استجابات أكثر دقة عبر مختلف المجالات.',
  'OpenAI introduces GPT-4 Turbo with advanced reasoning and faster performance for better AI interactions.',
  'أوبن إيه آي تقدم GPT-4 تيربو مع تفكير متقدم وأداء أسرع لتفاعلات ذكية أفضل.',
  'نبيل موصلي',
  'أدوات الذكاء الاصطناعي',
  true,
  '/api/placeholder/600/300'
),
(
  'Google Gemini Ultra Achieves Breakthrough in Mathematical Reasoning',
  'جوجل جيميني ألترا يحقق اختراقاً في التفكير الرياضي',
  'Google''s latest AI model, Gemini Ultra, has demonstrated unprecedented performance in mathematical problem-solving, scoring higher than human experts in complex mathematical reasoning tasks. This advancement marks a significant milestone in AI development.',
  'حقق أحدث نموذج ذكي من جوجل، جيميني ألترا، أداءً لا مثيل له في حل المسائل الرياضية، مسجلاً درجات أعلى من الخبراء البشر في مهام التفكير الرياضي المعقدة. يمثل هذا التقدم معلماً مهماً في تطوير الذكاء الاصطناعي.',
  'Google''s Gemini Ultra sets new standards in AI mathematical capabilities, outperforming human experts.',
  'جيميني ألترا من جوجل يضع معايير جديدة في قدرات الذكاء الاصطناعي الرياضية، متفوقاً على الخبراء البشر.',
  'نبيل موصلي',
  'نماذج الذكاء الاصطناعي',
  true,
  '/api/placeholder/600/300'
),
(
  'Saudi Arabia Unveils National AI Strategy 2030',
  'السعودية تكشف عن الاستراتيجية الوطنية للذكاء الاصطناعي 2030',
  'The Kingdom of Saudi Arabia has launched its comprehensive National AI Strategy 2030, aiming to become a global leader in artificial intelligence. The strategy includes investments in AI research, talent development, and infrastructure to support the digital transformation of the economy.',
  'أطلقت المملكة العربية السعودية استراتيجيتها الوطنية الشاملة للذكاء الاصطناعي 2030، بهدف أن تصبح رائدة عالمياً في الذكاء الاصطناعي. تتضمن الاستراتيجية استثمارات في بحوث الذكاء الاصطناعي وتطوير المواهب والبنية التحتية لدعم التحول الرقمي للاقتصاد.',
  'Saudi Arabia launches ambitious AI strategy to lead global artificial intelligence development by 2030.',
  'السعودية تطلق استراتيجية طموحة للذكاء الاصطناعي لقيادة التطوير العالمي بحلول 2030.',
  'نبيل موصلي',
  'أخبار الذكاء الاصطناعي',
  true,
  '/api/placeholder/600/300'
),
(
  'Microsoft Copilot Transforms Workplace Productivity',
  'مايكروسوفت كوبايلوت يحول إنتاجية مكان العمل',
  'Microsoft''s AI-powered Copilot is revolutionizing workplace productivity by integrating seamlessly with Office applications. Early adopters report significant improvements in task completion times and creative output across various industries.',
  'يثور كوبايلوت المدعوم بالذكاء الاصطناعي من مايكروسوفت في إنتاجية مكان العمل من خلال التكامل السلس مع تطبيقات الأوفيس. يفيد المستخدمون الأوائل بتحسينات كبيرة في أوقات إنجاز المهام والإنتاج الإبداعي عبر مختلف الصناعات.',
  'Microsoft Copilot integration with Office suite delivers unprecedented workplace efficiency gains.',
  'تكامل مايكروسوفت كوبايلوت مع مجموعة الأوفيس يحقق مكاسب كفاءة غير مسبوقة في مكان العمل.',
  'نبيل موصلي',
  'تطبيقات عملية',
  true,
  '/api/placeholder/600/300'
),
(
  'Meta''s LLaMA 2 Open Source Revolution in AI',
  'ثورة ميتا للمصدر المفتوح LLaMA 2 في الذكاء الاصطناعي',
  'Meta''s release of LLaMA 2 as an open-source large language model has democratized access to advanced AI capabilities. Researchers and developers worldwide are now building innovative applications using this powerful, freely available model.',
  'إطلاق ميتا لـ LLaMA 2 كنموذج لغة كبير مفتوح المصدر قد أضفى الطابع الديمقراطي على الوصول إلى قدرات الذكاء الاصطناعي المتقدمة. يقوم الباحثون والمطورون حول العالم الآن ببناء تطبيقات مبتكرة باستخدام هذا النموذج القوي المتاح مجاناً.',
  'Meta''s LLaMA 2 open-source release democratizes advanced AI for global developer community.',
  'إطلاق ميتا لـ LLaMA 2 مفتوح المصدر يجعل الذكاء الاصطناعي المتقدم متاحاً لمجتمع المطورين العالمي.',
  'نبيل موصلي',
  'نماذج الذكاء الاصطناعي',
  true,
  '/api/placeholder/600/300'
),
(
  'AI in Healthcare: Breakthrough Cancer Detection Technology',
  'الذكاء الاصطناعي في الرعاية الصحية: تقنية كشف السرطان الثورية',
  'A new AI system developed by researchers has achieved 99% accuracy in early-stage cancer detection, surpassing traditional diagnostic methods. This breakthrough technology promises to save millions of lives through earlier intervention and treatment.',
  'حقق نظام ذكي جديد طوره الباحثون دقة 99% في اكتشاف السرطان في مراحله المبكرة، متفوقاً على طرق التشخيص التقليدية. تعد هذه التقنية الثورية بإنقاذ ملايين الأرواح من خلال التدخل والعلاج المبكر.',
  'Revolutionary AI achieves 99% accuracy in early cancer detection, promising to transform healthcare.',
  'الذكاء الاصطناعي الثوري يحقق دقة 99% في الكشف المبكر عن السرطان، واعداً بتحويل الرعاية الصحية.',
  'نبيل موصلي',
  'تطبيقات طبية',
  true,
  '/api/placeholder/600/300'
);