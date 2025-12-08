-- تحديث صور المقالات حسب التصنيفات
UPDATE articles SET image = 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&h=500&fit=crop' 
WHERE category IN ('Technology', 'تقنية', 'تكنولوجيا', 'Development', 'تطوير');

UPDATE articles SET image = 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=800&h=500&fit=crop' 
WHERE category IN ('Ethics', 'أخلاقيات', 'أخلاق');

UPDATE articles SET image = 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800&h=500&fit=crop' 
WHERE category IN ('Research', 'بحث', 'بحوث', 'أبحاث');

UPDATE articles SET image = 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&h=500&fit=crop' 
WHERE category IN ('Education', 'تعليم', 'تعلم');

UPDATE articles SET image = 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=500&fit=crop' 
WHERE category IN ('Finance', 'مالية', 'تمويل');

UPDATE articles SET image = 'https://images.unsplash.com/photo-1559028012-481c04fa702d?w=800&h=500&fit=crop' 
WHERE category IN ('Healthcare', 'صحة', 'طبي');

UPDATE articles SET image = 'https://images.unsplash.com/photo-1535378917042-10a22c95931a?w=800&h=500&fit=crop' 
WHERE category IN ('أدوات', 'Tools');

UPDATE articles SET image = 'https://images.unsplash.com/photo-1593508512255-86ab42a8e620?w=800&h=500&fit=crop' 
WHERE category IN ('Business', 'أعمال', 'تجارة');

-- تحديث المقالات التي لا تزال تستخدم الصورة القديمة
UPDATE articles SET image = 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&h=500&fit=crop' 
WHERE image LIKE '%126f82b7%' OR image LIKE '%placeholder%';