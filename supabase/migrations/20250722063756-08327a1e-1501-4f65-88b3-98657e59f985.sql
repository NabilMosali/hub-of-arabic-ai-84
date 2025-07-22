-- Populate database with sample data
-- Insert AI Tools
INSERT INTO public.ai_tools (name, name_ar, description, description_ar, website, category, pricing, arabic_support, featured, image, rating, country, features, users, supported_languages) VALUES
('ChatGPT', 'شات جي بي تي', 'Advanced AI chatbot for conversations and content creation', 'روبوت محادثة ذكي متقدم للمحادثات وإنشاء المحتوى', 'https://chat.openai.com', 'Chatbots', 'Freemium', true, true, 'https://upload.wikimedia.org/wikipedia/commons/0/04/ChatGPT_logo.svg', 4.8, 'USA', ARRAY['Text Generation', 'Code Writing', 'Analysis'], '100M+', ARRAY['Arabic', 'English', 'French', 'Spanish']),
('Midjourney', 'ميدجورني', 'AI-powered image generation tool', 'أداة إنشاء الصور بالذكاء الاصطناعي', 'https://midjourney.com', 'Image Generation', 'Paid', false, true, 'https://www.midjourney.com/img/logo.png', 4.6, 'USA', ARRAY['Image Generation', 'Art Creation', 'Style Transfer'], '10M+', ARRAY['English']),
('Grammarly', 'جرامرلي', 'AI writing assistant for grammar and style', 'مساعد الكتابة الذكي للقواعد والأسلوب', 'https://grammarly.com', 'Writing', 'Freemium', false, true, 'https://static.grammarly.com/assets/files/9846eea4b521c44f1a2bb4995b90b9c5/grammarly_logo.svg', 4.5, 'USA', ARRAY['Grammar Check', 'Style Suggestions', 'Plagiarism Detection'], '30M+', ARRAY['English']),
('Copy.ai', 'كوبي دوت إيه آي', 'AI-powered copywriting tool', 'أداة كتابة النصوص الإعلانية بالذكاء الاصطناعي', 'https://copy.ai', 'Writing', 'Freemium', false, false, 'https://copy.ai/static/copy-ai-logo.png', 4.3, 'USA', ARRAY['Content Generation', 'Marketing Copy', 'Social Media Posts'], '2M+', ARRAY['English']),
('Jasper', 'جاسبر', 'AI content creation platform', 'منصة إنشاء المحتوى بالذكاء الاصطناعي', 'https://jasper.ai', 'Writing', 'Paid', false, false, 'https://assets-global.website-files.com/5ea75f7c91b3cc96b1a0f1a2/5f8f7f2f1b2f8e0b3a2a1a2a_jasper-logo.svg', 4.4, 'USA', ARRAY['Long-form Content', 'Blog Posts', 'Marketing Materials'], '100K+', ARRAY['English']);

-- Insert News Items
INSERT INTO public.news (title, title_ar, summary, summary_ar, content, content_ar, source, category, image, published, trending, urgent) VALUES
('OpenAI Releases GPT-4 Turbo with Enhanced Capabilities', 'أوبن إيه آي تطلق GPT-4 Turbo بقدرات محسنة', 'OpenAI announces GPT-4 Turbo with improved performance and new features', 'أوبن إيه آي تعلن عن GPT-4 Turbo بأداء محسن ومميزات جديدة', 'OpenAI has released GPT-4 Turbo, an enhanced version of their flagship language model with improved reasoning capabilities, faster response times, and support for longer conversations. The new model shows significant improvements in coding, mathematics, and multilingual understanding.', 'أطلقت أوبن إيه آي GPT-4 Turbo، نسخة محسنة من نموذج اللغة الرائد مع قدرات تفكير محسنة وأوقات استجابة أسرع ودعم للمحادثات الأطول. يُظهر النموذج الجديد تحسينات كبيرة في البرمجة والرياضيات والفهم متعدد اللغات.', 'OpenAI Blog', 'Technology', 'https://cdn.openai.com/research-covers/gpt-4/gpt-4.pdf.png', true, true, false),
('Google Introduces Gemini Pro AI Model', 'جوجل تقدم نموذج Gemini Pro للذكاء الاصطناعي', 'Google unveils Gemini Pro, competing with OpenAI''s GPT-4', 'جوجل تكشف عن Gemini Pro، منافساً لـ GPT-4 من أوبن إيه آي', 'Google has introduced Gemini Pro, their latest AI model designed to compete directly with OpenAI''s GPT-4. The model demonstrates strong performance across various tasks including text generation, code writing, and reasoning.', 'قدمت جوجل Gemini Pro، أحدث نموذج ذكاء اصطناعي مصمم للمنافسة المباشرة مع GPT-4 من أوبن إيه آي. يُظهر النموذج أداءً قوياً عبر مهام متنوعة تشمل توليد النصوص وكتابة الأكواد والتفكير.', 'Google AI', 'Technology', 'https://blog.google/static/blogv2/images/google-200x200.7714256da16f.png', true, false, false),
('Microsoft Copilot Gets Major Update', 'مايكروسوفت كوبايلت يحصل على تحديث كبير', 'Microsoft enhances Copilot with new AI capabilities', 'مايكروسوفت تحسن كوبايلت بقدرات ذكاء اصطناعي جديدة', 'Microsoft has rolled out a significant update to Copilot, adding new AI-powered features for productivity and creativity. The update includes improved code suggestions, better integration with Office applications, and enhanced natural language processing.', 'أطلقت مايكروسوفت تحديثاً كبيراً لكوبايلت، مضيفة مميزات جديدة مدعومة بالذكاء الاصطناعي للإنتاجية والإبداع. يتضمن التحديث اقتراحات كود محسنة وتكاملاً أفضل مع تطبيقات أوفيس ومعالجة محسنة للغة الطبيعية.', 'Microsoft News', 'Technology', 'https://cdn-dynmedia-1.microsoft.com/is/image/microsoftcorp/microsoft-logo-dark', true, false, false);

-- Insert Articles
INSERT INTO public.articles (title, title_ar, excerpt, excerpt_ar, content, content_ar, author, category, image, published) VALUES
('Getting Started with AI Tools in 2024', 'البدء مع أدوات الذكاء الاصطناعي في 2024', 'A comprehensive guide to the most useful AI tools for beginners', 'دليل شامل لأفيد أدوات الذكاء الاصطناعي للمبتدئين', 'Artificial Intelligence has revolutionized the way we work and create. In this comprehensive guide, we''ll explore the most accessible and powerful AI tools available in 2024. From content creation to image generation, these tools can significantly boost your productivity and creativity.

## Top AI Tools for Beginners

### 1. ChatGPT
ChatGPT is perhaps the most well-known AI tool, offering natural language processing capabilities that can help with writing, coding, and problem-solving.

### 2. Midjourney
For visual content creation, Midjourney stands out as a powerful image generation tool that can create stunning artwork from text descriptions.

### 3. Grammarly
While not exclusively AI-powered, Grammarly uses machine learning to help improve your writing by catching grammar mistakes and suggesting style improvements.

Getting started with these tools is easier than you might think, and the learning curve is generally gentle for most users.', 'لقد أحدث الذكاء الاصطناعي ثورة في طريقة عملنا وإبداعنا. في هذا الدليل الشامل، سنستكشف أدوات الذكاء الاصطناعي الأكثر سهولة وقوة المتاحة في 2024. من إنشاء المحتوى إلى توليد الصور، يمكن لهذه الأدوات أن تعزز إنتاجيتك وإبداعك بشكل كبير.

## أفضل أدوات الذكاء الاصطناعي للمبتدئين

### 1. شات جي بي تي
شات جي بي تي هو ربما أشهر أداة ذكاء اصطناعي، يقدم قدرات معالجة اللغة الطبيعية التي يمكنها المساعدة في الكتابة والبرمجة وحل المشكلات.

### 2. ميدجورني
لإنشاء المحتوى المرئي، يبرز ميدجورني كأداة قوية لتوليد الصور التي يمكنها إنشاء أعمال فنية مذهلة من أوصاف نصية.

### 3. جرامرلي
رغم أنه ليس مدعوماً بالذكاء الاصطناعي حصرياً، إلا أن جرامرلي يستخدم التعلم الآلي لمساعدتك في تحسين كتابتك من خلال اكتشاف الأخطاء النحوية واقتراح تحسينات الأسلوب.

البدء مع هذه الأدوات أسهل مما قد تعتقد، ومنحنى التعلم لطيف عموماً لمعظم المستخدمين.', 'نبيل موصلي', 'AI Tools', 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&h=400&fit=crop', true),
('The Future of Arabic AI: Challenges and Opportunities', 'مستقبل الذكاء الاصطناعي العربي: التحديات والفرص', 'Exploring the current state and future potential of AI tools in Arabic', 'استكشاف الوضع الحالي والإمكانات المستقبلية لأدوات الذكاء الاصطناعي باللغة العربية', 'The Arabic language presents unique challenges and opportunities in the field of artificial intelligence. With over 400 million Arabic speakers worldwide, there''s a growing demand for AI tools that can effectively understand and generate Arabic content.

## Current Challenges

### Language Complexity
Arabic is a complex language with intricate grammar rules, multiple dialects, and a rich morphological structure that poses significant challenges for AI models.

### Limited Training Data
Compared to English, there''s significantly less high-quality Arabic training data available for AI models, which affects their performance.

### Right-to-Left Script
The right-to-left writing direction of Arabic adds technical complexity to AI applications and user interfaces.

## Emerging Opportunities

### Cultural Sensitivity
AI tools designed specifically for Arabic can better understand cultural context and nuances, providing more relevant and appropriate responses.

### Economic Impact
The development of Arabic AI tools can unlock significant economic opportunities in the Middle East and North Africa region.

### Educational Applications
Arabic AI can revolutionize education by providing personalized learning experiences for Arabic-speaking students.

The future looks promising as more companies and researchers focus on developing sophisticated Arabic AI capabilities.', 'تطرح اللغة العربية تحديات وفرصاً فريدة في مجال الذكاء الاصطناعي. مع أكثر من 400 مليون متحدث بالعربية حول العالم، هناك طلب متزايد على أدوات الذكاء الاصطناعي التي يمكنها فهم وتوليد المحتوى العربي بفعالية.

## التحديات الحالية

### تعقيد اللغة
العربية لغة معقدة بقواعد نحوية متشابكة ولهجات متعددة وبنية صرفية غنية تطرح تحديات كبيرة أمام نماذج الذكاء الاصطناعي.

### بيانات التدريب المحدودة
مقارنة بالإنجليزية، هناك بيانات تدريب عربية عالية الجودة أقل بكثير متاحة لنماذج الذكاء الاصطناعي، مما يؤثر على أدائها.

### الكتابة من اليمين إلى اليسار
اتجاه الكتابة من اليمين إلى اليسار في العربية يضيف تعقيداً تقنياً لتطبيقات الذكاء الاصطناعي وواجهات المستخدم.

## الفرص الناشئة

### الحساسية الثقافية
أدوات الذكاء الاصطناعي المصممة خصيصاً للعربية يمكنها فهم السياق الثقافي والفروق الدقيقة بشكل أفضل، مما يوفر استجابات أكثر صلة وملاءمة.

### التأثير الاقتصادي
تطوير أدوات الذكاء الاصطناعي العربية يمكن أن يفتح فرصاً اقتصادية كبيرة في منطقة الشرق الأوسط وشمال أفريقيا.

### التطبيقات التعليمية
الذكاء الاصطناعي العربي يمكن أن يثور التعليم من خلال توفير تجارب تعلم شخصية للطلاب الناطقين بالعربية.

المستقبل يبدو واعداً حيث تركز المزيد من الشركات والباحثين على تطوير قدرات ذكاء اصطناعي عربية متطورة.', 'نبيل موصلي', 'AI Research', 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&h=400&fit=crop', true);

-- Insert Videos
INSERT INTO public.videos (title, title_ar, description, description_ar, author, category, duration, thumbnail, youtube_url, published, featured, views, likes) VALUES
('Complete Guide to ChatGPT for Beginners', 'دليل شامل لشات جي بي تي للمبتدئين', 'Learn how to use ChatGPT effectively with practical examples and tips', 'تعلم كيفية استخدام شات جي بي تي بفعالية مع أمثلة عملية ونصائح', 'نبيل موصلي', 'Tutorial', '15:30', 'https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg', 'https://youtube.com/watch?v=dQw4w9WgXcQ', true, true, '15,430', '892'),
('AI Image Generation with Midjourney', 'إنشاء الصور بالذكاء الاصطناعي مع ميدجورني', 'Step-by-step tutorial on creating stunning images with Midjourney', 'دورة تدريبية خطوة بخطوة لإنشاء صور مذهلة مع ميدجورني', 'نبيل موصلي', 'Tutorial', '22:15', 'https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg', 'https://youtube.com/watch?v=dQw4w9WgXcQ', true, true, '8,670', '445'),
('Future of AI in Arabic Language', 'مستقبل الذكاء الاصطناعي في اللغة العربية', 'Discussion about the challenges and opportunities of AI in Arabic', 'نقاش حول تحديات وفرص الذكاء الاصطناعي في اللغة العربية', 'نبيل موصلي', 'Discussion', '18:45', 'https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg', 'https://youtube.com/watch?v=dQw4w9WgXcQ', true, false, '12,200', '678'),
('Top 10 AI Tools for Content Creation', 'أفضل 10 أدوات ذكاء اصطناعي لإنشاء المحتوى', 'Comprehensive review of the best AI tools for content creators', 'مراجعة شاملة لأفضل أدوات الذكاء الاصطناعي لمنشئي المحتوى', 'نبيل موصلي', 'Review', '25:12', 'https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg', 'https://youtube.com/watch?v=dQw4w9WgXcQ', true, false, '9,840', '523');