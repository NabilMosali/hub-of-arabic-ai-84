import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, Grid, List, SlidersHorizontal, Clock, Star, TrendingUp, Layers, X, Smartphone, Sparkles, ChevronLeft, ChevronRight } from 'lucide-react';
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

// Main categories with icons
const mainCategories = [
  { id: 'top100', label: 'Top 100', labelAr: 'أفضل 100', icon: TrendingUp, color: 'from-purple-600 to-purple-500' },
  { id: 'latest', label: 'Latest Tools', labelAr: 'أحدث الأدوات', icon: Clock, color: 'from-gray-600 to-gray-500' },
  { id: 'featured', label: 'Featured', labelAr: 'أدوات مميزة', icon: Star, color: 'from-gray-600 to-gray-500' },
  { id: 'mobile', label: 'Mobile Apps', labelAr: 'ادوات الهواتف الذكية', icon: Smartphone, color: 'from-gray-600 to-gray-500' },
];

// Tool categories
const toolCategories = [
  { id: 'image', labelAr: 'إنشاء الصور', label: 'Image Generation' },
  { id: 'video', labelAr: 'إنشاء الفيديو', label: 'Video Creation' },
  { id: 'audio', labelAr: 'الصوتيات', label: 'Audio' },
  { id: 'writing', labelAr: 'الكتابة', label: 'Writing' },
  { id: 'chatbot', labelAr: 'المحادثة', label: 'Chatbot' },
  { id: 'code', labelAr: 'التطوير والبرمجة', label: 'Development' },
  { id: 'design', labelAr: 'التصميم', label: 'Design' },
  { id: 'marketing', labelAr: 'التسويق', label: 'Marketing' },
  { id: 'education', labelAr: 'التعليم', label: 'Education' },
  { id: 'productivity', labelAr: 'الإنتاجية', label: 'Productivity' },
  { id: 'translation', labelAr: 'الترجمة', label: 'Translation' },
  { id: 'research', labelAr: 'البحث', label: 'Research' },
  { id: 'analysis', labelAr: 'التحليلات', label: 'Analytics' },
  { id: 'automation', labelAr: 'الأتمتة', label: 'Automation' },
];

// Pricing filters
const pricingFilters = [
  { id: 'all', label: 'All', labelAr: 'الكل' },
  { id: 'free', label: 'Free', labelAr: 'مجاني' },
  { id: 'freemium', label: 'Freemium', labelAr: 'مجاني + مدفوع' },
  { id: 'paid', label: 'Paid', labelAr: 'مدفوع' },
];

const AITools = () => {
  const { t, isRTL } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSection, setActiveSection] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedPricing, setSelectedPricing] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [rawTools, setRawTools] = useState<any[]>([]);
  const [latestTools, setLatestTools] = useState<any[]>([]);
  const [topTools, setTopTools] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [categoryCounts, setCategoryCounts] = useState<Record<string, number>>({});
  const itemsPerPage = 24;

  // Handle URL params
  useEffect(() => {
    const categoryParam = searchParams.get('category');
    const sectionParam = searchParams.get('section');
    if (categoryParam) {
      setSelectedCategory(categoryParam);
    }
    if (sectionParam) {
      setActiveSection(sectionParam);
    }
  }, [searchParams]);

  // Fetch category counts
  useEffect(() => {
    const fetchCategoryCounts = async () => {
      const counts: Record<string, number> = {};
      for (const cat of toolCategories) {
        const { count } = await supabase
          .from('ai_tools')
          .select('*', { count: 'exact', head: true })
          .or(`category.ilike.%${cat.id}%,category.ilike.%${cat.labelAr}%`);
        counts[cat.id] = count || 0;
      }
      setCategoryCounts(counts);
    };
    fetchCategoryCounts();
  }, []);

  // Fetch latest and top tools for sections
  useEffect(() => {
    const fetchSectionTools = async () => {
      // Latest tools
      const { data: latest } = await supabase
        .from('ai_tools')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(8);
      setLatestTools(latest || []);

      // Top rated tools
      const { data: top } = await supabase
        .from('ai_tools')
        .select('*')
        .eq('featured', true)
        .order('rating', { ascending: false })
        .limit(8);
      setTopTools(top || []);
    };
    fetchSectionTools();
  }, []);

  // Fetch main tools with filters
  useEffect(() => {
    const fetchTools = async () => {
      setLoading(true);
      try {
        let query = supabase
          .from('ai_tools')
          .select('*', { count: 'exact' });

        // Apply section filter
        if (activeSection === 'latest') {
          query = query.order('created_at', { ascending: false });
        } else if (activeSection === 'top100') {
          query = query.order('rating', { ascending: false });
        } else if (activeSection === 'featured') {
          query = query.eq('featured', true);
        }

        // Apply category filter
        if (selectedCategory !== 'all') {
          const cat = toolCategories.find(c => c.id === selectedCategory);
          if (cat) {
            query = query.or(`category.ilike.%${selectedCategory}%,category.ilike.%${cat.labelAr}%`);
          }
        }

        // Apply pricing filter
        if (selectedPricing !== 'all') {
          query = query.ilike('pricing', `%${selectedPricing}%`);
        }

        // Apply search
        if (searchQuery.trim()) {
          query = query.or(`name.ilike.%${searchQuery}%,name_ar.ilike.%${searchQuery}%,description.ilike.%${searchQuery}%,description_ar.ilike.%${searchQuery}%`);
        }

        // Default sorting
        if (activeSection !== 'latest' && activeSection !== 'top100') {
          query = query.order('created_at', { ascending: false });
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
  }, [currentPage, activeSection, selectedCategory, selectedPricing, searchQuery]);

  // Transform tools for display - Keep English names always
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
      name: tool.name, // Always use English name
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
      featured: tool.featured
    };
  };

  const displayTools = useMemo(() => rawTools.map(transformTool), [rawTools, isRTL]);
  const displayLatestTools = useMemo(() => latestTools.map(transformTool), [latestTools, isRTL]);
  const displayTopTools = useMemo(() => topTools.map(transformTool), [topTools, isRTL]);

  const totalPages = Math.ceil(totalCount / itemsPerPage);

  // Reset page on filter change
  useEffect(() => {
    setCurrentPage(1);
  }, [activeSection, selectedCategory, selectedPricing, searchQuery]);

  const clearFilters = () => {
    setSearchQuery('');
    setActiveSection('all');
    setSelectedCategory('all');
    setSelectedPricing('all');
    setSearchParams({});
  };

  const handleCategoryClick = (categoryId: string) => {
    setSelectedCategory(categoryId);
    setActiveSection('all');
    setSearchParams({ category: categoryId });
  };

  const handleSectionClick = (sectionId: string) => {
    setActiveSection(sectionId);
    setSelectedCategory('all');
    setSearchParams({ section: sectionId });
  };

  const hasActiveFilters = activeSection !== 'all' || selectedCategory !== 'all' || selectedPricing !== 'all' || searchQuery;

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section with Video Background */}
      <section className="relative py-24 md:py-32 overflow-hidden">
        {/* Background Video */}
        <video
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
          poster="https://wakeb.tech/_nuxt/hero-section.DiDkcUKb.png"
        >
          <source src="https://wakeb.tech/backend/home/home.mp4" type="video/mp4" />
        </video>
        
        {/* Overlay for readability */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/60 to-background" />

        <div className="container mx-auto px-4 relative z-10">
          {/* Title */}
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 bg-primary/20 backdrop-blur-md text-white border border-primary/40 px-5 py-2 rounded-full mb-6">
              <Sparkles className="h-4 w-4 text-primary" />
              <span className="text-sm font-semibold">
                {isRTL ? 'دليل أدوات الذكاء الاصطناعي الشامل' : 'Comprehensive AI Tools Directory'}
              </span>
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4 drop-shadow-[0_4px_8px_rgba(0,0,0,0.5)]">
              {isRTL ? 'اكتشف أدوات الذكاء الاصطناعي' : 'Discover AI Tools'}
            </h1>
            <p className="text-lg md:text-xl text-white/90 max-w-2xl mx-auto drop-shadow-md">
              {isRTL 
                ? `أكثر من ${totalCount} أداة ذكاء اصطناعي، ابق على اطلاع مع دليلنا الشامل`
                : `Over ${totalCount} AI tools, stay updated with our comprehensive directory`
              }
            </p>
          </div>

          {/* Search Box */}
          <div className="max-w-2xl mx-auto mb-10">
            <div className="relative">
              <Search className="absolute left-4 rtl:right-4 rtl:left-auto top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <Input
                placeholder={isRTL ? 'ابحث عن أدوات الذكاء الاصطناعي...' : 'Search AI tools...'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-14 pl-12 rtl:pr-12 rtl:pl-4 bg-white/10 backdrop-blur-md border-white/20 text-white placeholder:text-white/60 rounded-2xl text-lg focus:ring-2 focus:ring-primary focus:border-transparent shadow-xl"
              />
            </div>
          </div>

          {/* Main Section Buttons */}
          <div className="flex flex-wrap justify-center gap-3 mb-8">
            {mainCategories.map((section) => {
              const Icon = section.icon;
              const isActive = activeSection === section.id;
              return (
                <Button
                  key={section.id}
                  onClick={() => handleSectionClick(section.id)}
                  className={`px-5 py-3 h-auto rounded-xl transition-all duration-300 ${
                    isActive 
                      ? 'bg-gradient-to-r from-primary to-purple-600 text-white shadow-lg shadow-primary/30'
                      : 'bg-white/10 backdrop-blur-md text-white hover:bg-white/20 border border-white/20'
                  }`}
                  variant="ghost"
                >
                  <Icon className="h-4 w-4 mr-2 rtl:ml-2 rtl:mr-0" />
                  {isRTL ? section.labelAr : section.label}
                </Button>
              );
            })}
          </div>

          {/* Category Tags */}
          <div className="flex flex-wrap justify-center gap-2 max-w-4xl mx-auto">
            {toolCategories.map((category) => {
              const isActive = selectedCategory === category.id;
              return (
                <Button
                  key={category.id}
                  onClick={() => handleCategoryClick(category.id)}
                  variant="ghost"
                  className={`px-4 py-2 h-auto rounded-full text-sm transition-all ${
                    isActive
                      ? 'bg-primary text-white'
                      : 'bg-white/10 backdrop-blur-md text-white hover:bg-white/20 border border-white/20'
                  }`}
                >
                  {isRTL ? category.labelAr : category.label}
                  {categoryCounts[category.id] > 0 && (
                    <span className="ml-1.5 rtl:mr-1.5 rtl:ml-0 text-xs opacity-70">
                      ({categoryCounts[category.id]})
                    </span>
                  )}
                </Button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        {/* Show sections only when no filters active */}
        {!hasActiveFilters && (
          <>
            {/* Latest Tools Section */}
            <section className="mb-12">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-primary/10">
                    <Clock className="h-5 w-5 text-primary" />
                  </div>
                  <h2 className="text-2xl font-bold text-foreground">
                    {isRTL ? 'أحدث الأدوات' : 'Latest Tools'}
                  </h2>
                </div>
                <Button
                  variant="ghost"
                  onClick={() => handleSectionClick('latest')}
                  className="text-primary hover:text-primary/80"
                >
                  {isRTL ? 'عرض الكل' : 'View All'}
                  {isRTL ? <ChevronLeft className="h-4 w-4 mr-1" /> : <ChevronRight className="h-4 w-4 ml-1" />}
                </Button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {displayLatestTools.slice(0, 8).map((tool) => (
                  <AIToolCard key={tool.id} tool={tool} />
                ))}
              </div>
            </section>

            {/* Featured Tools Section */}
            <section className="mb-12">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-yellow-500/10">
                    <Star className="h-5 w-5 text-yellow-500" />
                  </div>
                  <h2 className="text-2xl font-bold text-foreground">
                    {isRTL ? 'أفضل الأدوات' : 'Top Rated Tools'}
                  </h2>
                </div>
                <Button
                  variant="ghost"
                  onClick={() => handleSectionClick('featured')}
                  className="text-primary hover:text-primary/80"
                >
                  {isRTL ? 'عرض الكل' : 'View All'}
                  {isRTL ? <ChevronLeft className="h-4 w-4 mr-1" /> : <ChevronRight className="h-4 w-4 ml-1" />}
                </Button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {displayTopTools.slice(0, 8).map((tool) => (
                  <AIToolCard key={tool.id} tool={tool} featured />
                ))}
              </div>
            </section>

            {/* Categories Section */}
            <section className="mb-12">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 rounded-xl bg-purple-500/10">
                  <Layers className="h-5 w-5 text-purple-500" />
                </div>
                <h2 className="text-2xl font-bold text-foreground">
                  {isRTL ? 'تصفح حسب الأقسام' : 'Browse by Category'}
                </h2>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-7 gap-4">
                {toolCategories.map((category) => (
                  <Button
                    key={category.id}
                    onClick={() => handleCategoryClick(category.id)}
                    variant="outline"
                    className="flex flex-col items-center justify-center h-24 rounded-xl border-border hover:border-primary hover:bg-primary/5 transition-all group"
                  >
                    <span className="font-medium text-foreground group-hover:text-primary mb-1">
                      {isRTL ? category.labelAr : category.label}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {categoryCounts[category.id] || 0} {isRTL ? 'أداة' : 'tools'}
                    </span>
                  </Button>
                ))}
              </div>
            </section>
          </>
        )}

        {/* Filters Bar (when filters active) */}
        {hasActiveFilters && (
          <div className="mb-8">
            {/* Active Filters */}
            <div className="flex flex-wrap items-center gap-3 mb-6">
              <span className="text-sm text-muted-foreground">
                {isRTL ? 'الفلاتر النشطة:' : 'Active filters:'}
              </span>
              {activeSection !== 'all' && (
                <Badge variant="secondary" className="flex items-center gap-1 px-3 py-1">
                  {mainCategories.find(s => s.id === activeSection)?.[isRTL ? 'labelAr' : 'label']}
                  <X className="h-3 w-3 cursor-pointer" onClick={() => setActiveSection('all')} />
                </Badge>
              )}
              {selectedCategory !== 'all' && (
                <Badge variant="secondary" className="flex items-center gap-1 px-3 py-1">
                  {toolCategories.find(c => c.id === selectedCategory)?.[isRTL ? 'labelAr' : 'label']}
                  <X className="h-3 w-3 cursor-pointer" onClick={() => setSelectedCategory('all')} />
                </Badge>
              )}
              {selectedPricing !== 'all' && (
                <Badge variant="secondary" className="flex items-center gap-1 px-3 py-1">
                  {pricingFilters.find(p => p.id === selectedPricing)?.[isRTL ? 'labelAr' : 'label']}
                  <X className="h-3 w-3 cursor-pointer" onClick={() => setSelectedPricing('all')} />
                </Badge>
              )}
              {searchQuery && (
                <Badge variant="secondary" className="flex items-center gap-1 px-3 py-1">
                  "{searchQuery}"
                  <X className="h-3 w-3 cursor-pointer" onClick={() => setSearchQuery('')} />
                </Badge>
              )}
              <Button variant="ghost" size="sm" onClick={clearFilters} className="text-destructive hover:text-destructive">
                {isRTL ? 'مسح الكل' : 'Clear all'}
              </Button>
            </div>

            {/* Pricing Filter + View Controls */}
            <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-border">
              <div className="flex items-center gap-2">
                {pricingFilters.map((filter) => (
                  <Button
                    key={filter.id}
                    onClick={() => setSelectedPricing(filter.id)}
                    variant={selectedPricing === filter.id ? 'default' : 'outline'}
                    size="sm"
                    className="rounded-full"
                  >
                    {isRTL ? filter.labelAr : filter.label}
                  </Button>
                ))}
              </div>

              <div className="flex items-center gap-4">
                <span className="text-sm text-muted-foreground">
                  {totalCount} {isRTL ? 'أداة' : 'tools'}
                </span>
                <div className="flex items-center border border-border rounded-lg p-1">
                  <Button
                    variant={viewMode === 'grid' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setViewMode('grid')}
                  >
                    <Grid className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={viewMode === 'list' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setViewMode('list')}
                  >
                    <List className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tools Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-card border border-border rounded-2xl overflow-hidden animate-pulse">
                <div className="h-40 bg-muted" />
                <div className="p-5 space-y-3">
                  <div className="h-5 bg-muted rounded w-2/3 mx-auto" />
                  <div className="h-4 bg-muted rounded w-full" />
                  <div className="h-4 bg-muted rounded w-4/5" />
                  <div className="flex gap-2 justify-center">
                    <div className="h-6 bg-muted rounded-full w-16" />
                    <div className="h-6 bg-muted rounded-full w-20" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : hasActiveFilters ? (
          <>
            {/* Filtered Results */}
            {displayTools.length > 0 ? (
              <div className={viewMode === 'grid' 
                ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6'
                : 'space-y-4'
              }>
                {displayTools.map((tool) => (
                  <AIToolCard key={tool.id} tool={tool} />
                ))}
              </div>
            ) : (
              <div className="text-center py-16">
                <Sparkles className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-foreground mb-2">
                  {isRTL ? 'لم يتم العثور على أدوات' : 'No tools found'}
                </h3>
                <p className="text-muted-foreground mb-6">
                  {isRTL ? 'جرب تغيير معايير البحث أو الفلاتر' : 'Try adjusting your search or filters'}
                </p>
                <Button onClick={clearFilters}>
                  {isRTL ? 'مسح الفلاتر' : 'Clear Filters'}
                </Button>
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center mt-12">
                <Pagination>
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious
                        href="#"
                        onClick={(e) => {
                          e.preventDefault();
                          if (currentPage > 1) setCurrentPage(currentPage - 1);
                        }}
                        className={currentPage === 1 ? 'pointer-events-none opacity-50' : ''}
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
                            href="#"
                            onClick={(e) => {
                              e.preventDefault();
                              setCurrentPage(pageNum);
                            }}
                            isActive={currentPage === pageNum}
                          >
                            {pageNum}
                          </PaginationLink>
                        </PaginationItem>
                      );
                    })}
                    <PaginationItem>
                      <PaginationNext
                        href="#"
                        onClick={(e) => {
                          e.preventDefault();
                          if (currentPage < totalPages) setCurrentPage(currentPage + 1);
                        }}
                        className={currentPage === totalPages ? 'pointer-events-none opacity-50' : ''}
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              </div>
            )}
          </>
        ) : null}

        {/* All Tools Section (at the bottom of homepage view) */}
        {!hasActiveFilters && (
          <section className="mt-12">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-foreground">
                {isRTL ? 'جميع الأدوات' : 'All Tools'}
              </h2>
              <span className="text-muted-foreground">
                {totalCount} {isRTL ? 'أداة' : 'tools'}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {displayTools.map((tool) => (
                <AIToolCard key={tool.id} tool={tool} />
              ))}
            </div>

            {/* Pagination for All Tools */}
            {totalPages > 1 && (
              <div className="flex justify-center mt-12">
                <Pagination>
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious
                        href="#"
                        onClick={(e) => {
                          e.preventDefault();
                          if (currentPage > 1) setCurrentPage(currentPage - 1);
                        }}
                        className={currentPage === 1 ? 'pointer-events-none opacity-50' : ''}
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
                            href="#"
                            onClick={(e) => {
                              e.preventDefault();
                              setCurrentPage(pageNum);
                            }}
                            isActive={currentPage === pageNum}
                          >
                            {pageNum}
                          </PaginationLink>
                        </PaginationItem>
                      );
                    })}
                    <PaginationItem>
                      <PaginationNext
                        href="#"
                        onClick={(e) => {
                          e.preventDefault();
                          if (currentPage < totalPages) setCurrentPage(currentPage + 1);
                        }}
                        className={currentPage === totalPages ? 'pointer-events-none opacity-50' : ''}
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
};

export default AITools;
