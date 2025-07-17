-- إنشاء جدول المقالات (articles)
CREATE TABLE public.articles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  title_ar TEXT NOT NULL,
  content TEXT NOT NULL,
  content_ar TEXT NOT NULL,
  excerpt TEXT NOT NULL,
  excerpt_ar TEXT NOT NULL,
  author TEXT NOT NULL DEFAULT 'نبيل موصلي',
  category TEXT NOT NULL,
  image TEXT,
  published BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- إنشاء جدول أدوات الذكاء الاصطناعي (ai_tools)
CREATE TABLE public.ai_tools (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  name_ar TEXT NOT NULL,
  description TEXT NOT NULL,
  description_ar TEXT NOT NULL,
  category TEXT NOT NULL,
  website TEXT NOT NULL,
  pricing TEXT NOT NULL CHECK (pricing IN ('Free', 'Paid', 'Freemium')) DEFAULT 'Free',
  arabic_support BOOLEAN NOT NULL DEFAULT false,
  rating DECIMAL(2,1) CHECK (rating >= 0 AND rating <= 5),
  users TEXT,
  supported_languages TEXT[],
  features TEXT[],
  country TEXT,
  image TEXT,
  featured BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- إنشاء جدول الفيديوهات (videos)
CREATE TABLE public.videos (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  title_ar TEXT NOT NULL,
  description TEXT NOT NULL,
  description_ar TEXT NOT NULL,
  youtube_url TEXT,
  thumbnail TEXT,
  duration TEXT NOT NULL,
  category TEXT NOT NULL,
  author TEXT NOT NULL DEFAULT 'نبيل موصلي',
  views TEXT DEFAULT '0',
  likes TEXT DEFAULT '0',
  featured BOOLEAN NOT NULL DEFAULT false,
  published BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- إنشاء جدول الأخبار (news)
CREATE TABLE public.news (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  title_ar TEXT NOT NULL,
  content TEXT,
  content_ar TEXT,
  summary TEXT,
  summary_ar TEXT,
  source TEXT NOT NULL,
  url TEXT,
  image TEXT,
  category TEXT NOT NULL,
  trending BOOLEAN NOT NULL DEFAULT false,
  urgent BOOLEAN NOT NULL DEFAULT false,
  published BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- إضافة الفهارس لتحسين الأداء
CREATE INDEX idx_articles_published ON public.articles(published);
CREATE INDEX idx_articles_category ON public.articles(category);
CREATE INDEX idx_articles_created_at ON public.articles(created_at);

CREATE INDEX idx_ai_tools_featured ON public.ai_tools(featured);
CREATE INDEX idx_ai_tools_category ON public.ai_tools(category);
CREATE INDEX idx_ai_tools_pricing ON public.ai_tools(pricing);
CREATE INDEX idx_ai_tools_arabic_support ON public.ai_tools(arabic_support);

CREATE INDEX idx_videos_published ON public.videos(published);
CREATE INDEX idx_videos_featured ON public.videos(featured);
CREATE INDEX idx_videos_category ON public.videos(category);

CREATE INDEX idx_news_published ON public.news(published);
CREATE INDEX idx_news_trending ON public.news(trending);
CREATE INDEX idx_news_urgent ON public.news(urgent);
CREATE INDEX idx_news_category ON public.news(category);

-- تفعيل Row Level Security لجميع الجداول
ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_tools ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.news ENABLE ROW LEVEL SECURITY;

-- إنشاء سياسات للقراءة العامة (للمحتوى المنشور فقط)
CREATE POLICY "المحتوى المنشور متاح للجميع للقراءة" ON public.articles
  FOR SELECT USING (published = true);

CREATE POLICY "الأدوات متاحة للجميع للقراءة" ON public.ai_tools
  FOR SELECT USING (true);

CREATE POLICY "الفيديوهات المنشورة متاحة للجميع للقراءة" ON public.videos
  FOR SELECT USING (published = true);

CREATE POLICY "الأخبار المنشورة متاحة للجميع للقراءة" ON public.news
  FOR SELECT USING (published = true);

-- إنشاء دالة لتحديث التوقيت تلقائياً
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- إضافة محفز لتحديث التوقيت في جدول المقالات
CREATE TRIGGER update_articles_updated_at
  BEFORE UPDATE ON public.articles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();