import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const GEMINI_API_KEY = Deno.env.get('GEMINI_API_KEY');

// Pre-curated prompts from PromptHero with translations
const PROMPTHERO_PROMPTS = [
  // Midjourney Prompts
  {
    title: 'Professional Portrait Photography',
    title_ar: 'تصوير بورتريه احترافي',
    prompt_example: 'Professional studio portrait photography of [subject], dramatic lighting, sharp focus, bokeh background, 85mm lens, f/1.4, high-end fashion magazine style, ultra realistic, 8k resolution',
    prompt_example_ar: 'تصوير بورتريه احترافي في استوديو لـ [الموضوع]، إضاءة درامية، تركيز حاد، خلفية ضبابية، عدسة 85mm، f/1.4، أسلوب مجلات الأزياء الراقية، واقعي للغاية، دقة 8k',
    purpose: 'High-quality portrait generation with Midjourney',
    purpose_ar: 'إنشاء صور بورتريه عالية الجودة مع Midjourney',
    compatible_tools: ['Midjourney', 'DALL-E'],
    featured: true,
  },
  {
    title: 'Cinematic Movie Scene',
    title_ar: 'مشهد سينمائي',
    prompt_example: 'Cinematic wide shot of [scene description], dramatic lighting, volumetric fog, anamorphic lens flare, shot on ARRI Alexa, movie still from a Christopher Nolan film, 4k, hyperrealistic',
    prompt_example_ar: 'لقطة سينمائية واسعة لـ [وصف المشهد]، إضاءة درامية، ضباب حجمي، توهج عدسة أناموريك، تصوير بكاميرا ARRI Alexa، مشهد من فيلم كريستوفر نولان، 4k، واقعية فائقة',
    purpose: 'Creating cinematic movie scenes',
    purpose_ar: 'إنشاء مشاهد سينمائية احترافية',
    compatible_tools: ['Midjourney', 'Stable Diffusion'],
    featured: false,
  },
  {
    title: 'Fantasy Landscape Art',
    title_ar: 'فن المناظر الخيالية',
    prompt_example: 'Epic fantasy landscape with floating islands, bioluminescent plants, crystal waterfalls, magical atmosphere, concept art style, trending on ArtStation, highly detailed, matte painting, 8k wallpaper',
    prompt_example_ar: 'منظر طبيعي خيالي ملحمي مع جزر عائمة، نباتات متوهجة، شلالات كريستالية، أجواء سحرية، أسلوب الفن المفاهيمي، رائج على ArtStation، تفاصيل عالية، رسم غير لامع، خلفية 8k',
    purpose: 'Fantasy landscape generation',
    purpose_ar: 'إنشاء مناظر طبيعية خيالية',
    compatible_tools: ['Midjourney', 'DALL-E', 'Stable Diffusion'],
    featured: true,
  },
  {
    title: 'Realistic Product Photography',
    title_ar: 'تصوير منتجات واقعي',
    prompt_example: 'Professional product photography of [product], studio lighting, clean white background, soft shadows, commercial photography, ultra high resolution, sharp focus, catalog style, 4k',
    prompt_example_ar: 'تصوير منتجات احترافي لـ [المنتج]، إضاءة استوديو، خلفية بيضاء نظيفة، ظلال ناعمة، تصوير تجاري، دقة فائقة، تركيز حاد، أسلوب الكتالوجات، 4k',
    purpose: 'E-commerce and catalog product shots',
    purpose_ar: 'صور منتجات للتجارة الإلكترونية والكتالوجات',
    compatible_tools: ['Midjourney', 'DALL-E'],
    featured: false,
  },
  {
    title: 'Anime Character Design',
    title_ar: 'تصميم شخصية أنمي',
    prompt_example: 'Anime character design of [character description], full body, dynamic pose, detailed outfit, expressive eyes, vibrant colors, trending on Pixiv, anime key visual, illustration by Makoto Shinkai',
    prompt_example_ar: 'تصميم شخصية أنمي لـ [وصف الشخصية]، جسم كامل، وضعية ديناميكية، ملابس مفصلة، عيون معبرة، ألوان نابضة، رائج على Pixiv، صورة أنمي رئيسية، رسم بأسلوب ماكوتو شينكاي',
    purpose: 'Anime style character creation',
    purpose_ar: 'إنشاء شخصيات بأسلوب الأنمي',
    compatible_tools: ['Midjourney', 'Stable Diffusion'],
    featured: false,
  },
  {
    title: 'Cyberpunk City Scene',
    title_ar: 'مشهد مدينة سايبربانك',
    prompt_example: 'Cyberpunk cityscape at night, neon lights, rain-slicked streets, holographic advertisements, flying cars, blade runner aesthetic, dystopian atmosphere, cinematic composition, 8k ultra detailed',
    prompt_example_ar: 'منظر مدينة سايبربانك ليلاً، أضواء نيون، شوارع ممطرة لامعة، إعلانات هولوغرافية، سيارات طائرة، جمالية بليد رانر، أجواء ديستوبية، تكوين سينمائي، تفاصيل فائقة 8k',
    purpose: 'Cyberpunk aesthetic generation',
    purpose_ar: 'إنشاء جماليات السايبربانك',
    compatible_tools: ['Midjourney', 'Stable Diffusion', 'FLUX'],
    featured: true,
  },
  {
    title: 'Architectural Visualization',
    title_ar: 'تصور معماري',
    prompt_example: 'Modern minimalist architecture, luxury villa with infinity pool, floor-to-ceiling windows, natural wood and concrete, sunset lighting, architectural digest, 3D render, octane render, photorealistic',
    prompt_example_ar: 'عمارة حديثة بسيطة، فيلا فاخرة مع مسبح لا متناهي، نوافذ من الأرض للسقف، خشب طبيعي وخرسانة، إضاءة غروب، مجلة معمارية، رندر 3D، أوكتان رندر، واقعية فوتوغرافية',
    purpose: '3D architectural renders',
    purpose_ar: 'رندرات معمارية ثلاثية الأبعاد',
    compatible_tools: ['Midjourney', 'Stable Diffusion'],
    featured: false,
  },
  {
    title: 'Food Photography Style',
    title_ar: 'تصوير الطعام',
    prompt_example: 'Professional food photography of [dish], appetizing presentation, soft natural lighting, shallow depth of field, rustic wooden table, garnish details, food magazine cover, 4k, mouth-watering',
    prompt_example_ar: 'تصوير طعام احترافي لـ [الطبق]، تقديم شهي، إضاءة طبيعية ناعمة، عمق مجال ضحل، طاولة خشبية ريفية، تفاصيل التزيين، غلاف مجلة طعام، 4k، يسيل اللعاب',
    purpose: 'Restaurant and food marketing images',
    purpose_ar: 'صور تسويقية للمطاعم والطعام',
    compatible_tools: ['Midjourney', 'DALL-E'],
    featured: false,
  },
  // ChatGPT Prompts
  {
    title: 'Expert Code Reviewer',
    title_ar: 'مراجع أكواد خبير',
    prompt_example: 'Act as an expert senior software developer. When I give you code, analyze it for: 1) Potential bugs and security issues, 2) Performance optimizations, 3) Code style improvements. Provide specific line-by-line suggestions with code examples. Format your response with clear sections.',
    prompt_example_ar: 'تصرف كمطور برمجيات خبير ورفيع المستوى. عندما أعطيك كوداً، حلله من حيث: 1) الأخطاء المحتملة ومشاكل الأمان، 2) تحسينات الأداء، 3) تحسينات أسلوب الكود. قدم اقتراحات محددة لكل سطر مع أمثلة كود. نسق ردك بأقسام واضحة.',
    purpose: 'Code review and optimization',
    purpose_ar: 'مراجعة وتحسين الأكواد',
    compatible_tools: ['ChatGPT', 'Claude', 'Gemini'],
    featured: true,
  },
  {
    title: 'Creative Writing Coach',
    title_ar: 'مدرب الكتابة الإبداعية',
    prompt_example: 'You are an award-winning author and writing coach. Help me write a [genre] story with: compelling characters, vivid descriptions, engaging dialogue, and unexpected plot twists. Start by asking about the setting, main character, and core conflict. Then guide me through the story structure.',
    prompt_example_ar: 'أنت مؤلف حائز على جوائز ومدرب كتابة. ساعدني في كتابة قصة [النوع] مع: شخصيات جذابة، أوصاف حية، حوار مشوق، وتطورات غير متوقعة. ابدأ بالسؤال عن المكان، الشخصية الرئيسية، والصراع الأساسي. ثم أرشدني خلال بنية القصة.',
    purpose: 'Creative storytelling assistance',
    purpose_ar: 'مساعدة الكتابة الإبداعية',
    compatible_tools: ['ChatGPT', 'Claude'],
    featured: false,
  },
  {
    title: 'Marketing Copywriter Pro',
    title_ar: 'كاتب إعلانات محترف',
    prompt_example: 'Act as an expert copywriter with 20 years of experience. Create compelling marketing copy for [product/service] that: hooks attention in the first line, addresses pain points, highlights unique benefits, includes social proof elements, and ends with a strong call-to-action. Target audience: [audience].',
    prompt_example_ar: 'تصرف ككاتب إعلانات خبير مع 20 عاماً من الخبرة. أنشئ نصاً تسويقياً جذاباً لـ [المنتج/الخدمة] يتضمن: جذب الانتباه من السطر الأول، معالجة نقاط الألم، إبراز الفوائد الفريدة، تضمين عناصر الإثبات الاجتماعي، وينتهي بدعوة قوية للعمل. الجمهور المستهدف: [الجمهور].',
    purpose: 'Marketing and advertising copy',
    purpose_ar: 'كتابة النصوص التسويقية والإعلانية',
    compatible_tools: ['ChatGPT', 'Claude', 'Gemini'],
    featured: true,
  },
  {
    title: 'Steampunk Machine Design',
    title_ar: 'تصميم آلة ستيمبانك',
    prompt_example: 'Intricate steampunk mechanical device, brass gears and copper pipes, Victorian era aesthetics, detailed clockwork mechanisms, warm ambient lighting, museum quality artifact, technical illustration, highly detailed render',
    prompt_example_ar: 'جهاز ميكانيكي ستيمبانك معقد، تروس نحاسية وأنابيب نحاس، جماليات العصر الفيكتوري، آليات ساعاتية مفصلة، إضاءة محيطة دافئة، قطعة أثرية بجودة المتاحف، رسم تقني، رندر عالي التفاصيل',
    purpose: 'Steampunk style art generation',
    purpose_ar: 'إنشاء فن بأسلوب ستيمبانك',
    compatible_tools: ['Midjourney', 'Stable Diffusion'],
    featured: false,
  },
  {
    title: 'Watercolor Nature Scene',
    title_ar: 'مشهد طبيعي بالألوان المائية',
    prompt_example: 'Delicate watercolor painting of [nature scene], soft pastel colors, flowing brushstrokes, gentle color bleeding, artistic paper texture, traditional Japanese watercolor style, peaceful atmosphere, museum quality art',
    prompt_example_ar: 'لوحة ألوان مائية رقيقة لـ [مشهد طبيعي]، ألوان باستيل ناعمة، ضربات فرشاة انسيابية، تدرج لوني لطيف، ملمس ورق فني، أسلوب ألوان مائية ياباني تقليدي، أجواء هادئة، فن بجودة المتاحف',
    purpose: 'Watercolor art style generation',
    purpose_ar: 'إنشاء فن بأسلوب الألوان المائية',
    compatible_tools: ['Midjourney', 'DALL-E'],
    featured: false,
  },
  {
    title: 'Horror Dark Atmosphere',
    title_ar: 'أجواء رعب مظلمة',
    prompt_example: 'Dark horror scene, abandoned [location], eerie fog, dim moonlight, ominous shadows, gothic architecture, unsettling atmosphere, horror movie aesthetic, cinematic lighting, ultra detailed, creepy ambiance',
    prompt_example_ar: 'مشهد رعب مظلم، [موقع] مهجور، ضباب مخيف، ضوء قمر خافت، ظلال مشؤومة، عمارة قوطية، أجواء مقلقة، جمالية أفلام الرعب، إضاءة سينمائية، تفاصيل فائقة، أجواء مرعبة',
    purpose: 'Horror and dark themed art',
    purpose_ar: 'فن الرعب والأجواء المظلمة',
    compatible_tools: ['Midjourney', 'Stable Diffusion'],
    featured: false,
  },
  {
    title: 'Business Strategy Consultant',
    title_ar: 'مستشار استراتيجية أعمال',
    prompt_example: 'Act as a McKinsey senior consultant. Analyze my business [describe business] and provide: 1) SWOT analysis, 2) Market positioning strategy, 3) Competitive advantages to develop, 4) Growth opportunities, 5) Risk mitigation strategies. Use frameworks like Porter Five Forces and Blue Ocean Strategy.',
    prompt_example_ar: 'تصرف كاستشاري أعمال رفيع المستوى من ماكنزي. حلل عملي [صف العمل] وقدم: 1) تحليل SWOT، 2) استراتيجية التموضع في السوق، 3) المزايا التنافسية للتطوير، 4) فرص النمو، 5) استراتيجيات تخفيف المخاطر. استخدم أطر مثل قوى بورتر الخمس واستراتيجية المحيط الأزرق.',
    purpose: 'Business strategy and analysis',
    purpose_ar: 'استراتيجية وتحليل الأعمال',
    compatible_tools: ['ChatGPT', 'Claude', 'Gemini'],
    featured: true,
  },
  {
    title: 'UI/UX Design Expert',
    title_ar: 'خبير تصميم واجهات',
    prompt_example: 'Act as a senior UI/UX designer from Google. Review my [app/website] design and provide: 1) Usability issues, 2) Visual hierarchy improvements, 3) Accessibility concerns, 4) User flow optimizations, 5) Modern design trend suggestions. Focus on mobile-first approach and conversion optimization.',
    prompt_example_ar: 'تصرف كمصمم UI/UX رفيع المستوى من جوجل. راجع تصميم [تطبيقي/موقعي] وقدم: 1) مشاكل قابلية الاستخدام، 2) تحسينات التسلسل البصري، 3) مخاوف إمكانية الوصول، 4) تحسينات تدفق المستخدم، 5) اقتراحات اتجاهات التصميم الحديثة. ركز على نهج الجوال أولاً وتحسين التحويل.',
    purpose: 'UI/UX design review and improvement',
    purpose_ar: 'مراجعة وتحسين تصميم الواجهات',
    compatible_tools: ['ChatGPT', 'Claude'],
    featured: false,
  },
  {
    title: 'Social Media Content Creator',
    title_ar: 'منشئ محتوى سوشيال ميديا',
    prompt_example: 'Act as a viral social media expert. Create a 30-day content calendar for [platform] targeting [audience]. Include: hook ideas, post formats (carousel, reels, stories), hashtag strategies, best posting times, engagement tactics, and trending topics to leverage. Focus on building authentic community.',
    prompt_example_ar: 'تصرف كخبير سوشيال ميديا متخصص في المحتوى الفيروسي. أنشئ تقويم محتوى لـ 30 يوماً لـ [المنصة] يستهدف [الجمهور]. تضمن: أفكار الجذب، أشكال المنشورات (كاروسيل، ريلز، ستوريز)، استراتيجيات الهاشتاغ، أفضل أوقات النشر، تكتيكات التفاعل، والمواضيع الرائجة للاستفادة منها. ركز على بناء مجتمع أصيل.',
    purpose: 'Social media strategy and content',
    purpose_ar: 'استراتيجية ومحتوى السوشيال ميديا',
    compatible_tools: ['ChatGPT', 'Claude', 'Gemini'],
    featured: false,
  },
  {
    title: 'Sci-Fi Space Environment',
    title_ar: 'بيئة فضائية خيال علمي',
    prompt_example: 'Breathtaking sci-fi space scene, massive space station orbiting [planet], nebula backdrop, starships in distance, realistic lighting from nearby star, volumetric cosmic dust, NASA quality render, cinematic composition, 8k ultra detailed',
    prompt_example_ar: 'مشهد فضائي خيال علمي مذهل، محطة فضائية ضخمة تدور حول [الكوكب]، خلفية سديمية، سفن فضائية في البعد، إضاءة واقعية من نجم قريب، غبار كوني حجمي، رندر بجودة ناسا، تكوين سينمائي، تفاصيل فائقة 8k',
    purpose: 'Sci-fi space art generation',
    purpose_ar: 'إنشاء فن الفضاء الخيال علمي',
    compatible_tools: ['Midjourney', 'Stable Diffusion', 'FLUX'],
    featured: true,
  },
  {
    title: 'Vintage Retro Poster',
    title_ar: 'ملصق ريترو عتيق',
    prompt_example: 'Vintage travel poster style, [destination/subject], bold flat colors, Art Deco typography, 1950s aesthetic, minimal gradients, nostalgic atmosphere, WPA poster style, printable poster design, clean vector lines',
    prompt_example_ar: 'أسلوب ملصق سفر عتيق، [الوجهة/الموضوع]، ألوان مسطحة جريئة، طباعة آرت ديكو، جمالية الخمسينات، تدرجات بسيطة، أجواء نوستالجية، أسلوب ملصق WPA، تصميم ملصق قابل للطباعة، خطوط فكتور نظيفة',
    purpose: 'Vintage poster and retro art',
    purpose_ar: 'ملصقات عتيقة وفن ريترو',
    compatible_tools: ['Midjourney', 'DALL-E'],
    featured: false,
  },
  {
    title: 'Resume and CV Optimizer',
    title_ar: 'محسّن السيرة الذاتية',
    prompt_example: 'Act as a professional career coach and ATS expert. Review and optimize my resume for [job title] position. Improve: 1) Action verbs and quantifiable achievements, 2) Keywords for ATS systems, 3) Professional summary, 4) Skills section organization, 5) Overall formatting. Make it stand out while being ATS-friendly.',
    prompt_example_ar: 'تصرف كمدرب مهني محترف وخبير في أنظمة ATS. راجع وحسّن سيرتي الذاتية لوظيفة [المسمى الوظيفي]. حسّن: 1) أفعال العمل والإنجازات القابلة للقياس، 2) الكلمات المفتاحية لأنظمة ATS، 3) الملخص المهني، 4) تنظيم قسم المهارات، 5) التنسيق العام. اجعلها مميزة مع كونها متوافقة مع ATS.',
    purpose: 'Resume optimization for job seekers',
    purpose_ar: 'تحسين السيرة الذاتية للباحثين عن عمل',
    compatible_tools: ['ChatGPT', 'Claude'],
    featured: false,
  },
  {
    title: 'Data Analysis Expert',
    title_ar: 'خبير تحليل البيانات',
    prompt_example: 'Act as a senior data scientist. Analyze this dataset [describe data] and provide: 1) Key insights and patterns, 2) Statistical summary, 3) Correlation analysis, 4) Visualization recommendations, 5) Predictive modeling suggestions, 6) Actionable business recommendations. Use Python/R code where helpful.',
    prompt_example_ar: 'تصرف كعالم بيانات رفيع المستوى. حلل مجموعة البيانات هذه [صف البيانات] وقدم: 1) الرؤى والأنماط الرئيسية، 2) ملخص إحصائي، 3) تحليل الارتباط، 4) توصيات التصور البصري، 5) اقتراحات النمذجة التنبؤية، 6) توصيات عمل قابلة للتنفيذ. استخدم كود Python/R حيث يكون مفيداً.',
    purpose: 'Data analysis and insights',
    purpose_ar: 'تحليل البيانات واستخراج الرؤى',
    compatible_tools: ['ChatGPT', 'Claude', 'Gemini'],
    featured: false,
  },
  {
    title: 'FLUX Photorealistic Portrait',
    title_ar: 'بورتريه واقعي FLUX',
    prompt_example: 'Ultra photorealistic portrait of [subject], natural skin texture, perfect lighting, studio photography, sharp focus on eyes, soft bokeh background, professional headshot, 8k resolution, FLUX model style',
    prompt_example_ar: 'بورتريه فائق الواقعية لـ [الموضوع]، ملمس جلد طبيعي، إضاءة مثالية، تصوير استوديو، تركيز حاد على العيون، خلفية ضبابية ناعمة، صورة رأس احترافية، دقة 8k، أسلوب نموذج FLUX',
    purpose: 'FLUX model photorealistic images',
    purpose_ar: 'صور واقعية بنموذج FLUX',
    compatible_tools: ['FLUX', 'Midjourney'],
    featured: true,
  },
  {
    title: 'Leonardo AI Character Art',
    title_ar: 'فن شخصيات Leonardo AI',
    prompt_example: 'Detailed character design, [character description], dynamic action pose, elaborate costume design, fantasy RPG style, game art quality, full body view, detailed accessories, dramatic lighting, Leonardo AI enhanced',
    prompt_example_ar: 'تصميم شخصية مفصل، [وصف الشخصية]، وضعية حركة ديناميكية، تصميم أزياء معقد، أسلوب ألعاب الدور الخيالية، جودة فن الألعاب، عرض الجسم الكامل، إكسسوارات مفصلة، إضاءة درامية، محسّن بـ Leonardo AI',
    purpose: 'Game and fantasy character art',
    purpose_ar: 'فن شخصيات الألعاب والخيال',
    compatible_tools: ['Leonardo AI', 'Midjourney'],
    featured: false,
  },
  // VIDEO GENERATION PROMPTS
  {
    title: 'Cinematic Video Scene',
    title_ar: 'مشهد فيديو سينمائي',
    prompt_example: 'Cinematic drone shot flying through [location], golden hour lighting, smooth camera movement, 4K video quality, professional color grading, atmospheric fog, epic orchestral music vibe, movie trailer style',
    prompt_example_ar: 'لقطة درون سينمائية تحلق عبر [الموقع]، إضاءة الساعة الذهبية، حركة كاميرا سلسة، جودة فيديو 4K، تدريج ألوان احترافي، ضباب جوي، أجواء موسيقى أوركسترالية ملحمية، أسلوب تريلر أفلام',
    purpose: 'Cinematic video generation with Runway/Pika',
    purpose_ar: 'إنشاء فيديو سينمائي مع Runway/Pika',
    compatible_tools: ['Runway', 'Pika', 'Sora'],
    featured: true,
  },
  {
    title: 'Product Demo Video',
    title_ar: 'فيديو عرض منتج',
    prompt_example: 'Smooth 360-degree rotation of [product] on white background, studio lighting, professional product showcase, slow motion details, reflection on glossy surface, commercial advertisement quality, seamless loop',
    prompt_example_ar: 'دوران سلس 360 درجة لـ [المنتج] على خلفية بيضاء، إضاءة استوديو، عرض منتج احترافي، تفاصيل بالحركة البطيئة، انعكاس على سطح لامع، جودة إعلان تجاري، حلقة مستمرة',
    purpose: 'Product showcase videos for e-commerce',
    purpose_ar: 'فيديوهات عرض المنتجات للتجارة الإلكترونية',
    compatible_tools: ['Runway', 'Pika', 'HeyGen'],
    featured: false,
  },
  {
    title: 'Nature Documentary Shot',
    title_ar: 'لقطة وثائقية طبيعية',
    prompt_example: 'Wildlife documentary style, [animal] in natural habitat, slow motion movement, BBC Earth quality, shallow depth of field, golden sunlight, peaceful atmosphere, David Attenborough narration vibe',
    prompt_example_ar: 'أسلوب وثائقي الحياة البرية، [الحيوان] في موطنه الطبيعي، حركة بالحركة البطيئة، جودة BBC Earth، عمق مجال ضحل، ضوء شمس ذهبي، أجواء هادئة، نمط سرد ديفيد أتينبورو',
    purpose: 'Nature and wildlife video generation',
    purpose_ar: 'إنشاء فيديو الطبيعة والحياة البرية',
    compatible_tools: ['Runway', 'Pika', 'Sora'],
    featured: false,
  },
  {
    title: 'Animated Logo Reveal',
    title_ar: 'كشف لوغو متحرك',
    prompt_example: 'Elegant logo reveal animation, [company name] logo emerging from particles, smooth 3D transition, premium metallic texture, subtle light rays, professional corporate style, 5-second intro',
    prompt_example_ar: 'رسوم متحركة أنيقة لكشف اللوغو، لوغو [اسم الشركة] يظهر من الجزيئات، انتقال 3D سلس، ملمس معدني فاخر، أشعة ضوء خفية، أسلوب شركات احترافي، مقدمة 5 ثوانٍ',
    purpose: 'Brand logo animation and intros',
    purpose_ar: 'رسوم متحركة للوغو ومقدمات العلامات التجارية',
    compatible_tools: ['Runway', 'Pika', 'Luma AI'],
    featured: true,
  },
  {
    title: 'Social Media Reel',
    title_ar: 'ريل سوشيال ميديا',
    prompt_example: 'Trendy vertical video for Instagram/TikTok, [content description], fast-paced editing, dynamic transitions, vibrant colors, engaging hooks, 15-30 seconds, viral potential, mobile-optimized',
    prompt_example_ar: 'فيديو عمودي رائج لإنستغرام/تيك توك، [وصف المحتوى]، مونتاج سريع، انتقالات ديناميكية، ألوان نابضة، جذب انتباه فوري، 15-30 ثانية، إمكانية انتشار فيروسي، محسن للموبايل',
    purpose: 'Viral social media video content',
    purpose_ar: 'محتوى فيديو فيروسي للسوشيال ميديا',
    compatible_tools: ['Runway', 'Pika', 'CapCut'],
    featured: false,
  },
  {
    title: 'AI Avatar Presenter',
    title_ar: 'مقدم أفاتار ذكاء اصطناعي',
    prompt_example: 'Professional AI avatar presenting [topic], natural facial expressions, clear speech, business casual attire, neutral office background, educational content style, looking directly at camera, friendly tone',
    prompt_example_ar: 'أفاتار ذكاء اصطناعي محترف يقدم [الموضوع]، تعبيرات وجه طبيعية، كلام واضح، ملابس عمل غير رسمية، خلفية مكتب محايدة، أسلوب محتوى تعليمي، نظر مباشر للكاميرا، نبرة ودية',
    purpose: 'AI presenter videos for courses and marketing',
    purpose_ar: 'فيديوهات مقدم ذكاء اصطناعي للدورات والتسويق',
    compatible_tools: ['HeyGen', 'Synthesia', 'D-ID'],
    featured: true,
  },
  // MUSIC GENERATION PROMPTS
  {
    title: 'Cinematic Orchestral Score',
    title_ar: 'موسيقى أوركسترالية سينمائية',
    prompt_example: 'Epic cinematic orchestral music, rising crescendo, powerful brass section, dramatic strings, timpani drums, Hans Zimmer style, movie trailer tension, emotional climax, 120 BPM, 2 minutes',
    prompt_example_ar: 'موسيقى أوركسترالية سينمائية ملحمية، تصاعد متنامي، قسم نحاسيات قوي، وتريات درامية، طبول تيمباني، أسلوب هانز زيمر، توتر تريلر أفلام، ذروة عاطفية، 120 نبضة/دقيقة، دقيقتان',
    purpose: 'Film scores and trailer music',
    purpose_ar: 'موسيقى تصويرية وتريلرات الأفلام',
    compatible_tools: ['Suno', 'Udio', 'AIVA'],
    featured: true,
  },
  {
    title: 'Lo-Fi Study Beats',
    title_ar: 'بيتس لو-فاي للدراسة',
    prompt_example: 'Chill lo-fi hip hop beat, relaxing piano chords, vinyl crackle, mellow bass, soft drums, study music vibe, rainy day atmosphere, nostalgic feel, 85 BPM, seamless loop, 3 minutes',
    prompt_example_ar: 'بيت لو-فاي هيب هوب هادئ، أكوردات بيانو مريحة، صوت فينيل، بيس ناعم، درامز لطيفة، أجواء موسيقى دراسة، جو يوم ماطر، شعور نوستالجي، 85 نبضة/دقيقة، حلقة مستمرة، 3 دقائق',
    purpose: 'Background music for studying and focus',
    purpose_ar: 'موسيقى خلفية للدراسة والتركيز',
    compatible_tools: ['Suno', 'Udio', 'Mubert'],
    featured: false,
  },
  {
    title: 'Pop Song with Vocals',
    title_ar: 'أغنية بوب مع غناء',
    prompt_example: 'Catchy pop song, [theme/topic], upbeat tempo, female vocalist, memorable chorus hook, modern production, radio-friendly, verse-chorus-verse structure, 128 BPM, 3 minutes with lyrics about [topic]',
    prompt_example_ar: 'أغنية بوب جذابة، [الموضوع]، إيقاع سريع، مغنية أنثى، لحن كورس لا يُنسى، إنتاج حديث، مناسب للراديو، هيكل مقطع-كورس-مقطع، 128 نبضة/دقيقة، 3 دقائق مع كلمات عن [الموضوع]',
    purpose: 'Original pop music with AI vocals',
    purpose_ar: 'موسيقى بوب أصلية مع غناء ذكاء اصطناعي',
    compatible_tools: ['Suno', 'Udio'],
    featured: true,
  },
  {
    title: 'Corporate Background Music',
    title_ar: 'موسيقى خلفية للشركات',
    prompt_example: 'Professional corporate background music, inspiring and motivational, acoustic guitar, light percussion, positive vibes, business presentation style, clean production, 100 BPM, 2 minutes, royalty-free feel',
    prompt_example_ar: 'موسيقى خلفية احترافية للشركات، ملهمة ومحفزة، جيتار أكوستيك، إيقاع خفيف، أجواء إيجابية، أسلوب عروض الأعمال، إنتاج نظيف، 100 نبضة/دقيقة، دقيقتان، شعور بدون حقوق ملكية',
    purpose: 'Business presentations and corporate videos',
    purpose_ar: 'عروض الأعمال وفيديوهات الشركات',
    compatible_tools: ['Suno', 'Udio', 'AIVA', 'Mubert'],
    featured: false,
  },
  {
    title: 'Electronic Dance Music',
    title_ar: 'موسيقى رقص إلكترونية',
    prompt_example: 'Energetic EDM track, powerful drop, synthesizer leads, punchy kick drums, building tension, festival anthem vibe, 128 BPM, progressive house style, 4-minute club mix',
    prompt_example_ar: 'مقطع EDM نشيط، دروب قوي، سينثسايزر رئيسي، كيك درامز قوي، بناء توتر، أجواء أنشودة مهرجانات، 128 نبضة/دقيقة، أسلوب بروغريسيف هاوس، ميكس نادي 4 دقائق',
    purpose: 'Dance and club music production',
    purpose_ar: 'إنتاج موسيقى الرقص والأندية',
    compatible_tools: ['Suno', 'Udio'],
    featured: false,
  },
  {
    title: 'Arabic Oriental Music',
    title_ar: 'موسيقى شرقية عربية',
    prompt_example: 'Traditional Arabic oriental music, oud and qanun, maqam hijaz scale, rhythmic tabla, emotional melody, Middle Eastern wedding celebration, authentic instruments, 4 minutes, festive atmosphere',
    prompt_example_ar: 'موسيقى شرقية عربية تقليدية، عود وقانون، مقام حجاز، طبلة إيقاعية، لحن عاطفي، احتفال زفاف شرق أوسطي، آلات أصيلة، 4 دقائق، أجواء احتفالية',
    purpose: 'Arabic and Middle Eastern music',
    purpose_ar: 'موسيقى عربية وشرق أوسطية',
    compatible_tools: ['Suno', 'Udio'],
    featured: true,
  },
  // 3D GENERATION PROMPTS
  {
    title: '3D Character Model',
    title_ar: 'نموذج شخصية 3D',
    prompt_example: '3D character model of [character description], T-pose, clean topology, game-ready mesh, PBR textures, stylized proportions, turnaround view, Blender/Maya compatible, rigging-ready',
    prompt_example_ar: 'نموذج شخصية 3D لـ [وصف الشخصية]، وضعية T، توبولوجي نظيف، ميش جاهز للألعاب، خرائط PBR، نسب منمقة، عرض دوراني، متوافق مع Blender/Maya، جاهز للريغنغ',
    purpose: '3D game and animation character creation',
    purpose_ar: 'إنشاء شخصيات 3D للألعاب والرسوم المتحركة',
    compatible_tools: ['Meshy', 'Tripo3D', 'Luma AI'],
    featured: true,
  },
  {
    title: '3D Product Visualization',
    title_ar: 'تصور منتج 3D',
    prompt_example: '3D product render of [product], photorealistic materials, studio lighting setup, high-poly detail, glossy/matte surface options, multiple angle views, e-commerce ready, white background',
    prompt_example_ar: 'رندر منتج 3D لـ [المنتج]، مواد واقعية فوتوغرافياً، إعداد إضاءة استوديو، تفاصيل عالية البولي، خيارات سطح لامع/مطفي، زوايا متعددة، جاهز للتجارة الإلكترونية، خلفية بيضاء',
    purpose: 'E-commerce 3D product renders',
    purpose_ar: 'رندرات منتجات 3D للتجارة الإلكترونية',
    compatible_tools: ['Meshy', 'Tripo3D', 'Spline'],
    featured: false,
  },
  {
    title: '3D Environment Scene',
    title_ar: 'مشهد بيئة 3D',
    prompt_example: '3D environment scene of [location], modular assets, optimized for real-time rendering, atmospheric lighting, volumetric effects, game engine compatible, stylized/realistic art style',
    prompt_example_ar: 'مشهد بيئة 3D لـ [الموقع]، أصول معيارية، محسن للرندر في الوقت الحقيقي، إضاءة جوية، تأثيرات حجمية، متوافق مع محركات الألعاب، أسلوب فني منمق/واقعي',
    purpose: '3D game environments and virtual worlds',
    purpose_ar: 'بيئات ألعاب 3D وعوالم افتراضية',
    compatible_tools: ['Meshy', 'Luma AI', 'Blockade Labs'],
    featured: false,
  },
  {
    title: '3D Architectural Model',
    title_ar: 'نموذج معماري 3D',
    prompt_example: '3D architectural visualization of [building type], modern design, realistic materials, interior/exterior views, natural daylight simulation, landscaping included, presentation-ready render',
    prompt_example_ar: 'تصور معماري 3D لـ [نوع المبنى]، تصميم حديث، مواد واقعية، مناظر داخلية/خارجية، محاكاة ضوء النهار الطبيعي، تنسيق حدائق مضمن، رندر جاهز للعرض',
    purpose: 'Architectural 3D visualization',
    purpose_ar: 'تصور معماري ثلاثي الأبعاد',
    compatible_tools: ['Meshy', 'Tripo3D', 'Spline'],
    featured: true,
  },
  {
    title: '3D Object from Image',
    title_ar: 'كائن 3D من صورة',
    prompt_example: 'Convert this 2D image to 3D model, maintain original proportions, add depth and volume, clean mesh topology, suitable for 3D printing, textured surfaces, multiple export formats',
    prompt_example_ar: 'تحويل هذه الصورة 2D إلى نموذج 3D، الحفاظ على النسب الأصلية، إضافة عمق وحجم، توبولوجي ميش نظيف، مناسب للطباعة 3D، أسطح مخرجة، تصدير بصيغ متعددة',
    purpose: 'Image to 3D model conversion',
    purpose_ar: 'تحويل الصور إلى نماذج 3D',
    compatible_tools: ['Meshy', 'Tripo3D', 'Luma AI', 'CSM AI'],
    featured: false,
  },
  {
    title: '3D Animated Asset',
    title_ar: 'أصل 3D متحرك',
    prompt_example: '3D animated model of [object/character], idle animation loop, smooth keyframes, 30fps, game-ready, Mixamo compatible skeleton, FBX export, seamless loop animation',
    prompt_example_ar: 'نموذج 3D متحرك لـ [الكائن/الشخصية]، حلقة رسوم متحركة خاملة، إطارات مفتاحية سلسة، 30 إطار/ثانية، جاهز للألعاب، هيكل عظمي متوافق مع Mixamo، تصدير FBX، رسوم متحركة حلقية',
    purpose: 'Animated 3D assets for games and apps',
    purpose_ar: 'أصول 3D متحركة للألعاب والتطبيقات',
    compatible_tools: ['Meshy', 'Luma AI', 'Kaedim'],
    featured: false,
  },
];

async function processPrompts(supabase: any) {
  console.log('Starting PromptHero prompts import...');
  let totalInserted = 0;
  let totalSkipped = 0;

  for (const prompt of PROMPTHERO_PROMPTS) {
    try {
      // Check if prompt already exists
      const { data: existing } = await supabase
        .from('engineering_prompts')
        .select('id')
        .eq('title', prompt.title)
        .eq('category', 'Prompt Hero')
        .maybeSingle();

      if (!existing) {
        const { error } = await supabase
          .from('engineering_prompts')
          .insert({
            ...prompt,
            category: 'Prompt Hero',
            published: true,
            supported_languages: ['English', 'العربية'],
          });

        if (error) {
          console.error('Insert error:', error);
        } else {
          totalInserted++;
          console.log(`Inserted: ${prompt.title}`);
        }
      } else {
        totalSkipped++;
        console.log(`Skipped (exists): ${prompt.title}`);
      }
    } catch (error) {
      console.error(`Error processing ${prompt.title}:`, error);
    }
  }

  console.log(`Import complete. Inserted: ${totalInserted}, Skipped: ${totalSkipped}`);
  return { inserted: totalInserted, skipped: totalSkipped };
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Process prompts in background
    const result = await processPrompts(supabase);

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: `PromptHero prompts imported successfully. Inserted: ${result.inserted}, Skipped: ${result.skipped}`,
        ...result
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error: any) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});