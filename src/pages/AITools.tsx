import React, { useState, useMemo, useEffect } from 'react';
import PageHero from '@/components/common/PageHero';
import heroTools from '@/assets/hero-tools.jpg';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, Crown, Clock, Smartphone, Star, TrendingUp, Layers, Sparkles, ExternalLink } from 'lucide-react';
import VoiceSearchButton from '@/components/common/VoiceSearchButton';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import AIToolCard from '@/components/common/AIToolCard';
import { useLanguage } from '@/contexts/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import { Skeleton } from '@/components/ui/skeleton';
import SuggestToolForm from '@/components/tools/SuggestToolForm';

// Category buttons similar to aitoolsbot.com
const categoryButtons = [
  { id: 'top100', label: 'Top 100', labelAr: 'Top 100', icon: TrendingUp },
  { id: 'latest', label: 'Latest Tools', labelAr: 'احدث الادوات', icon: Clock },
  { id: 'featured', label: 'Featured', labelAr: 'أدوات مميزة', icon: Star },
  { id: 'today', label: "Today's Tools", labelAr: 'ادوات اليوم', icon: Sparkles },
  { id: 'mobile', label: 'Mobile Apps', labelAr: 'ادوات الهواتف الذكية', icon: Smartphone },
];

// التصنيفات من قاعدة البيانات
const categoryTags = [
  'برمجة', 'تصميم', 'بحث', 'إنتاجية', 'صوت', 
  'تسويق', 'الفيديو', 'تحليل البيانات', 'ترجمة', 'كتابة',
  'صور', 'تعليم', 'أتمتة', 'روبوت محادثة', 'خدمة العملاء',
  'إدارة المشاريع', 'الموسيقى', 'الصحة', 'القانون', 'العقارات'
];

const AITools = () => {
  const { t, isRTL } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSection, setActiveSection] = useState<string>('all');
  const [rawTools, setRawTools] = useState<any[]>([]);
  const [latestTools, setLatestTools] = useState<any[]>([]);
  const [featuredTools, setFeaturedTools] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const itemsPerPage = 12;

  // Handle URL params
  useEffect(() => {
    const sectionParam = searchParams.get('section');
    const categoryParam = searchParams.get('category');
    if (sectionParam) {
      setActiveSection(sectionParam);
    }
    if (categoryParam) {
      setSearchQuery(categoryParam);
    }
  }, [searchParams]);

  // Fetch section tools (latest & featured)
  useEffect(() => {
    const fetchSectionTools = async () => {
      const { data: latest } = await supabase
        .from('ai_tools')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(12);
      setLatestTools(latest || []);

      const { data: featured } = await supabase
        .from('ai_tools')
        .select('*')
        .eq('featured', true)
        .order('rating', { ascending: false })
        .limit(12);
      setFeaturedTools(featured || []);
    };
    fetchSectionTools();
  }, []);

  // Fetch main tools
  useEffect(() => {
    const fetchTools = async () => {
      setLoading(true);
      try {
        let query = supabase
          .from('ai_tools')
          .select('*', { count: 'exact' });

        // Section filter
        if (activeSection === 'latest') {
          query = query.order('created_at', { ascending: false });
        } else if (activeSection === 'top100') {
          query = query.order('rating', { ascending: false }).limit(100);
        } else if (activeSection === 'featured') {
          query = query.eq('featured', true);
        } else if (activeSection === 'today') {
          const today = new Date().toISOString().split('T')[0];
          query = query.gte('created_at', today);
        } else {
          query = query.order('created_at', { ascending: false });
        }

        // Tool type filter
        if (typeFilter === 'free') query = query.ilike('pricing', 'free');
        else if (typeFilter === 'freemium') query = query.ilike('pricing', '%freemium%');
        else if (typeFilter === 'paid') query = query.ilike('pricing', '%paid%');
        else if (typeFilter === 'arabic') query = query.eq('arabic_support', true);

        // Search
        if (searchQuery.trim()) {
          query = query.or(`name.ilike.%${searchQuery}%,name_ar.ilike.%${searchQuery}%,description.ilike.%${searchQuery}%,description_ar.ilike.%${searchQuery}%,category.ilike.%${searchQuery}%`);
        }

        // Pagination
        const from = (currentPage - 1) * itemsPerPage;
        query = query.range(from, from + itemsPerPage - 1);

        const { data, error, count } = await query;
        if (error) throw error;

        setRawTools(data || []);
        setTotalCount(count || 0);
      } catch (error) {
        console.error('Error fetching tools:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTools();
  }, [currentPage, activeSection, searchQuery, typeFilter]);

  // Transform tool
  const transformTool = (tool: any) => {
    let logo = tool.image;
    if (!logo || logo === '/placeholder.svg') {
      try {
        const domain = new URL(tool.website).hostname;
        logo = `https://logo.clearbit.com/${domain}`;
      } catch {
        logo = undefined;
      }
    }

    return {
      id: tool.id,
      name: tool.name,
      description: isRTL ? (tool.description_ar || tool.description || '') : (tool.description || ''),
      category: tool.category,
      pricing: tool.pricing?.toLowerCase() || 'free',
      website: tool.website,
      logo: logo,
      rating: tool.rating || 4.5,
      users: tool.users || '1000+',
      supportedLanguages: tool.supported_languages || [],
      features: tool.features || [],
      country: tool.country,
      addedDate: tool.created_at,
      featured: tool.featured,
      arabicSupport: tool.arabic_support
    };
  };

  const displayTools = useMemo(() => rawTools.map(transformTool), [rawTools, isRTL]);
  const displayLatestTools = useMemo(() => latestTools.map(transformTool), [latestTools, isRTL]);
  const displayFeaturedTools = useMemo(() => featuredTools.map(transformTool), [featuredTools, isRTL]);

  const totalPages = Math.ceil(totalCount / itemsPerPage);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeSection, searchQuery]);

  const handleSectionChange = (sectionId: string) => {
    setActiveSection(sectionId);
    setSearchParams(sectionId !== 'all' ? { section: sectionId } : {});
  };

  const handleCategoryClick = (category: string) => {
    setSearchQuery(category);
    setActiveSection('all');
  };

  return (
    <div className="min-h-screen bg-background">
      <PageHero
        image={heroTools}
        badge={{ ar: 'دليل الأدوات بالعربية', en: 'AI tools directory' }}
        title={{ ar: 'اكتشف أفضل', en: 'Discover the best' }}
        highlight={{ ar: 'أدوات الذكاء الاصطناعي', en: 'AI tools' }}
        description={{ ar: `أكثر من ${totalCount} أداة مصنّفة مع شرح مبسّط بالعربية، تقييمات، وطريقة الاستخدام — لتختار الأداة المناسبة لعملك بسرعة.`, en: `${totalCount}+ tools, categorised and explained simply, with ratings and how-to guides — find the right tool fast.` }}
        primary={{ ar: 'احجز استشارة', en: 'Book a consultation', href: '/contact' }}
        secondary={{ ar: 'تصفّح الدورات', en: 'Browse courses', href: '/courses' }}
        stats={[{ value: `${totalCount}+`, ar: 'أداة', en: 'Tools' }, { value: '40+', ar: 'تصنيف', en: 'Categories' }, { value: '100%', ar: 'شرح بالعربية', en: 'Arabic guides' }, { value: '0$', ar: 'مجاناً', en: 'Free' }]}
      />
      {/* Hero Section - Dark theme like aitoolsbot */}
      <section className="relative py-8 md:py-10 overflow-hidden">
        {/* Background decorations */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-0 left-0 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
          <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2" />
        </div>

        <div className="container mx-auto px-4 relative z-10">
          
          {/* Search Box */}
          <div className="max-w-2xl mx-auto mb-8">
            <div className="relative flex items-center">
              <Search className="absolute left-4 rtl:right-14 rtl:left-auto top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
              <Input
                placeholder={isRTL ? 'بحث...' : 'Search...'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-14 pl-12 pr-14 rtl:pr-12 rtl:pl-14 bg-[#1a1a2e] border-gray-700 text-white placeholder:text-gray-500 rounded-xl focus:border-purple-500 focus:ring-purple-500"
              />
              <VoiceSearchButton 
                onResult={(text) => setSearchQuery(text)}
                className="absolute right-2 rtl:left-2 rtl:right-auto"
              />
            </div>
          </div>

          {/* Suggest Tool + Quick Section Buttons */}
          <div className="flex justify-center mb-4">
            <SuggestToolForm />
          </div>
          <div className="flex justify-center gap-2 flex-wrap mb-6">
            {categoryButtons.map((btn) => {
              const Icon = btn.icon;
              const isActive = activeSection === btn.id;
              return (
                <Button
                  key={btn.id}
                  variant={isActive ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleSectionChange(btn.id)}
                  className={`gap-2 rounded-lg border-gray-700 ${
                    isActive 
                      ? 'bg-purple-600 hover:bg-purple-700 text-white border-purple-600' 
                      : 'bg-transparent text-gray-300 hover:bg-gray-800 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {isRTL ? btn.labelAr : btn.label}
                </Button>
              );
            })}
          </div>

          {/* Tool type filter */}
          <div className="flex justify-center gap-2 flex-wrap mb-6">
            {[
              { id: 'all', ar: 'كل الأنواع', en: 'All types' },
              { id: 'free', ar: 'مجانية', en: 'Free' },
              { id: 'freemium', ar: 'مجانية جزئياً', en: 'Freemium' },
              { id: 'paid', ar: 'مدفوعة', en: 'Paid' },
              { id: 'arabic', ar: 'تدعم العربية', en: 'Arabic support' },
            ].map((f) => (
              <Button key={f.id} size="sm" variant={typeFilter === f.id ? 'default' : 'outline'}
                onClick={() => { setTypeFilter(f.id); setCurrentPage(1); if (f.id !== 'all' && activeSection === 'all') setActiveSection('latest'); }}
                className="rounded-full">
                {isRTL ? f.ar : f.en}
              </Button>
            ))}
          </div>

          {/* Category Tags */}
          <div className="flex justify-center gap-2 flex-wrap max-w-5xl mx-auto mb-4">
            {categoryTags.map((tag) => (
              <Button
                key={tag}
                variant="outline"
                size="sm"
                onClick={() => handleCategoryClick(tag)}
                className={`rounded-lg border-gray-700 bg-transparent text-gray-400 hover:bg-gray-800 hover:text-white text-xs ${
                  searchQuery === tag ? 'bg-purple-600/20 border-purple-500 text-purple-400' : ''
                }`}
              >
                {tag}
              </Button>
            ))}
          </div>

          {/* All Categories Link */}
          <div className="text-center">
            <Link to="/categories">
              <Button variant="outline" size="sm" className="gap-2 rounded-lg border-purple-500 bg-purple-600/10 text-purple-400 hover:bg-purple-600/20">
                <Layers className="h-4 w-4" />
                {isRTL ? 'كل الاقسام' : 'All Categories'}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Tools Sections */}
      <section className="py-12 px-4 bg-[#0a0a0f]">
        <div className="container mx-auto max-w-7xl">

          {/* Featured Tools Section */}
          {!searchQuery && activeSection === 'all' && displayFeaturedTools.length > 0 && (
            <div className="mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-white text-center mb-10">
                {isRTL ? 'أدوات مميزة' : 'Featured Tools'}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {displayFeaturedTools.slice(0, 8).map((tool) => (
                  <AIToolCard key={tool.id} tool={tool} featured />
                ))}
              </div>
              <div className="text-center mt-8">
                <Button
                  variant="outline"
                  onClick={() => handleSectionChange('featured')}
                  className="border-gray-700 text-gray-300 hover:bg-gray-800"
                >
                  {isRTL ? 'عرض المزيد' : 'View More'}
                </Button>
              </div>
            </div>
          )}

          {/* Filtered/Search Results */}
          {(searchQuery || activeSection !== 'all') && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white">
                  {searchQuery 
                    ? (isRTL ? `نتائج البحث: ${searchQuery}` : `Search: ${searchQuery}`)
                    : activeSection === 'latest'
                    ? (isRTL ? 'أحدث الأدوات' : 'Latest Tools')
                    : activeSection === 'featured'
                    ? (isRTL ? 'أدوات مميزة' : 'Featured Tools')
                    : activeSection === 'top100'
                    ? (isRTL ? 'أفضل 100 أداة' : 'Top 100 Tools')
                    : activeSection === 'today'
                    ? (isRTL ? 'أدوات اليوم' : "Today's Tools")
                    : (isRTL ? 'الأدوات' : 'Tools')
                  }
                </h2>
                <span className="text-gray-400 text-sm">
                  {totalCount} {isRTL ? 'أداة' : 'tools'}
                </span>
              </div>

              {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {[...Array(8)].map((_, i) => (
                    <Skeleton key={i} className="h-72 rounded-xl bg-gray-800" />
                  ))}
                </div>
              ) : displayTools.length === 0 ? (
                <div className="text-center py-20">
                  <Search className="h-16 w-16 text-gray-600 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-white mb-2">
                    {isRTL ? 'لم يتم العثور على أدوات' : 'No tools found'}
                  </h3>
                  <p className="text-gray-400 mb-4">
                    {isRTL ? 'جرب البحث بكلمات مختلفة' : 'Try searching with different keywords'}
                  </p>
                  <Button 
                    variant="outline" 
                    onClick={() => { setSearchQuery(''); setActiveSection('all'); }}
                    className="border-gray-700 text-gray-300 hover:bg-gray-800"
                  >
                    {isRTL ? 'مسح البحث' : 'Clear Search'}
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {displayTools.map((tool) => (
                    <AIToolCard key={tool.id} tool={tool} />
                  ))}
                </div>
              )}

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-10 flex justify-center">
                  <Pagination>
                    <PaginationContent className="bg-transparent">
                      <PaginationItem>
                        <PaginationPrevious 
                          onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                          className={`text-gray-300 hover:bg-gray-800 ${currentPage === 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'}`}
                        />
                      </PaginationItem>
                      
                      {[...Array(Math.min(5, totalPages))].map((_, i) => {
                        let pageNum;
                        if (totalPages <= 5) {
                          pageNum = i + 1;
                        } else if (currentPage <= 3) {
                          pageNum = i + 1;
                        } else if (currentPage >= totalPages - 2) {
                          pageNum = totalPages - 4 + i;
                        } else {
                          pageNum = currentPage - 2 + i;
                        }
                        
                        return (
                          <PaginationItem key={pageNum}>
                            <PaginationLink
                              onClick={() => setCurrentPage(pageNum)}
                              isActive={currentPage === pageNum}
                              className={`cursor-pointer ${
                                currentPage === pageNum 
                                  ? 'bg-purple-600 text-white border-purple-600' 
                                  : 'text-gray-300 hover:bg-gray-800'
                              }`}
                            >
                              {pageNum}
                            </PaginationLink>
                          </PaginationItem>
                        );
                      })}
                      
                      <PaginationItem>
                        <PaginationNext 
                          onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                          className={`text-gray-300 hover:bg-gray-800 ${currentPage === totalPages ? 'pointer-events-none opacity-50' : 'cursor-pointer'}`}
                        />
                      </PaginationItem>
                    </PaginationContent>
                  </Pagination>
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default AITools;
