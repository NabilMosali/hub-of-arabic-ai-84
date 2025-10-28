import React, { createContext, useContext, useState, useEffect } from 'react';

export type Language = 'ar' | 'en';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  isRTL: boolean;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// Translation dictionary
const translations = {
  en: {
    // Navigation
    'nav.home': 'Home',
    'nav.blog': 'Blog',
    'nav.tools': 'AI Tools',
    'nav.courses': 'Training Courses',
    'nav.automation': 'Automation',
    'nav.aiAgents': 'AI Agents',
    'nav.services': 'Our Services',
    'nav.news': 'AI News',
    'nav.videos': 'Video Hub',
    'nav.models': 'AI Models',
    'nav.agents': 'Intelligent Agents',
    'nav.about': 'About Us',
    'nav.gallery': 'Photo Gallery',
    'nav.videoCenter': 'Video Center',
    'nav.contact': 'Contact',
    'nav.join': 'Join Us',
    'nav.login': 'Login',
    'nav.logout': 'Logout',
    'nav.dashboard': 'Dashboard',
    
    // Hero Section
    'hero.welcome': 'Welcome to AI HUB',
    'hero.tagline': 'The Leading AI Hub in Yemen',
    'hero.title': 'Welcome to AI HUB',
    'hero.subtitle': 'Your Gateway to Artificial Intelligence in Arabic & English',
    'hero.description': 'Discover the latest AI tools, models, and resources. From tutorials to advanced implementations, we make AI accessible to the Arabic-speaking community.',
    'hero.cta.tools': 'Explore AI Tools',
    'hero.cta.learn': 'Learn More',
    
    // Index Page
    'index.featuredTools': 'Featured AI Tools',
    'index.featuredToolsDesc': 'Discover the best AI tools carefully selected to enhance your productivity and creativity',
    'index.viewAllTools': 'View All Tools',
    'index.exploreMore': 'Explore More',
    'index.exploreMoreDesc': 'Browse our different sections to find everything you need in the world of AI',
    'index.aiNews': 'AI News',
    'index.aiNewsDesc': 'Latest developments and updates',
    'index.blog': 'Blog',
    'index.blogDesc': 'Expert articles and tutorials',
    'index.videoHub': 'Video Hub',
    'index.videoHubDesc': 'Educational videos in Arabic',
    'index.aiModels': 'AI Models',
    'index.aiModelsDesc': 'Discover and try different models',
    'index.aiCenterNews': 'AI Center News',
    'index.aiCenterNewsDesc': 'Latest news and developments from our center',
    'index.vision': 'Vision',
    'index.visionText': 'To be a leading force in shaping the future of AI in the Arab world by empowering individuals and institutions to harness its potential for positive change.',
    'index.mission': 'Mission',
    'index.missionText': 'Committed to delivering innovative and customized AI solutions that address real challenges. Our mission includes:',
    'index.missionPoint1': 'Design and develop advanced AI applications',
    'index.missionPoint2': 'Provide specialized AI consulting services',
    'index.missionPoint3': 'Deliver AI training programs',
    'index.missionPoint4': 'Promote responsible AI development',
    'index.trainingCourses': 'Training Courses',
    'index.trainingCoursesDesc': 'Develop your AI skills with our specialized training courses',
    'index.viewAllCourses': 'View All Courses',
    'index.trainingGallery': 'Training Gallery',
    'index.trainingGalleryDesc': 'Moments from our training courses and achievements of our trainees',
    'index.viewGallery': 'View Gallery',
    
    // About Page
    'about.title': 'About AI HUB',
    'about.subtitle': 'A comprehensive AI platform in Arabic, bringing together the best tools, resources, and educational content to make AI technologies accessible to everyone',
    'about.aiTools': 'AI Tools',
    'about.users': 'Users',
    'about.articles': 'Articles',
    'about.models': 'AI Models',
    'about.visionMission': 'Our Vision & Mission',
    'about.visionMissionDesc': 'We believe in the power of AI to improve people\'s lives and strive to make these technologies accessible to the Arabic community',
    'about.vision': 'Vision',
    'about.visionText': 'To be the premier Arabic reference for AI content, making these technologies accessible and understandable to everyone in the Arab region.',
    'about.mission': 'Mission',
    'about.missionText': 'We aim to bridge the gap between rapid AI developments and the Arabic community by providing high-quality content and useful tools.',
    'about.values': 'Values',
    'about.valuesText': 'We believe in transparency, quality, and continuous learning. We strive to build a collaborative community that shares knowledge and develops AI skills.',
    'about.team': 'Our Team',
    'about.teamDesc': 'A team of experts and enthusiasts for AI technologies',
    'about.founder': 'Founder & CEO',
    'about.founderDesc': 'AI expert and tech entrepreneur, passionate about spreading technical knowledge in the Arab region.',
    'about.engineer': 'Software Engineer',
    'about.engineerDesc': 'Software engineer specializing in developing systems and applications, with experience in building innovative solutions that enhance efficiency and performance.',
    'about.designer': 'Graphic Designer',
    'about.designerDesc': 'Creative designer specializing in visual identity and digital design, combining art and technology to create innovative designs.',
    'about.assistant': 'Administrative Assistant',
    'about.assistantDesc': 'Professional administrative assistant with excellent organizational skills and the ability to efficiently manage multiple tasks.',
    'about.story': 'Our Story',
    'about.storyP1': 'The idea for AI HUB was born from the urgent need to bridge the gap between rapid developments in artificial intelligence and available Arabic content. We noticed that most resources, tools, and explanations related to AI were only available in English, creating a barrier for many Arabic speakers.',
    'about.storyP2': 'We started with a clear goal: to create a comprehensive platform that brings together the best AI tools, provides high-quality educational content, and offers detailed explanations of modern models and technologies - all in Arabic and in an understandable and simplified way.',
    'about.storyP3': 'Today, we are proud that AI HUB has become the premier reference for Arabic content in the field of artificial intelligence, serving thousands of users from across the Arab region, from beginners taking their first steps in this field to professionals looking for the latest tools and technologies.',
    'about.joinOurJourney': 'Join Our Journey',
    'about.joinDesc': 'Are you interested in AI? Join our community and be part of the future',
    'about.joinUs': 'Join Us',
    'about.contactUs': 'Contact Us',
    
    // Services Page
    'services.title': 'AI Center Consulting Services',
    'services.subtitle': 'AI HUB provides AI technology consulting services to improve your company\'s performance and enhance its scalability and competitiveness through the latest AI technologies, from strategy development to professional solution implementation.',
    'services.getConsultation': 'Get Consultation',
    'services.whatWeOffer': 'What We Offer:',
    'services.requestService': 'Request This Service',
    'services.readyToTransform': 'Ready to Transform Your Organization with AI?',
    'services.readyDesc': 'Start your journey towards an intelligent future with our specialized expert team',
    'services.contactToday': 'Contact Us Today',
    'services.learnMore': 'Learn More About Us',
    
    // Footer
    'footer.description': 'Your comprehensive platform for AI tools and resources in Arabic & English',
    'footer.aiTools': 'AI Tools',
    'footer.writingTools': 'Writing Tools',
    'footer.imageGeneration': 'Image Generation',
    'footer.videoTools': 'Video Tools',
    'footer.codeAssistants': 'Code Assistants',
    'footer.resources': 'Resources',
    'footer.community': 'Community',
    'footer.legal': 'Legal',
    'footer.contributors': 'Contributors',
    'footer.privacy': 'Privacy Policy',
    'footer.terms': 'Terms of Service',
    'footer.cookies': 'Cookie Policy',
    'footer.disclaimer': 'Disclaimer',
    'footer.allRights': 'All rights reserved',
    'footer.designDev': 'Design & Development: AI HUB',
    'footer.founder': 'Founder: Nabil Mosali',
    'footer.location': 'Yemen - Sana\'a',
    
    // Tools Section
    'tools.title': 'AI Tools Directory',
    'tools.description': 'Comprehensive collection of AI tools and platforms',
    'tools.search.placeholder': 'Search for AI tools...',
    'tools.filter.category': 'Category',
    'tools.filter.pricing': 'Pricing',
    'tools.filter.language': 'Language Support',
    'tools.filter.all': 'All',
    'tools.filter.free': 'Free',
    'tools.filter.paid': 'Paid',
    'tools.filter.freemium': 'Freemium',
    'tools.badge.free': 'Free',
    'tools.badge.paid': 'Paid',
    'tools.badge.arabic': 'Arabic Support',
    'tools.button.visit': 'Visit Tool',
    'tools.button.details': 'More Details',
    
    // Categories
    'category.writing': 'Writing & Text',
    'category.image': 'Image Generation',
    'category.video': 'Video & Animation',
    'category.code': 'Code & Development',
    'category.productivity': 'Productivity',
    'category.analysis': 'Data Analysis',
    'category.chatbot': 'Chatbots',
    'category.marketing': 'Marketing',
    
    // Announcement
    'announcement.badge': '🎉 New Launch',
    'announcement.title': 'Welcome to AI HUB!',
    'announcement.intro': 'I am pleased to announce the launch of my new platform: <strong>AI HUB</strong> — The AI Training and Consulting Center.',
    'announcement.story': 'The idea started from a simple discussion with a friend, with the motivation: "Why isn\'t there an Arabic website that organizes AI tools in a structured and easy way?" And from here the spark ignited 💡. A platform designed to be your practical guide to using AI tools in your daily life and work, in a clear and simple manner.',
    'announcement.feature1': '✅ Explanations of the best AI tools and how to use them',
    'announcement.feature2': '✅ Updates and news from reliable sources',
    'announcement.feature3': '✅ Practical applications in marketing, entrepreneurship, and productivity',
    'announcement.feature4': '✅ My experiences in consulting and projects',
    'announcement.feature5': '✅ Educational videos and short workshops',
    'announcement.goal': '💡 Our goal: We help you save time and effort, and get the most out of AI tools.',
    'announcement.emailButton': 'Contact via Email',
    'announcement.phoneButton': 'Direct Call',
    'announcement.imageAlt': 'Nabil Mosali - Founder of AI HUB',
    
    // Common
    'common.loading': 'Loading...',
    'common.error': 'An error occurred',
    'common.search': 'Search',
    'common.filter': 'Filter',
    'common.sort': 'Sort',
    'common.clear': 'Clear',
    'common.submit': 'Submit',
    'common.cancel': 'Cancel',
    'common.save': 'Save',
    'common.edit': 'Edit',
    'common.delete': 'Delete',
    'common.view': 'View',
    'common.share': 'Share',
    'common.copy': 'Copy',
    'common.download': 'Download',
    'common.available': 'Available',
  },
  ar: {
    // Navigation
    'nav.home': 'الرئيسية',
    'nav.blog': 'المدونة',
    'nav.tools': 'أدوات الذكاء الاصطناعي',
    'nav.courses': 'الدورات التدريبية',
    'nav.automation': 'الأتمتة',
    'nav.aiAgents': 'وكلاء الذكاء الاصطناعي',
    'nav.services': 'خدماتنا',
    'nav.news': 'أخبار الذكاء الاصطناعي',
    'nav.videos': 'مركز الفيديو',
    'nav.models': 'نماذج الذكاء الاصطناعي',
    'nav.agents': 'الوكلاء الذكيين',
    'nav.about': 'من نحن',
    'nav.gallery': 'معرض الصور',
    'nav.videoCenter': 'مركز الفيديو',
    'nav.contact': 'اتصل بنا',
    'nav.join': 'انضم إلينا',
    'nav.login': 'دخول',
    'nav.logout': 'خروج',
    'nav.dashboard': 'لوحة التحكم',
    
    // Hero Section
    'hero.welcome': 'مرحباً بكم في AI HUB',
    'hero.tagline': 'منصة الذكاء الاصطناعي الأولى عربياً',
    'hero.title': 'مرحباً بكم في AI HUB',
    'hero.subtitle': 'بوابتكم إلى عالم الذكاء الاصطناعي بالعربية والإنجليزية',
    'hero.description': 'اكتشف أحدث أدوات ونماذج الذكاء الاصطناعي والموارد. من البرامج التعليمية إلى التطبيقات المتقدمة، نجعل الذكاء الاصطناعي في متناول المجتمع الناطق بالعربية.',
    'hero.cta.tools': 'استكشف أدوات الذكاء الاصطناعي',
    'hero.cta.learn': 'تعلم المزيد',
    
    // Index Page
    'index.featuredTools': 'الأدوات المميزة',
    'index.featuredToolsDesc': 'اكتشف أفضل أدوات الذكاء الاصطناعي المختارة بعناية لتحسين إنتاجيتك وإبداعك',
    'index.viewAllTools': 'عرض جميع الأدوات',
    'index.exploreMore': 'استكشف المزيد',
    'index.exploreMoreDesc': 'تصفح أقسامنا المختلفة لتجد كل ما تحتاجه في عالم الذكاء الاصطناعي',
    'index.aiNews': 'أخبار الذكاء الاصطناعي',
    'index.aiNewsDesc': 'آخر التطورات والأخبار',
    'index.blog': 'المدونة',
    'index.blogDesc': 'مقالات ودروس متخصصة',
    'index.videoHub': 'مركز الفيديو',
    'index.videoHubDesc': 'فيديوهات تعليمية باللغة العربية',
    'index.aiModels': 'نماذج الذكاء الاصطناعي',
    'index.aiModelsDesc': 'اكتشف وجرب النماذج المختلفة',
    'index.aiCenterNews': 'أخبار مركز الذكاء الاصطناعي',
    'index.aiCenterNewsDesc': 'آخر الأخبار والتطورات من مركزنا',
    'index.vision': 'الرؤيـــة',
    'index.visionText': 'أن نكون قوة رائدة في تشكيل مستقبل الذكاء الاصطناعي في الوطن العربي من خلال تمكين الأفراد والمؤسسات على الاستفادة من إمكاناته في إحداث تغيير إيجابي.',
    'index.mission': 'الرســـالة',
    'index.missionText': 'ملتزمون بتقديم حلول ذكاء اصطناعي مبتكرة ومخصصة تتناول التحديات الواقعية. تتمثل مهمتنا في:',
    'index.missionPoint1': 'تصميم وتطوير تطبيقات ذكاء اصطناعي متطورة',
    'index.missionPoint2': 'تقديم خدمات استشارية متخصصة في مجال الذكاء الاصطناعي',
    'index.missionPoint3': 'تقديم برامج تدريبية في الذكاء الاصطناعي',
    'index.missionPoint4': 'تعزيز تطوير الذكاء الاصطناعي المسؤول',
    'index.trainingCourses': 'الدورات التدريبية',
    'index.trainingCoursesDesc': 'طور مهاراتك في الذكاء الاصطناعي مع دوراتنا التدريبية المتخصصة',
    'index.viewAllCourses': 'عرض جميع الدورات',
    'index.trainingGallery': 'معرض الدورات التدريبية',
    'index.trainingGalleryDesc': 'لحظات من دوراتنا التدريبية وإنجازات متدربينا',
    'index.viewGallery': 'عرض المعرض',
    
    // About Page
    'about.title': 'من نحن',
    'about.subtitle': 'منصة شاملة للذكاء الاصطناعي باللغة العربية، نجمع أفضل الأدوات والموارد والمحتوى التعليمي لنجعل تقنيات الذكاء الاصطناعي في متناول الجميع',
    'about.aiTools': 'أداة ذكية',
    'about.users': 'مستخدم',
    'about.articles': 'مقال ودرس',
    'about.models': 'نموذج ذكي',
    'about.visionMission': 'رؤيتنا ومهمتنا',
    'about.visionMissionDesc': 'نؤمن بقوة الذكاء الاصطناعي في تحسين حياة الناس ونسعى لجعل هذه التقنيات متاحة للمجتمع العربي',
    'about.vision': 'الرؤية',
    'about.visionText': 'أن نكون المرجع الأول للمحتوى العربي في مجال الذكاء الاصطناعي، ونجعل هذه التقنيات متاحة ومفهومة للجميع في المنطقة العربية.',
    'about.mission': 'المهمة',
    'about.missionText': 'نهدف إلى سد الفجوة بين التطورات السريعة في الذكاء الاصطناعي والمجتمع العربي من خلال توفير محتوى عالي الجودة وأدوات مفيدة.',
    'about.values': 'القيم',
    'about.valuesText': 'نؤمن بالشفافية والجودة والتعلم المستمر. نسعى لبناء مجتمع متعاون يشارك المعرفة ويطور مهاراته في الذكاء الاصطناعي.',
    'about.team': 'فريق العمل',
    'about.teamDesc': 'فريق من الخبراء والمتحمسين لتقنيات الذكاء الاصطناعي',
    'about.founder': 'المؤسس والرئيس التنفيذي',
    'about.founderDesc': 'خبير في الذكاء الاصطناعي وريادة الأعمال التقنية، يسعى لنشر المعرفة التقنية في المنطقة العربية.',
    'about.engineer': 'مطور برمجيات',
    'about.engineerDesc': 'مهندسة برمجيات متخصصة في تطوير الأنظمة والتطبيقات، تمتلك خبرة في بناء حلول تقنية مبتكرة تعزز الكفاءة والأداء.',
    'about.designer': 'مصممة جرافيك',
    'about.designerDesc': 'مصممة مبدعة متخصصة في تصميم الهوية البصرية والتصميم الرقمي، تجمع بين الفن والتقنية لإنشاء تصاميم مبتكرة.',
    'about.assistant': 'مساعدة إدارية',
    'about.assistantDesc': 'مساعدة إدارية محترفة تتميز بمهارات تنظيمية عالية وقدرة على إدارة المهام المتعددة بكفاءة.',
    'about.story': 'قصتنا',
    'about.storyP1': 'بدأت فكرة AI HUB من الحاجة الملحة لجسر الفجوة بين التطورات السريعة في مجال الذكاء الاصطناعي والمحتوى العربي المتاح. لاحظنا أن معظم الموارد والأدوات والشروحات المتعلقة بالذكاء الاصطناعي متوفرة باللغة الإنجليزية فقط، مما يشكل حاجزاً أمام الكثير من المتحدثين بالعربية.',
    'about.storyP2': 'انطلقنا بهدف واضح: إنشاء منصة شاملة تجمع أفضل أدوات الذكاء الاصطناعي، وتوفر محتوى تعليمي عالي الجودة، وتقدم شروحات مفصلة للنماذج والتقنيات الحديثة - كل ذلك باللغة العربية وبطريقة مفهومة ومبسطة.',
    'about.storyP3': 'اليوم، نفخر بأن AI HUB أصبحت المرجع الأول للمحتوى العربي في مجال الذكاء الاصطناعي، حيث نخدم آلاف المستخدمين من مختلف أنحاء المنطقة العربية، من المبتدئين الذين يخطون أولى خطواتهم في هذا المجال إلى المحترفين الذين يبحثون عن أحدث الأدوات والتقنيات.',
    'about.joinOurJourney': 'انضم إلى رحلتنا',
    'about.joinDesc': 'هل أنت مهتم بالذكاء الاصطناعي؟ انضم إلى مجتمعنا وكن جزءاً من المستقبل',
    'about.joinUs': 'انضم إلينا',
    'about.contactUs': 'تواصل معنا',
    
    // Services Page
    'services.title': 'خدمات مركز الذكاء الاصطناعي الاستشارية',
    'services.subtitle': 'يقدم المركز العربي للذكاء الاصطناعي AI HUB خدمات استشارية في تقنية الذكاء الاصطناعي على تحسين أداء شركتكم ومؤسساتكم وتعزيز قابليتها للتوسع وقدرتها التنافسية عن طريق تمكين أحدث تقنيات الذكاء الاصطناعي، بدءًا من وضع الاستراتيجيات وصولًا إلى تنفيذ الحلول باحترافية فائقة.',
    'services.getConsultation': 'احصل على استشارة',
    'services.whatWeOffer': 'ما نقدمه:',
    'services.requestService': 'طلب هذه الخدمة',
    'services.readyToTransform': 'جاهز لتحويل مؤسستك بالذكاء الاصطناعي؟',
    'services.readyDesc': 'ابدأ رحلتك نحو المستقبل الذكي مع فريق خبرائنا المتخصصين',
    'services.contactToday': 'تواصل معنا اليوم',
    'services.learnMore': 'تعرف علينا أكثر',
    
    // Footer
    'footer.description': 'منصتكم الشاملة لأدوات ومصادر الذكاء الاصطناعي باللغة العربية والإنجليزية',
    'footer.aiTools': 'أدوات الذكاء الاصطناعي',
    'footer.writingTools': 'أدوات الكتابة',
    'footer.imageGeneration': 'توليد الصور',
    'footer.videoTools': 'أدوات الفيديو',
    'footer.codeAssistants': 'مساعدات البرمجة',
    'footer.resources': 'الموارد',
    'footer.community': 'المجتمع',
    'footer.legal': 'قانوني',
    'footer.contributors': 'المساهمون',
    'footer.privacy': 'سياسة الخصوصية',
    'footer.terms': 'شروط الخدمة',
    'footer.cookies': 'سياسة ملفات تعريف الارتباط',
    'footer.disclaimer': 'إخلاء المسؤولية',
    'footer.allRights': 'جميع الحقوق محفوظة',
    'footer.designDev': 'تصميم وتطوير: المركز العربي للذكاء الاصطناعي',
    'footer.founder': 'المؤسس: نبيل موصلي',
    'footer.location': 'اليمن - صنعاء',
    
    // Tools Section
    'tools.title': 'دليل أدوات الذكاء الاصطناعي',
    'tools.description': 'مجموعة شاملة من أدوات ومنصات الذكاء الاصطناعي',
    'tools.search.placeholder': 'البحث عن أدوات الذكاء الاصطناعي...',
    'tools.filter.category': 'التصنيف',
    'tools.filter.pricing': 'نوع الاشتراك',
    'tools.filter.language': 'دعم اللغة',
    'tools.filter.all': 'الكل',
    'tools.filter.free': 'مجاني',
    'tools.filter.paid': 'مدفوع',
    'tools.filter.freemium': 'مجاني جزئياً',
    'tools.badge.free': 'مجاني',
    'tools.badge.paid': 'مدفوع',
    'tools.badge.arabic': 'يدعم العربية',
    'tools.button.visit': 'زيارة الأداة',
    'tools.button.details': 'تفاصيل أكثر',
    
    // Categories
    'category.writing': 'الكتابة والنصوص',
    'category.image': 'توليد الصور',
    'category.video': 'الفيديو والرسوم المتحركة',
    'category.code': 'البرمجة والتطوير',
    'category.productivity': 'الإنتاجية',
    'category.analysis': 'تحليل البيانات',
    'category.chatbot': 'روبوتات المحادثة',
    'category.marketing': 'التسويق',
    
    // Announcement
    'announcement.badge': '🎉 انطلاقة جديدة',
    'announcement.title': 'مرحباً بكم في AI HUB!',
    'announcement.intro': 'يسعدني أن أعلن لكم عن إطلاق منصتي الجديدة: <strong>AI HUB</strong> — مركز الذكاء الاصطناعي للتدريب والاستشارات.',
    'announcement.story': 'بدأت الفكرة من نقاش بسيط مع أحد الأصدقاء، وكانت الدافع: «ليش ما في موقع عربي يصنّف أدوات الذكاء الاصطناعي بشكل منظم وسهل؟» ومن هنا انطلقت الشرارة 💡. منصة صُمّمت لتكون دليلك العملي لاستخدام أدوات الذكاء الاصطناعي في حياتك اليومية وعملك، بأسلوب واضح وبسيط.',
    'announcement.feature1': '✅ شروحات لأفضل أدوات الذكاء الاصطناعي وطريقة استخدامها',
    'announcement.feature2': '✅ تحديثات وأخبار من مصادر موثوقة',
    'announcement.feature3': '✅ تطبيقات عملية في التسويق، ريادة الأعمال، والإنتاجية',
    'announcement.feature4': '✅ تجاربي في الاستشارات والمشاريع',
    'announcement.feature5': '✅ فيديوهات تعليمية وورش قصيرة',
    'announcement.goal': '💡 هدفنا: نساعدك تختصر الوقت والجهد، وتحقق أقصى استفادة من أدوات الذكاء الاصطناعي.',
    'announcement.emailButton': 'تواصل عبر البريد',
    'announcement.phoneButton': 'اتصال مباشر',
    'announcement.imageAlt': 'نبيل موصلي - مؤسس مركز الذكاء الاصطناعي AI HUB',
    
    // Common
    'common.loading': 'جاري التحميل...',
    'common.error': 'حدث خطأ',
    'common.search': 'بحث',
    'common.filter': 'تصفية',
    'common.sort': 'ترتيب',
    'common.clear': 'مسح',
    'common.submit': 'إرسال',
    'common.cancel': 'إلغاء',
    'common.save': 'حفظ',
    'common.edit': 'تحرير',
    'common.delete': 'حذف',
    'common.view': 'عرض',
    'common.share': 'مشاركة',
    'common.copy': 'نسخ',
    'common.download': 'تحميل',
    'common.available': 'متاح',
  }
};

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('ar');

  useEffect(() => {
    // Set document direction and language
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    
    // Apply font family based on language
    document.documentElement.style.fontFamily = language === 'ar' 
      ? 'Cairo, system-ui, sans-serif' 
      : 'Inter, system-ui, sans-serif';
  }, [language]);

  const t = (key: string): string => {
    return translations[language][key as keyof typeof translations[typeof language]] || key;
  };

  const value = {
    language,
    setLanguage,
    t,
    isRTL: language === 'ar'
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};