-- Create courses table
CREATE TABLE public.courses (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  title_ar TEXT NOT NULL,
  description TEXT NOT NULL,
  description_ar TEXT NOT NULL,
  instructor TEXT NOT NULL DEFAULT 'نبيل موصلي',
  duration TEXT NOT NULL DEFAULT 'أسبوع',
  max_students INTEGER NOT NULL DEFAULT 30,
  price TEXT,
  price_ar TEXT,
  image TEXT,
  category TEXT NOT NULL,
  level TEXT NOT NULL DEFAULT 'مبتدئ',
  syllabus JSONB,
  featured BOOLEAN NOT NULL DEFAULT false,
  published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "الدورات المنشورة متاحة للجميع للقراءة"
ON public.courses
FOR SELECT
USING (published = true);

CREATE POLICY "Admins can manage courses"
ON public.courses
FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Trigger for updated_at
CREATE TRIGGER update_courses_updated_at
BEFORE UPDATE ON public.courses
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert current courses data
INSERT INTO public.courses (title, title_ar, description, description_ar, instructor, duration, max_students, price, price_ar, image, category, level, featured) VALUES
('Prompt Engineering', 'هندسة الأوامر', 'Master the art of crafting effective AI prompts', 'إتقان فن صياغة أوامر الذكاء الاصطناعي الفعالة', 'نبيل موصلي', 'أسبوع', 30, 'Free', 'مجاني', 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=400', 'AI Fundamentals', 'مبتدئ', true),
('AI Tools Mastery', 'إتقان أدوات الذكاء الاصطناعي', 'Comprehensive guide to popular AI tools', 'دليل شامل لأدوات الذكاء الاصطناعي الشائعة', 'نبيل موصلي', 'أسبوع', 30, 'Free', 'مجاني', 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=400', 'AI Tools', 'مبتدئ', true),
('ChatGPT Advanced', 'ChatGPT المتقدم', 'Advanced techniques for ChatGPT', 'تقنيات متقدمة لاستخدام ChatGPT', 'نبيل موصلي', 'أسبوع', 30, 'Free', 'مجاني', 'https://images.unsplash.com/photo-1676299081847-824916de030a?w=400', 'Chatbots', 'متوسط', true),
('AI for Business', 'الذكاء الاصطناعي للأعمال', 'Leverage AI for business growth', 'استفد من الذكاء الاصطناعي لنمو الأعمال', 'نبيل موصلي', 'أسبوع', 30, 'Free', 'مجاني', 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400', 'Business', 'مبتدئ', false),
('AI Image Generation', 'توليد الصور بالذكاء الاصطناعي', 'Create stunning images with AI', 'إنشاء صور مذهلة باستخدام الذكاء الاصطناعي', 'نبيل موصلي', 'أسبوع', 30, 'Free', 'مجاني', 'https://images.unsplash.com/photo-1547954575-855750c57bd3?w=400', 'Images', 'مبتدئ', false),
('AI Video Creation', 'إنشاء الفيديو بالذكاء الاصطناعي', 'Professional video creation with AI tools', 'إنشاء فيديو احترافي باستخدام أدوات الذكاء الاصطناعي', 'نبيل موصلي', 'أسبوع', 30, 'Free', 'مجاني', 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=400', 'Video', 'متوسط', false);