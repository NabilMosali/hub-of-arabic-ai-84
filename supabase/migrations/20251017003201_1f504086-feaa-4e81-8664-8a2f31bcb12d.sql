-- Create gallery table for storing training photos
CREATE TABLE IF NOT EXISTS public.gallery (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  title_ar TEXT NOT NULL,
  description TEXT,
  description_ar TEXT,
  image_url TEXT NOT NULL,
  category TEXT NOT NULL,
  display_order INTEGER DEFAULT 0,
  published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.gallery ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Gallery images are viewable by everyone" 
ON public.gallery 
FOR SELECT 
USING (published = true);

CREATE POLICY "Admins can manage gallery" 
ON public.gallery 
FOR ALL 
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_gallery_updated_at
BEFORE UPDATE ON public.gallery
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert training photos
INSERT INTO public.gallery (title, title_ar, description, description_ar, image_url, category, display_order) VALUES
('AI Training Session', 'دورة تدريبية في الذكاء الاصطناعي', 'Group of trainees at AI training graduation ceremony', 'مجموعة من المتدربين في حفل تخرج دورة الذكاء الاصطناعي', '/training/training-group-1.jpg', 'training', 1),
('Expert AI Instructor', 'محاضر خبير في الذكاء الاصطناعي', 'Specialized trainer delivering AI courses and applications', 'مدرب متخصص يقدم دورات في الذكاء الاصطناعي وتطبيقاته', '/training/training-instructor.jpg', 'instructors', 2),
('AI Course Graduation', 'تخرج دفعة الذكاء الاصطناعي', 'Trainees receiving AI course completion certificates', 'المتدربون يحصلون على شهادات إتمام دورة الذكاء الاصطناعي', '/training/training-certificates-1.jpg', 'certificates', 3),
('Interactive Training Session', 'جلسة تدريبية تفاعلية', 'Trainees in training hall learning AI applications', 'متدربون في قاعة التدريب يتعلمون تطبيقات الذكاء الاصطناعي', '/training/training-class.jpg', 'training', 4),
('Certificate Distribution Ceremony', 'حفل توزيع الشهادات', 'Celebration of new AI course graduates', 'احتفال بتخرج دفعة جديدة من دورات الذكاء الاصطناعي', '/training/training-certificates-2.jpg', 'certificates', 5),
('Specialized Training Team', 'فريق التدريب المتخصص', 'Certified trainers in the field of artificial intelligence', 'المدربون المعتمدون في مجال الذكاء الاصطناعي', '/training/training-duo.jpg', 'instructors', 6),
('Interactive Lecture', 'محاضرة تفاعلية', 'Practical training session in AI applications', 'جلسة تدريبية عملية في تطبيقات الذكاء الاصطناعي', '/training/training-lecture-1.jpg', 'training', 7),
('Advanced Practical Training', 'تدريب عملي متقدم', 'Advanced workshop in modern AI techniques', 'ورشة عمل متقدمة في تقنيات الذكاء الاصطناعي الحديثة', '/training/training-lecture-2.jpg', 'training', 8);