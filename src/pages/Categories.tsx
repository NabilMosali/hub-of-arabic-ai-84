import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Search, Layers, Hash } from 'lucide-react';

interface SubCategory {
  name: string;
  nameAr: string;
  nameEn: string;
  count: number;
}

interface MainCategory {
  id: string;
  nameAr: string;
  nameEn: string;
  icon: string;
  color: string;
  subcategories: SubCategory[];
}

const Categories = () => {
  const { t, isRTL } = useLanguage();
  const [mainCategories, setMainCategories] = useState<MainCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeSection, setActiveSection] = useState<string>('');

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const { data: tools, error } = await supabase
        .from('ai_tools')
        .select('category');

      if (error) throw error;

      // Count tools per category
      const categoryCount: { [key: string]: number } = {};
      tools?.forEach((tool) => {
        const category = tool.category || 'أخرى';
        categoryCount[category] = (categoryCount[category] || 0) + 1;
      });

      // تعريف الفئات الرئيسية والفرعية
      const mainCategoriesData: MainCategory[] = [
        {
          id: 'text-writing',
          nameAr: 'النص والكتابة',
          nameEn: 'Text & Writing',
          icon: '✍️',
          color: 'from-blue-500/10 to-blue-600/10',
          subcategories: [
            { name: 'الكتابة', nameAr: 'الكتابة', nameEn: 'Writing', count: categoryCount['الكتابة'] || 0 },
            { name: 'المحتوى', nameAr: 'المحتوى', nameEn: 'Content', count: categoryCount['المحتوى'] || 0 },
            { name: 'الترجمة', nameAr: 'الترجمة', nameEn: 'Translation', count: categoryCount['الترجمة'] || 0 },
            { name: 'الإعلانات', nameAr: 'الإعلانات', nameEn: 'Ads Copy', count: categoryCount['الإعلانات'] || 0 },
          ]
        },
        {
          id: 'images',
          nameAr: 'الصور',
          nameEn: 'Images',
          icon: '🖼️',
          color: 'from-purple-500/10 to-purple-600/10',
          subcategories: [
            { name: 'الصور', nameAr: 'الصور', nameEn: 'Images', count: categoryCount['الصور'] || 0 },
            { name: 'التصميم', nameAr: 'التصميم', nameEn: 'Design', count: categoryCount['التصميم'] || 0 },
            { name: 'توليد الصور', nameAr: 'توليد الصور', nameEn: 'Image Generation', count: categoryCount['توليد الصور'] || 0 },
            { name: 'تحرير الصور', nameAr: 'تحرير الصور', nameEn: 'Image Editing', count: categoryCount['تحرير الصور'] || 0 },
          ]
        },
        {
          id: 'video',
          nameAr: 'الفيديو',
          nameEn: 'Video',
          icon: '🎬',
          color: 'from-red-500/10 to-red-600/10',
          subcategories: [
            { name: 'الفيديو', nameAr: 'الفيديو', nameEn: 'Video', count: categoryCount['الفيديو'] || 0 },
            { name: 'توليد الفيديو', nameAr: 'توليد الفيديو', nameEn: 'Video Generation', count: categoryCount['توليد الفيديو'] || 0 },
            { name: 'تحرير الفيديو', nameAr: 'تحرير الفيديو', nameEn: 'Video Editing', count: categoryCount['تحرير الفيديو'] || 0 },
          ]
        },
        {
          id: 'audio',
          nameAr: 'الصوت',
          nameEn: 'Audio',
          icon: '🎵',
          color: 'from-green-500/10 to-green-600/10',
          subcategories: [
            { name: 'الصوت', nameAr: 'الصوت', nameEn: 'Audio', count: categoryCount['الصوت'] || 0 },
            { name: 'توليد الموسيقى', nameAr: 'توليد الموسيقى', nameEn: 'Music Generation', count: categoryCount['توليد الموسيقى'] || 0 },
            { name: 'تحويل النص لصوت', nameAr: 'تحويل النص لصوت', nameEn: 'Text to Speech', count: categoryCount['تحويل النص لصوت'] || 0 },
          ]
        },
        {
          id: 'chatbots',
          nameAr: 'روبوتات الدردشة',
          nameEn: 'Chatbots',
          icon: '💬',
          color: 'from-pink-500/10 to-pink-600/10',
          subcategories: [
            { name: 'روبوتات الدردشة', nameAr: 'روبوتات الدردشة', nameEn: 'Chatbots', count: categoryCount['روبوتات الدردشة'] || 0 },
            { name: 'المساعد الذكي', nameAr: 'المساعد الذكي', nameEn: 'AI Assistant', count: categoryCount['المساعد الذكي'] || 0 },
            { name: 'خدمة العملاء', nameAr: 'خدمة العملاء', nameEn: 'Customer Service', count: categoryCount['خدمة العملاء'] || 0 },
          ]
        },
        {
          id: 'coding',
          nameAr: 'الرمز والتكنولوجيا المعلوماتية',
          nameEn: 'Code & IT',
          icon: '💻',
          color: 'from-cyan-500/10 to-cyan-600/10',
          subcategories: [
            { name: 'البرمجة', nameAr: 'البرمجة', nameEn: 'Coding', count: categoryCount['البرمجة'] || 0 },
            { name: 'تطوير الويب', nameAr: 'تطوير الويب', nameEn: 'Web Development', count: categoryCount['تطوير الويب'] || 0 },
            { name: 'DevOps', nameAr: 'DevOps', nameEn: 'DevOps', count: categoryCount['DevOps'] || 0 },
          ]
        },
        {
          id: 'business',
          nameAr: 'الأعمال',
          nameEn: 'Business',
          icon: '💼',
          color: 'from-orange-500/10 to-orange-600/10',
          subcategories: [
            { name: 'الأعمال', nameAr: 'الأعمال', nameEn: 'Business', count: categoryCount['الأعمال'] || 0 },
            { name: 'تحليل البيانات', nameAr: 'تحليل البيانات', nameEn: 'Data Analysis', count: categoryCount['تحليل البيانات'] || 0 },
            { name: 'الموارد البشرية', nameAr: 'الموارد البشرية', nameEn: 'HR', count: categoryCount['الموارد البشرية'] || 0 },
            { name: 'المبيعات', nameAr: 'المبيعات', nameEn: 'Sales', count: categoryCount['المبيعات'] || 0 },
          ]
        },
        {
          id: 'marketing',
          nameAr: 'التسويق',
          nameEn: 'Marketing',
          icon: '📱',
          color: 'from-indigo-500/10 to-indigo-600/10',
          subcategories: [
            { name: 'التسويق', nameAr: 'التسويق', nameEn: 'Marketing', count: categoryCount['التسويق'] || 0 },
            { name: 'وسائل التواصل', nameAr: 'وسائل التواصل', nameEn: 'Social Media', count: categoryCount['وسائل التواصل'] || 0 },
            { name: 'SEO', nameAr: 'SEO', nameEn: 'SEO', count: categoryCount['SEO'] || 0 },
            { name: 'إعلانات رقمية', nameAr: 'إعلانات رقمية', nameEn: 'Digital Ads', count: categoryCount['إعلانات رقمية'] || 0 },
          ]
        },
        {
          id: 'productivity',
          nameAr: 'الإنتاجية',
          nameEn: 'Productivity',
          icon: '⚡',
          color: 'from-yellow-500/10 to-yellow-600/10',
          subcategories: [
            { name: 'الإنتاجية', nameAr: 'الإنتاجية', nameEn: 'Productivity', count: categoryCount['الإنتاجية'] || 0 },
            { name: 'إدارة المشاريع', nameAr: 'إدارة المشاريع', nameEn: 'Project Management', count: categoryCount['إدارة المشاريع'] || 0 },
            { name: 'الأتمتة', nameAr: 'الأتمتة', nameEn: 'Automation', count: categoryCount['الأتمتة'] || 0 },
          ]
        },
        {
          id: 'design',
          nameAr: 'التصميم والفن',
          nameEn: 'Design & Art',
          icon: '🎨',
          color: 'from-rose-500/10 to-rose-600/10',
          subcategories: [
            { name: 'التصميم', nameAr: 'التصميم', nameEn: 'Design', count: categoryCount['التصميم'] || 0 },
            { name: 'الفن', nameAr: 'الفن', nameEn: 'Art', count: categoryCount['الفن'] || 0 },
            { name: 'التصميم الجرافيكي', nameAr: 'التصميم الجرافيكي', nameEn: 'Graphic Design', count: categoryCount['التصميم الجرافيكي'] || 0 },
          ]
        },
        {
          id: 'education',
          nameAr: 'التعليم',
          nameEn: 'Education',
          icon: '📚',
          color: 'from-teal-500/10 to-teal-600/10',
          subcategories: [
            { name: 'التعليم', nameAr: 'التعليم', nameEn: 'Education', count: categoryCount['التعليم'] || 0 },
            { name: 'التدريب', nameAr: 'التدريب', nameEn: 'Training', count: categoryCount['التدريب'] || 0 },
            { name: 'البحث', nameAr: 'البحث', nameEn: 'Research', count: categoryCount['البحث'] || 0 },
          ]
        },
        {
          id: 'search',
          nameAr: 'البحث',
          nameEn: 'Search',
          icon: '🔍',
          color: 'from-lime-500/10 to-lime-600/10',
          subcategories: [
            { name: 'البحث', nameAr: 'البحث', nameEn: 'Search', count: categoryCount['البحث'] || 0 },
            { name: 'محركات البحث', nameAr: 'محركات البحث', nameEn: 'Search Engines', count: categoryCount['محركات البحث'] || 0 },
          ]
        },
      ];

      // Collect all used category names to identify "other" categories
      const usedCategories = new Set(
        mainCategoriesData.flatMap(mc => mc.subcategories.map(sc => sc.name))
      );

      // Find categories not included in predefined main categories
      const otherCategories = Object.entries(categoryCount)
        .filter(([category]) => !usedCategories.has(category) && categoryCount[category] > 0)
        .map(([category, count]) => ({
          name: category,
          nameAr: category,
          nameEn: category,
          count
        }));

      // Add "Other" category if there are uncategorized tools
      if (otherCategories.length > 0) {
        mainCategoriesData.push({
          id: 'other',
          nameAr: 'أخرى',
          nameEn: 'Other',
          icon: '🔧',
          color: 'from-gray-500/10 to-gray-600/10',
          subcategories: otherCategories
        });
      }

      // Filter out main categories with no subcategories or empty subcategories
      const filteredMainCategories = mainCategoriesData.map(mc => ({
        ...mc,
        subcategories: mc.subcategories.filter(sc => sc.count > 0)
      })).filter(mc => mc.subcategories.length > 0);

      setMainCategories(filteredMainCategories);
    } catch (error) {
      console.error('Error fetching categories:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredMainCategories = useMemo(() => {
    if (!searchTerm) return mainCategories;
    
    const lowerSearch = searchTerm.toLowerCase();
    return mainCategories.map(mainCat => ({
      ...mainCat,
      subcategories: mainCat.subcategories.filter(subCat =>
        subCat.nameAr.toLowerCase().includes(lowerSearch) ||
        subCat.nameEn.toLowerCase().includes(lowerSearch)
      )
    })).filter(mainCat => mainCat.subcategories.length > 0);
  }, [mainCategories, searchTerm]);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setActiveSection(sectionId);
    }
  };

  const totalCategories = useMemo(() => {
    return filteredMainCategories.reduce((acc, mc) => acc + mc.subcategories.length, 0);
  }, [filteredMainCategories]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-background/50">
      {/* Hero Section */}
      <section className="relative py-16 px-4 overflow-hidden border-b">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/5" />
        <div className="container mx-auto max-w-7xl relative z-10">
          <Link 
            to="/tools" 
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors mb-6"
          >
            <ArrowLeft className={`h-4 w-4 ${isRTL ? 'rotate-180' : ''}`} />
            <span>{t('categories.backToTools')}</span>
          </Link>
          
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 rounded-xl bg-primary/10">
              <Layers className="h-8 w-8 text-primary" />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold">
              {t('categories.title')}
            </h1>
          </div>
          
          <p className="text-lg text-muted-foreground max-w-3xl mb-8">
            {t('categories.description')}
          </p>

          {/* Quick Navigation */}
          {!loading && mainCategories.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-6">
              {mainCategories.map((mainCat) => (
                <Button
                  key={mainCat.id}
                  variant={activeSection === mainCat.id ? "default" : "outline"}
                  size="sm"
                  onClick={() => scrollToSection(mainCat.id)}
                  className="text-sm"
                >
                  {isRTL ? mainCat.nameAr : mainCat.nameEn}
                </Button>
              ))}
            </div>
          )}

          {/* Search Bar */}
          <div className="relative max-w-2xl">
            <Search className={`absolute top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground ${isRTL ? 'right-4' : 'left-4'}`} />
            <Input
              type="text"
              placeholder={t('categories.searchPlaceholder')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`h-12 ${isRTL ? 'pr-12' : 'pl-12'} bg-card/50 backdrop-blur-sm border-primary/20 focus:border-primary/50`}
            />
          </div>
        </div>
      </section>

      {/* Categories Sections */}
      <section className="py-12 px-4">
        <div className="container mx-auto max-w-7xl">
          {loading ? (
            <div className="space-y-12">
              {[...Array(3)].map((_, i) => (
                <div key={i}>
                  <Skeleton className="h-8 w-48 mb-6" />
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[...Array(6)].map((_, j) => (
                      <Skeleton key={j} className="h-24" />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : filteredMainCategories.length === 0 ? (
            <div className="text-center py-20">
              <Layers className="h-16 w-16 text-muted-foreground mx-auto mb-4 opacity-50" />
              <h3 className="text-2xl font-semibold mb-2">{t('categories.noResults')}</h3>
              <p className="text-muted-foreground">{t('categories.tryDifferentSearch')}</p>
            </div>
          ) : (
            <>
              <div className="mb-8 text-sm text-muted-foreground">
                {t('categories.showing')} <span className="font-semibold text-foreground">{totalCategories}</span> {t('categories.categoriesCount')}
              </div>
              
              <div className="space-y-16">
                {filteredMainCategories.map((mainCat) => (
                  <div key={mainCat.id} id={mainCat.id} className="scroll-mt-24">
                    {/* Main Category Header */}
                    <div className="flex items-center gap-3 mb-6">
                      <div className={`p-3 rounded-xl bg-gradient-to-br ${mainCat.color}`}>
                        <span className="text-3xl">{mainCat.icon}</span>
                      </div>
                      <h2 className="text-3xl font-bold">
                        {isRTL ? mainCat.nameAr : mainCat.nameEn}
                      </h2>
                    </div>

                    {/* Subcategories Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {mainCat.subcategories.map((subCat) => (
                        <Link
                          key={subCat.name}
                          to={`/tools?category=${encodeURIComponent(subCat.name)}`}
                        >
                          <Card className="group overflow-hidden hover:shadow-lg hover:border-primary/50 transition-all duration-300 h-full">
                            <CardContent className="p-5 flex items-center justify-between">
                              <div className="flex-1">
                                <h3 className="text-lg font-semibold group-hover:text-primary transition-colors">
                                  {isRTL ? subCat.nameAr : subCat.nameEn}
                                </h3>
                              </div>
                              <Badge variant="secondary" className="ml-3">
                                <Hash className="h-3 w-3 mr-1" />
                                {subCat.count}
                              </Badge>
                            </CardContent>
                          </Card>
                        </Link>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
};

export default Categories;
