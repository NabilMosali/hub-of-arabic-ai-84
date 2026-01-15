-- توحيد التصنيفات: تحويل الإنجليزية للعربية
UPDATE ai_tools SET category = 'برمجة' WHERE category IN ('coding', 'code', 'programming');
UPDATE ai_tools SET category = 'تصميم' WHERE category IN ('design', 'التصميم');
UPDATE ai_tools SET category = 'إنتاجية' WHERE category IN ('productivity', 'الإنتاجية');
UPDATE ai_tools SET category = 'صوت' WHERE category IN ('audio', 'الصوت');
UPDATE ai_tools SET category = 'الفيديو' WHERE category IN ('video');
UPDATE ai_tools SET category = 'تسويق' WHERE category IN ('marketing', 'التسويق');
UPDATE ai_tools SET category = 'تحليل البيانات' WHERE category IN ('analysis', 'analytics', 'التحليلات');
UPDATE ai_tools SET category = 'صور' WHERE category IN ('image', 'التصوير');
UPDATE ai_tools SET category = 'كتابة' WHERE category IN ('writing', 'الكتابة');
UPDATE ai_tools SET category = 'بحث' WHERE category IN ('research', 'البحث');
UPDATE ai_tools SET category = 'ترجمة' WHERE category IN ('translation', 'الترجمة');
UPDATE ai_tools SET category = 'تعليم' WHERE category IN ('education', 'التعليم');
UPDATE ai_tools SET category = 'روبوت محادثة' WHERE category IN ('chatbot');
UPDATE ai_tools SET category = 'أتمتة' WHERE category IN ('automation', 'الأتمتة');

-- تصنيف الأدوات العامة "AI Tool" بناءً على الوصف
UPDATE ai_tools 
SET category = 'صور' 
WHERE category = 'AI Tool' 
AND (description ILIKE '%image%' OR description ILIKE '%photo%' OR description ILIKE '%picture%' OR description_ar ILIKE '%صور%');

UPDATE ai_tools 
SET category = 'كتابة' 
WHERE category = 'AI Tool' 
AND (description ILIKE '%write%' OR description ILIKE '%text%' OR description ILIKE '%content%' OR description_ar ILIKE '%كتابة%' OR description_ar ILIKE '%نص%');

UPDATE ai_tools 
SET category = 'برمجة' 
WHERE category = 'AI Tool' 
AND (description ILIKE '%code%' OR description ILIKE '%programming%' OR description ILIKE '%developer%' OR description_ar ILIKE '%برمجة%');

UPDATE ai_tools 
SET category = 'الفيديو' 
WHERE category = 'AI Tool' 
AND (description ILIKE '%video%' OR description_ar ILIKE '%فيديو%');

UPDATE ai_tools 
SET category = 'صوت' 
WHERE category = 'AI Tool' 
AND (description ILIKE '%audio%' OR description ILIKE '%voice%' OR description ILIKE '%music%' OR description_ar ILIKE '%صوت%');

UPDATE ai_tools 
SET category = 'تصميم' 
WHERE category = 'AI Tool' 
AND (description ILIKE '%design%' OR description ILIKE '%logo%' OR description_ar ILIKE '%تصميم%');

UPDATE ai_tools 
SET category = 'إنتاجية' 
WHERE category = 'AI Tool' 
AND (description ILIKE '%productivity%' OR description ILIKE '%workflow%' OR description ILIKE '%automate%' OR description_ar ILIKE '%إنتاجية%');

UPDATE ai_tools 
SET category = 'تعليم' 
WHERE category = 'AI Tool' 
AND (description ILIKE '%learn%' OR description ILIKE '%study%' OR description ILIKE '%education%' OR description_ar ILIKE '%تعليم%' OR description_ar ILIKE '%دراسة%');

UPDATE ai_tools 
SET category = 'بحث' 
WHERE category = 'AI Tool' 
AND (description ILIKE '%search%' OR description ILIKE '%research%' OR description_ar ILIKE '%بحث%');

-- الباقي نجعله "أخرى"
UPDATE ai_tools SET category = 'أخرى' WHERE category = 'AI Tool';