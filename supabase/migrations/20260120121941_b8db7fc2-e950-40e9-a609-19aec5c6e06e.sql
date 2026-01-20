-- حذف جميع الأخبار السابقة
DELETE FROM news;

-- إنشاء Storage bucket للصور
INSERT INTO storage.buckets (id, name, public)
VALUES ('news-images', 'news-images', true)
ON CONFLICT (id) DO NOTHING;

-- سياسة للقراءة العامة
CREATE POLICY "Anyone can view news images" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'news-images');

-- سياسة للتحميل من Edge Functions (service role)
CREATE POLICY "Service role can upload news images" 
ON storage.objects 
FOR INSERT 
WITH CHECK (bucket_id = 'news-images');