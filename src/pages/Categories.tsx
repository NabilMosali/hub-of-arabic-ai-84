import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, Search, Layers } from 'lucide-react';

interface CategoryData {
  name: string;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  descriptionEn: string;
  count: number;
  icon: string;
}

const Categories = () => {
  const { t, isRTL } = useLanguage();
  const [categories, setCategories] = useState<CategoryData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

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
        const category = tool.category || 'Other';
        categoryCount[category] = (categoryCount[category] || 0) + 1;
      });

      // Define category metadata
      const categoryMetadata: { [key: string]: Omit<CategoryData, 'name' | 'count'> } = {
        'الكتابة': {
          nameAr: 'الكتابة',
          nameEn: 'Writing',
          descriptionAr: 'أدوات للكتابة وإنشاء المحتوى بالذكاء الاصطناعي',
          descriptionEn: 'AI-powered tools for writing and content creation',
          icon: '✍️'
        },
        'التسويق': {
          nameAr: 'التسويق',
          nameEn: 'Marketing',
          descriptionAr: 'أدوات التسويق الرقمي والحملات الإعلانية',
          descriptionEn: 'Digital marketing and advertising campaign tools',
          icon: '📱'
        },
        'التصميم': {
          nameAr: 'التصميم',
          nameEn: 'Design',
          descriptionAr: 'أدوات التصميم الجرافيكي والإبداع البصري',
          descriptionEn: 'Graphic design and visual creativity tools',
          icon: '🎨'
        },
        'الإنتاجية': {
          nameAr: 'الإنتاجية',
          nameEn: 'Productivity',
          descriptionAr: 'أدوات لزيادة الإنتاجية وتنظيم العمل',
          descriptionEn: 'Tools to boost productivity and organize work',
          icon: '⚡'
        },
        'الفيديو': {
          nameAr: 'الفيديو',
          nameEn: 'Video',
          descriptionAr: 'أدوات إنشاء وتحرير الفيديو بالذكاء الاصطناعي',
          descriptionEn: 'AI video creation and editing tools',
          icon: '🎬'
        },
        'الصوت': {
          nameAr: 'الصوت',
          nameEn: 'Audio',
          descriptionAr: 'أدوات معالجة الصوت والموسيقى',
          descriptionEn: 'Audio and music processing tools',
          icon: '🎵'
        },
        'الصور': {
          nameAr: 'الصور',
          nameEn: 'Images',
          descriptionAr: 'أدوات توليد وتحرير الصور',
          descriptionEn: 'Image generation and editing tools',
          icon: '🖼️'
        },
        'روبوتات الدردشة': {
          nameAr: 'روبوتات الدردشة',
          nameEn: 'Chatbots',
          descriptionAr: 'روبوتات المحادثة الذكية وخدمة العملاء',
          descriptionEn: 'Smart chatbots and customer service',
          icon: '💬'
        },
        'البحث': {
          nameAr: 'البحث',
          nameEn: 'Search',
          descriptionAr: 'أدوات البحث والاستكشاف الذكية',
          descriptionEn: 'Smart search and discovery tools',
          icon: '🔍'
        },
        'البرمجة': {
          nameAr: 'البرمجة',
          nameEn: 'Coding',
          descriptionAr: 'أدوات البرمجة والتطوير بمساعدة الذكاء الاصطناعي',
          descriptionEn: 'AI-assisted coding and development tools',
          icon: '💻'
        },
        'التعليم': {
          nameAr: 'التعليم',
          nameEn: 'Education',
          descriptionAr: 'أدوات التعليم والتدريب الذكية',
          descriptionEn: 'Smart education and training tools',
          icon: '📚'
        },
        'تحليل البيانات': {
          nameAr: 'تحليل البيانات',
          nameEn: 'Data Analysis',
          descriptionAr: 'أدوات تحليل البيانات والإحصائيات',
          descriptionEn: 'Data analysis and statistics tools',
          icon: '📊'
        },
        'الأعمال': {
          nameAr: 'الأعمال',
          nameEn: 'Business',
          descriptionAr: 'أدوات إدارة الأعمال والمشاريع',
          descriptionEn: 'Business and project management tools',
          icon: '💼'
        },
        'وسائل التواصل': {
          nameAr: 'وسائل التواصل',
          nameEn: 'Social Media',
          descriptionAr: 'أدوات إدارة وتحليل وسائل التواصل الاجتماعي',
          descriptionEn: 'Social media management and analytics tools',
          icon: '📲'
        },
        'الترجمة': {
          nameAr: 'الترجمة',
          nameEn: 'Translation',
          descriptionAr: 'أدوات الترجمة بين اللغات',
          descriptionEn: 'Language translation tools',
          icon: '🌐'
        }
      };

      // Create category data array
      const categoriesData: CategoryData[] = Object.entries(categoryCount).map(([name, count]) => {
        const metadata = categoryMetadata[name] || {
          nameAr: name,
          nameEn: name,
          descriptionAr: `أدوات ${name}`,
          descriptionEn: `${name} tools`,
          icon: '🔧'
        };
        return {
          name,
          ...metadata,
          count
        };
      });

      // Sort by count (descending)
      categoriesData.sort((a, b) => b.count - a.count);

      setCategories(categoriesData);
    } catch (error) {
      console.error('Error fetching categories:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredCategories = useMemo(() => {
    if (!searchTerm) return categories;
    
    const lowerSearch = searchTerm.toLowerCase();
    return categories.filter(cat => 
      cat.nameAr.toLowerCase().includes(lowerSearch) ||
      cat.nameEn.toLowerCase().includes(lowerSearch) ||
      cat.descriptionAr.toLowerCase().includes(lowerSearch) ||
      cat.descriptionEn.toLowerCase().includes(lowerSearch)
    );
  }, [categories, searchTerm]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-background/50">
      {/* Hero Section */}
      <section className="relative py-20 px-4 overflow-hidden">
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
            <h1 className="text-4xl md:text-5xl font-bold">
              {t('categories.title')}
            </h1>
          </div>
          
          <p className="text-xl text-muted-foreground max-w-3xl mb-8">
            {t('categories.description')}
          </p>

          {/* Search Bar */}
          <div className="relative max-w-2xl">
            <Search className={`absolute top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground ${isRTL ? 'right-4' : 'left-4'}`} />
            <Input
              type="text"
              placeholder={t('categories.searchPlaceholder')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`h-14 ${isRTL ? 'pr-12' : 'pl-12'} text-lg bg-card/50 backdrop-blur-sm border-primary/20 focus:border-primary/50`}
            />
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="py-12 px-4">
        <div className="container mx-auto max-w-7xl">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[...Array(12)].map((_, i) => (
                <Card key={i} className="overflow-hidden">
                  <CardHeader>
                    <Skeleton className="h-12 w-12 rounded-lg mb-3" />
                    <Skeleton className="h-6 w-32" />
                    <Skeleton className="h-4 w-full mt-2" />
                  </CardHeader>
                  <CardContent>
                    <Skeleton className="h-10 w-full" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filteredCategories.length === 0 ? (
            <div className="text-center py-20">
              <Layers className="h-16 w-16 text-muted-foreground mx-auto mb-4 opacity-50" />
              <h3 className="text-2xl font-semibold mb-2">{t('categories.noResults')}</h3>
              <p className="text-muted-foreground">{t('categories.tryDifferentSearch')}</p>
            </div>
          ) : (
            <>
              <div className="mb-6 text-sm text-muted-foreground">
                {t('categories.showing')} <span className="font-semibold text-foreground">{filteredCategories.length}</span> {t('categories.categoriesCount')}
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredCategories.map((category) => (
                  <Card 
                    key={category.name}
                    className="group overflow-hidden hover:shadow-xl hover:border-primary/50 transition-all duration-300 hover:-translate-y-1"
                  >
                    <CardHeader>
                      <div className="flex items-start justify-between mb-3">
                        <div className="text-4xl group-hover:scale-110 transition-transform duration-300">
                          {category.icon}
                        </div>
                        <div className="px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">
                          {category.count}
                        </div>
                      </div>
                      <CardTitle className="text-xl group-hover:text-primary transition-colors">
                        {isRTL ? category.nameAr : category.nameEn}
                      </CardTitle>
                      <CardDescription className="line-clamp-2">
                        {isRTL ? category.descriptionAr : category.descriptionEn}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Link to={`/tools?category=${encodeURIComponent(category.name)}`}>
                        <Button 
                          className="w-full group-hover:bg-primary group-hover:text-primary-foreground transition-colors"
                          variant="secondary"
                        >
                          {t('categories.viewTools')}
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>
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
