import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, Grid, List, Clock, Star, TrendingUp, Layers, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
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

const AITools = () => {
  const { t, isRTL } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSection, setActiveSection] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [rawTools, setRawTools] = useState<any[]>([]);
  const [latestTools, setLatestTools] = useState<any[]>([]);
  const [featuredTools, setFeaturedTools] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const itemsPerPage = 24;

  // Quick sections
  const quickSections = [
    { id: 'all', label: 'All', labelAr: 'الكل', icon: Grid },
    { id: 'latest', label: 'Latest', labelAr: 'الأحدث', icon: Clock },
    { id: 'featured', label: 'Featured', labelAr: 'مميزة', icon: Star },
    { id: 'top', label: 'Top Rated', labelAr: 'الأعلى تقييماً', icon: TrendingUp },
  ];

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
        .limit(8);
      setLatestTools(latest || []);

      const { data: featured } = await supabase
        .from('ai_tools')
        .select('*')
        .eq('featured', true)
        .order('rating', { ascending: false })
        .limit(8);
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
        } else if (activeSection === 'top') {
          query = query.order('rating', { ascending: false });
        } else if (activeSection === 'featured') {
          query = query.eq('featured', true);
        } else {
          query = query.order('created_at', { ascending: false });
        }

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
  }, [currentPage, activeSection, searchQuery]);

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

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative py-16 md:py-20 overflow-hidden bg-gradient-to-br from-primary/5 via-background to-purple-500/5">
        <div className="container mx-auto px-4 relative z-10">
          {/* Title */}
          <div className="text-center mb-8">
            <Badge variant="outline" className="mb-4 px-4 py-2">
              <Sparkles className="h-4 w-4 mr-2 text-primary" />
              {isRTL ? 'دليل أدوات الذكاء الاصطناعي' : 'AI Tools Directory'}
            </Badge>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
              {isRTL ? 'أدوات الذكاء الاصطناعي' : 'AI Tools'}
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              {isRTL 
                ? `اكتشف ${totalCount}+ أداة ذكاء اصطناعي لتحسين إنتاجيتك`
                : `Discover ${totalCount}+ AI tools to boost your productivity`
              }
            </p>
          </div>

          {/* Search Box */}
          <div className="max-w-2xl mx-auto mb-6">
            <div className="relative">
              <Search className="absolute left-4 rtl:right-4 rtl:left-auto top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder={isRTL ? 'ابحث عن أداة...' : 'Search for a tool...'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-12 pl-12 rtl:pr-12 rtl:pl-4 bg-card border rounded-xl"
              />
            </div>
          </div>

          {/* Quick Sections */}
          <div className="flex justify-center gap-2 flex-wrap mb-4">
            {quickSections.map((section) => {
              const Icon = section.icon;
              return (
                <Button
                  key={section.id}
                  variant={activeSection === section.id ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleSectionChange(section.id)}
                  className="gap-2"
                >
                  <Icon className="h-4 w-4" />
                  {isRTL ? section.labelAr : section.label}
                </Button>
              );
            })}
          </div>

          {/* Browse Categories Link */}
          <div className="text-center">
            <Link to="/categories">
              <Button variant="link" className="text-primary gap-2">
                <Layers className="h-4 w-4" />
                {isRTL ? 'تصفح جميع التصنيفات' : 'Browse All Categories'}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-8 px-4">
        <div className="container mx-auto max-w-7xl">
          {/* Results Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="text-sm text-muted-foreground">
              {isRTL ? `عرض ${displayTools.length} من ${totalCount} أداة` : `Showing ${displayTools.length} of ${totalCount} tools`}
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant={viewMode === 'grid' ? 'default' : 'ghost'}
                size="icon"
                onClick={() => setViewMode('grid')}
              >
                <Grid className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'ghost'}
                size="icon"
                onClick={() => setViewMode('list')}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Featured & Latest Sections (only when no search) */}
          {!searchQuery && activeSection === 'all' && (
            <>
              {/* Latest Tools */}
              {displayLatestTools.length > 0 && (
                <div className="mb-12">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-bold flex items-center gap-2">
                      <Clock className="h-5 w-5 text-primary" />
                      {isRTL ? 'أحدث الأدوات' : 'Latest Tools'}
                    </h2>
                    <Button variant="ghost" size="sm" onClick={() => handleSectionChange('latest')}>
                      {isRTL ? 'عرض الكل' : 'View All'}
                    </Button>
                  </div>
                  <div className={`grid gap-4 ${viewMode === 'grid' ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4' : 'grid-cols-1'}`}>
                    {displayLatestTools.slice(0, 4).map((tool) => (
                      <AIToolCard key={tool.id} tool={tool} />
                    ))}
                  </div>
                </div>
              )}

              {/* Featured Tools */}
              {displayFeaturedTools.length > 0 && (
                <div className="mb-12">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-bold flex items-center gap-2">
                      <Star className="h-5 w-5 text-primary" />
                      {isRTL ? 'أدوات مميزة' : 'Featured Tools'}
                    </h2>
                    <Button variant="ghost" size="sm" onClick={() => handleSectionChange('featured')}>
                      {isRTL ? 'عرض الكل' : 'View All'}
                    </Button>
                  </div>
                  <div className={`grid gap-4 ${viewMode === 'grid' ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4' : 'grid-cols-1'}`}>
                    {displayFeaturedTools.slice(0, 4).map((tool) => (
                      <AIToolCard key={tool.id} tool={tool} />
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {/* All Tools Grid */}
          <div>
            <h2 className="text-xl font-bold mb-4">
              {activeSection === 'all' && !searchQuery 
                ? (isRTL ? 'جميع الأدوات' : 'All Tools')
                : activeSection === 'latest'
                ? (isRTL ? 'أحدث الأدوات' : 'Latest Tools')
                : activeSection === 'featured'
                ? (isRTL ? 'أدوات مميزة' : 'Featured Tools')
                : activeSection === 'top'
                ? (isRTL ? 'الأعلى تقييماً' : 'Top Rated')
                : (isRTL ? 'نتائج البحث' : 'Search Results')
              }
            </h2>

            {loading ? (
              <div className={`grid gap-4 ${viewMode === 'grid' ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4' : 'grid-cols-1'}`}>
                {[...Array(8)].map((_, i) => (
                  <Skeleton key={i} className="h-48 rounded-xl" />
                ))}
              </div>
            ) : displayTools.length === 0 ? (
              <div className="text-center py-20">
                <Search className="h-16 w-16 text-muted-foreground mx-auto mb-4 opacity-50" />
                <h3 className="text-xl font-semibold mb-2">
                  {isRTL ? 'لم يتم العثور على أدوات' : 'No tools found'}
                </h3>
                <p className="text-muted-foreground mb-4">
                  {isRTL ? 'جرب البحث بكلمات مختلفة' : 'Try searching with different keywords'}
                </p>
                <Button variant="outline" onClick={() => setSearchQuery('')}>
                  {isRTL ? 'مسح البحث' : 'Clear Search'}
                </Button>
              </div>
            ) : (
              <div className={`grid gap-4 ${viewMode === 'grid' ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4' : 'grid-cols-1'}`}>
                {displayTools.map((tool) => (
                  <AIToolCard key={tool.id} tool={tool} />
                ))}
              </div>
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-8 flex justify-center">
              <Pagination>
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious 
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      className={currentPage === 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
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
                          className="cursor-pointer"
                        >
                          {pageNum}
                        </PaginationLink>
                      </PaginationItem>
                    );
                  })}
                  
                  <PaginationItem>
                    <PaginationNext 
                      onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                      className={currentPage === totalPages ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default AITools;
