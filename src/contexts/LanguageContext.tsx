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
    'nav.news': 'AI News',
    'nav.videos': 'Video Hub',
    'nav.models': 'AI Models',
    'nav.agents': 'Agents',
    'nav.about': 'About Us',
    'nav.contact': 'Contact',
    'nav.join': 'Join Us',
    
    // Hero Section
    'hero.title': 'Welcome to AI HUB',
    'hero.subtitle': 'Your Gateway to Artificial Intelligence in Arabic & English',
    'hero.description': 'Discover the latest AI tools, models, and resources. From tutorials to advanced implementations, we make AI accessible to the Arabic-speaking community.',
    'hero.cta.tools': 'Explore AI Tools',
    'hero.cta.learn': 'Learn More',
    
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
  },
  ar: {
    // Navigation
    'nav.home': 'الرئيسية',
    'nav.blog': 'المدونة',
    'nav.tools': 'أدوات الذكاء الاصطناعي',
    'nav.news': 'أخبار الذكاء الاصطناعي',
    'nav.videos': 'مركز الفيديو',
    'nav.models': 'نماذج الذكاء الاصطناعي',
    'nav.agents': 'الوكلاء الذكيين',
    'nav.about': 'من نحن',
    'nav.contact': 'اتصل بنا',
    'nav.join': 'انضم إلينا',
    
    // Hero Section
    'hero.title': 'مرحباً بكم في AI HUB',
    'hero.subtitle': 'بوابتكم إلى عالم الذكاء الاصطناعي بالعربية والإنجليزية',
    'hero.description': 'اكتشف أحدث أدوات ونماذج الذكاء الاصطناعي والموارد. من البرامج التعليمية إلى التطبيقات المتقدمة، نجعل الذكاء الاصطناعي في متناول المجتمع الناطق بالعربية.',
    'hero.cta.tools': 'استكشف أدوات الذكاء الاصطناعي',
    'hero.cta.learn': 'تعلم المزيد',
    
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