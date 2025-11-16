import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Filter, Grid, List, SlidersHorizontal } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import AIToolCard from '@/components/common/AIToolCard';
import QuickLinks from '@/components/common/QuickLinks';
import { useLanguage } from '@/contexts/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import aiToolsBg from '@/assets/ai-tools-bg.jpg';
import { Layers } from 'lucide-react';

const AITools = () => {
  const { t, isRTL } = useLanguage();
  const [searchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedPricing, setSelectedPricing] = useState('all');
  const [selectedLanguage, setSelectedLanguage] = useState('all');
  const [sortBy, setSortBy] = useState('latest');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [allTools, setAllTools] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 24;

  // Handle category from URL params
  useEffect(() => {
    const categoryParam = searchParams.get('category');
    if (categoryParam) {
      setSelectedCategory(categoryParam);
    }
  }, [searchParams]);

  // جلب البيانات من Supabase
  useEffect(() => {
    const fetchTools = async () => {
      try {
        console.log('Fetching AI tools from database...');
        
        // Set timeout for the query
        const timeoutPromise = new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Request timeout')), 10000)
        );
        
        const queryPromise = supabase
          .from('ai_tools')
          .select('*')
          .order('created_at', { ascending: false });

        const { data, error } = await Promise.race([queryPromise, timeoutPromise]) as any;

        if (error) {
          console.error('Supabase error:', error);
          throw error;
        }

        console.log('Fetched data:', data?.length, 'tools');

        // تحويل البيانات إلى الشكل المطلوب
        const formattedTools = data?.map((tool: any) => {
          // استخدام شعار حقيقي من Clearbit أو Google Favicons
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
            name: isRTL ? (tool.name_ar || tool.name) : tool.name,
            description: isRTL ? (tool.description_ar || tool.description || '') : (tool.description || tool.description_ar || ''),
            category: tool.category,
            pricing: tool.pricing?.toLowerCase() || 'free',
            website: tool.website,
            logo: logo,
            rating: tool.rating || 4.5,
            users: tool.users || '1000+',
            supportedLanguages: tool.supported_languages || [],
            features: tool.features || [],
            country: tool.country || 'Unknown',
            addedDate: tool.created_at
          };
        }) || [];

        console.log('Loaded tools from database:', formattedTools.length);
        if (formattedTools.length > 0) {
          setAllTools(formattedTools);
        }
      } catch (error) {
        console.error('Error fetching tools:', error);
        // في حالة الخطأ، لا تفعل شيء - سيستخدم الكود sample data
      } finally {
        setLoading(false);
      }
    };

    fetchTools();
  }, [isRTL]);

  // البيانات النموذجية كـ fallback
  const sampleTools = [
    {
      id: '1',
      name: 'ChatGPT',
      description: isRTL 
        ? 'نموذج ذكي للمحادثة من OpenAI يساعد في الكتابة والإجابة على الأسئلة والبرمجة والمهام الإبداعية مع دعم ممتاز للغة العربية.'
        : 'Advanced AI conversational model from OpenAI that helps with writing, answering questions, coding, and creative tasks with excellent Arabic support.',
      category: 'chatbot',
      pricing: 'freemium' as const,
      website: 'https://chat.openai.com',
      logo: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=64&h=64&fit=crop&crop=center',
      rating: 4.8,
      users: '100M',
      supportedLanguages: ['English', 'Arabic'],
      features: ['Text Generation', 'Code Writing', 'Analysis', 'Translation'],
      country: 'US',
      addedDate: '2024-01-01'
    },
    {
      id: '2',
      name: 'Midjourney',
      description: isRTL
        ? 'أداة توليد الصور بالذكاء الاصطناعي تنتج صوراً فنية عالية الجودة من النصوص مع إمكانيات إبداعية لا محدودة.'
        : 'AI image generation tool that produces high-quality artistic images from text prompts with unlimited creative possibilities.',
      category: 'image',
      pricing: 'paid' as const,
      website: 'https://midjourney.com',
      logo: 'https://images.unsplash.com/photo-1633356122102-3fe601e05bd2?w=64&h=64&fit=crop&crop=center',
      rating: 4.7,
      users: '20M',
      supportedLanguages: ['English'],
      features: ['Image Generation', 'Art Creation', 'Style Transfer', 'High Resolution'],
      country: 'US',
      addedDate: '2024-01-02'
    },
    {
      id: '3',
      name: 'Claude',
      description: isRTL
        ? 'مساعد ذكي من Anthropic يتميز بقدرات متقدمة في التحليل والكتابة مع التركيز على الأمان والدقة.'
        : 'Advanced AI assistant from Anthropic with superior analysis and writing capabilities, focused on safety and accuracy.',
      category: 'chatbot',
      pricing: 'freemium' as const,
      website: 'https://claude.ai',
      logo: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=64&h=64&fit=crop&crop=center',
      rating: 4.6,
      users: '10M',
      supportedLanguages: ['English', 'Arabic'],
      features: ['Analysis', 'Code Review', 'Writing', 'Research'],
      country: 'US',
      addedDate: '2024-01-03'
    },
    {
      id: '4',
      name: 'Writesonic',
      description: isRTL
        ? 'منصة توحد أدوات الذكاء الاصطناعي للكتابة التسويقية مع دعم اللغة العربية ومجموعة واسعة من القوالب.'
        : 'Unified AI writing platform for marketing content with Arabic support and a wide range of templates.',
      category: 'writing',
      pricing: 'freemium' as const,
      website: 'https://writesonic.com',
      logo: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?w=64&h=64&fit=crop&crop=center',
      rating: 4.5,
      users: '5M',
      supportedLanguages: ['English', 'Arabic'],
      features: ['Content Creation', 'SEO Writing', 'Translation', 'Templates'],
      country: 'US',
      addedDate: '2024-01-04'
    },
    {
      id: '5',
      name: 'Runway ML',
      description: isRTL
        ? 'منصة شاملة لإنتاج وتحرير الفيديو بالذكاء الاصطناعي مع ميزات متقدمة للمبدعين والمحترفين.'
        : 'Comprehensive AI video generation and editing platform with advanced features for creators and professionals.',
      category: 'video',
      pricing: 'freemium' as const,
      website: 'https://runwayml.com',
      logo: 'https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=64&h=64&fit=crop&crop=center',
      rating: 4.6,
      users: '5M',
      supportedLanguages: ['English'],
      features: ['Video Generation', 'Motion Graphics', 'AI Editing', 'Real-time'],
      country: 'US',
      addedDate: '2024-01-05'
    },
    {
      id: '6',
      name: 'GitHub Copilot',
      description: isRTL
        ? 'مساعد برمجة ذكي من GitHub يساعد المطورين في كتابة الكود بكفاءة أعلى مع دعم معظم لغات البرمجة.'
        : 'AI coding assistant from GitHub that helps developers write code more efficiently with support for most programming languages.',
      category: 'code',
      pricing: 'paid' as const,
      website: 'https://github.com/features/copilot',
      logo: 'https://images.unsplash.com/photo-1618401471353-b98afee0b2eb?w=64&h=64&fit=crop&crop=center',
      rating: 4.4,
      users: '1M',
      supportedLanguages: ['English'],
      features: ['Code Completion', 'Code Generation', 'Debugging', 'Documentation'],
      country: 'US',
      addedDate: '2024-01-06'
    }
  ];

  const categories = [
    { value: 'all', label: t('tools.filter.all') },
    { value: 'writing', label: t('category.writing') },
    { value: 'image', label: t('category.image') },
    { value: 'video', label: t('category.video') },
    { value: 'code', label: t('category.code') },
    { value: 'chatbot', label: t('category.chatbot') },
    { value: 'productivity', label: t('category.productivity') },
    { value: 'analysis', label: t('category.analysis') },
    { value: 'marketing', label: t('category.marketing') },
  ];

  const pricingOptions = [
    { value: 'all', label: t('tools.filter.all') },
    { value: 'free', label: t('tools.filter.free') },
    { value: 'paid', label: t('tools.filter.paid') },
    { value: 'freemium', label: t('tools.filter.freemium') },
  ];

  const languageOptions = [
    { value: 'all', label: t('tools.filter.all') },
    { value: 'arabic', label: t('tools.badge.arabic') },
    { value: 'english', label: 'English Only' },
  ];

  const sortOptions = [
    { value: 'latest', label: isRTL ? 'الأحدث أولاً' : 'Latest First' },
    { value: 'popular', label: isRTL ? 'الأكثر شعبية' : 'Most Popular' },
    { value: 'rating', label: isRTL ? 'الأعلى تقييماً' : 'Highest Rated' },
    { value: 'name', label: isRTL ? 'الاسم (أ-ي)' : 'Name (A-Z)' },
  ];

  const filteredTools = useMemo(() => {
    const toolsToFilter = allTools.length > 0 ? allTools : sampleTools;
    let filtered = toolsToFilter.filter(tool => {
      const matchesSearch = tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           tool.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === 'all' || tool.category === selectedCategory;
      const matchesPricing = selectedPricing === 'all' || tool.pricing === selectedPricing;
      const matchesLanguage = selectedLanguage === 'all' || 
                             (selectedLanguage === 'arabic' && tool.supportedLanguages.includes('Arabic')) ||
                             (selectedLanguage === 'english' && !tool.supportedLanguages.includes('Arabic'));

      return matchesSearch && matchesCategory && matchesPricing && matchesLanguage;
    });

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'latest':
          return new Date(b.addedDate).getTime() - new Date(a.addedDate).getTime();
        case 'popular':
          return parseInt(b.users.replace(/\D/g, '')) - parseInt(a.users.replace(/\D/g, ''));
        case 'rating':
          return (b.rating || 0) - (a.rating || 0);
        case 'name':
          return a.name.localeCompare(b.name);
        default:
          return 0;
      }
    });

    return filtered;
  }, [allTools, sampleTools, searchQuery, selectedCategory, selectedPricing, selectedLanguage, sortBy]);

  // حساب الصفحات
  const totalPages = Math.ceil(filteredTools.length / itemsPerPage);
  const paginatedTools = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredTools.slice(startIndex, endIndex);
  }, [filteredTools, currentPage, itemsPerPage]);

  // إعادة تعيين الصفحة عند تغيير الفلاتر
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedCategory, selectedPricing, selectedLanguage, sortBy]);

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedPricing('all');
    setSelectedLanguage('all');
    setSortBy('latest');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div 
        className="relative bg-gradient-ai py-20"
        style={{
          backgroundImage: `linear-gradient(rgba(59, 130, 246, 0.9), rgba(147, 51, 234, 0.9)), url(${aiToolsBg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      >
        <div className="container mx-auto px-4 text-center text-white">
          <h1 className="heading-xl mb-4">
            {t('tools.title')}
          </h1>
          <p className="text-xl opacity-90 max-w-2xl mx-auto">
            {t('tools.description')}
          </p>
          <div className="mt-8 max-w-md mx-auto">
            <div className="relative">
              <Search className="absolute left-3 rtl:right-3 rtl:left-auto top-1/2 transform -translate-y-1/2 h-5 w-5 text-white/70" />
              <Input
                placeholder={t('tools.search.placeholder')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 rtl:pr-10 rtl:pl-3 bg-white/10 backdrop-blur border-white/20 text-white placeholder-white/70 focus:bg-white/20"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-3 sm:px-4 md:px-6 py-6 md:py-8">
        {/* Quick Links Section */}
        <QuickLinks
          title="Quick Access"
          titleAr="الوصول السريع"
          links={[
            {
              title: 'Categories',
              titleAr: 'الفئات',
              description: 'Browse tools by category',
              descriptionAr: 'تصفح الأدوات حسب الفئة',
              href: '/categories',
              icon: Layers,
              color: 'bg-gradient-to-br from-blue-500 to-purple-600'
            }
          ]}
        />
        
        {/* Filters and Controls */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8">
          {/* Filter Toggle (Mobile) */}
          <div className="flex items-center justify-between lg:hidden">
            <h2 className="text-lg font-semibold">
              {filteredTools.length} {isRTL ? 'أداة' : 'tools'}
            </h2>
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center space-x-2 rtl:space-x-reverse"
            >
              <SlidersHorizontal className="h-4 w-4" />
              <span>{t('common.filter')}</span>
            </Button>
          </div>

          {/* Desktop Filters */}
          <div className={`flex flex-col lg:flex-row gap-4 ${showFilters ? 'block' : 'hidden lg:flex'}`}>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-full lg:w-48">
                <SelectValue placeholder={t('tools.filter.category')} />
              </SelectTrigger>
              <SelectContent>
                {categories.map(category => (
                  <SelectItem key={category.value} value={category.value}>
                    {category.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedPricing} onValueChange={setSelectedPricing}>
              <SelectTrigger className="w-full lg:w-48">
                <SelectValue placeholder={t('tools.filter.pricing')} />
              </SelectTrigger>
              <SelectContent>
                {pricingOptions.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
              <SelectTrigger className="w-full lg:w-48">
                <SelectValue placeholder={t('tools.filter.language')} />
              </SelectTrigger>
              <SelectContent>
                {languageOptions.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button variant="outline" onClick={clearFilters}>
              {t('common.clear')}
            </Button>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-4">
            <div className="hidden lg:block text-sm text-muted-foreground">
              {filteredTools.length} {isRTL ? 'أداة' : 'tools'}
            </div>

            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {sortOptions.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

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

        {/* Active Filters */}
        {(selectedCategory !== 'all' || selectedPricing !== 'all' || selectedLanguage !== 'all' || searchQuery) && (
          <div className="flex flex-wrap gap-2 mb-6">
            {searchQuery && (
              <Badge variant="secondary" className="flex items-center gap-1">
                Search: "{searchQuery}"
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-auto p-0 ml-1"
                  onClick={() => setSearchQuery('')}
                >
                  ×
                </Button>
              </Badge>
            )}
            {selectedCategory !== 'all' && (
              <Badge variant="secondary" className="flex items-center gap-1">
                {categories.find(c => c.value === selectedCategory)?.label}
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-auto p-0 ml-1"
                  onClick={() => setSelectedCategory('all')}
                >
                  ×
                </Button>
              </Badge>
            )}
            {selectedPricing !== 'all' && (
              <Badge variant="secondary" className="flex items-center gap-1">
                {pricingOptions.find(p => p.value === selectedPricing)?.label}
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-auto p-0 ml-1"
                  onClick={() => setSelectedPricing('all')}
                >
                  ×
                </Button>
              </Badge>
            )}
            {selectedLanguage !== 'all' && (
              <Badge variant="secondary" className="flex items-center gap-1">
                {languageOptions.find(l => l.value === selectedLanguage)?.label}
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-auto p-0 ml-1"
                  onClick={() => setSelectedLanguage('all')}
                >
                  ×
                </Button>
              </Badge>
            )}
          </div>
        )}

        {/* Tools Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-card border border-border rounded-2xl overflow-hidden animate-pulse">
                <div className="h-48 bg-muted"></div>
                <div className="p-6 space-y-4">
                  <div className="flex items-center space-x-3 rtl:space-x-reverse">
                    <div className="w-12 h-12 bg-muted rounded-xl"></div>
                    <div className="flex-1 space-y-2">
                      <div className="h-5 bg-muted rounded w-3/4"></div>
                      <div className="h-4 bg-muted rounded w-1/2"></div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="h-4 bg-muted rounded w-full"></div>
                    <div className="h-4 bg-muted rounded w-4/5"></div>
                    <div className="h-4 bg-muted rounded w-2/3"></div>
                  </div>
                  <div className="flex gap-2">
                    <div className="h-6 bg-muted rounded-full w-16"></div>
                    <div className="h-6 bg-muted rounded-full w-20"></div>
                  </div>
                  <div className="flex justify-between pt-4">
                    <div className="h-4 bg-muted rounded w-20"></div>
                    <div className="flex gap-2">
                      <div className="h-8 bg-muted rounded w-16"></div>
                      <div className="h-8 bg-muted rounded w-20"></div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredTools.length > 0 ? (
          <>
            {/* Results Summary */}
            <div className="flex items-center justify-between mb-8 pb-4 border-b border-border/50">
              <div className="flex items-center gap-4">
                <h2 className="text-xl font-bold text-foreground">
                  {isRTL ? 'النتائج' : 'Results'}
                </h2>
                <span className="text-sm text-muted-foreground bg-primary/10 text-primary px-4 py-2 rounded-full font-medium">
                  {filteredTools.length} {isRTL ? 'أداة' : 'tools'}
                </span>
              </div>
              <div className="text-sm text-muted-foreground hidden md:block">
                {isRTL ? 'مرتب حسب:' : 'Sorted by:'} <span className="font-medium">{sortOptions.find(opt => opt.value === sortBy)?.label}</span>
              </div>
            </div>

             <div className={`grid gap-8 ${
               viewMode === 'grid' 
                 ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3' 
                 : 'grid-cols-1 max-w-4xl mx-auto'
             }`}>
               {paginatedTools.map((tool, index) => (
                 <div
                   key={tool.id}
                   className="animate-fade-in"
                   style={{ 
                     animationDelay: `${index * 0.1}s`,
                     opacity: 0,
                     animation: `fadeInUp 0.6s ease-out ${index * 0.1}s both`
                   }}
                 >
                   <AIToolCard 
                     tool={tool} 
                     featured={index < 2 && sortBy === 'latest' && currentPage === 1} 
                   />
                 </div>
               ))}
             </div>

             {/* Pagination */}
             {totalPages > 1 && (
               <div className="mt-12 flex justify-center">
                 <Pagination>
                   <PaginationContent>
                     <PaginationItem>
                       <PaginationPrevious
                         onClick={() => {
                           if (currentPage > 1) {
                             setCurrentPage(currentPage - 1);
                             window.scrollTo({ top: 0, behavior: 'smooth' });
                           }
                         }}
                         className={currentPage === 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                       />
                     </PaginationItem>
                     
                     {[...Array(Math.min(5, totalPages))].map((_, i) => {
                       let pageNum: number;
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
                             onClick={() => {
                               setCurrentPage(pageNum);
                               window.scrollTo({ top: 0, behavior: 'smooth' });
                             }}
                             isActive={currentPage === pageNum}
                             className="cursor-pointer"
                           >
                             {pageNum}
                           </PaginationLink>
                         </PaginationItem>
                       );
                     })}

                     {totalPages > 5 && currentPage < totalPages - 2 && (
                       <PaginationItem>
                         <PaginationEllipsis />
                       </PaginationItem>
                     )}

                     <PaginationItem>
                       <PaginationNext
                         onClick={() => {
                           if (currentPage < totalPages) {
                             setCurrentPage(currentPage + 1);
                             window.scrollTo({ top: 0, behavior: 'smooth' });
                           }
                         }}
                         className={currentPage === totalPages ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                       />
                     </PaginationItem>
                   </PaginationContent>
                 </Pagination>
               </div>
             )}

             {/* Pagination Info */}
             <div className="text-center pt-12 border-t border-border/50 mt-12">
               <div className="bg-muted/30 rounded-xl p-6 max-w-md mx-auto">
                 <p className="text-muted-foreground mb-4 text-sm">
                   {isRTL 
                     ? `عرض ${(currentPage - 1) * itemsPerPage + 1} - ${Math.min(currentPage * itemsPerPage, filteredTools.length)} من ${filteredTools.length} أداة`
                     : `Showing ${(currentPage - 1) * itemsPerPage + 1} - ${Math.min(currentPage * itemsPerPage, filteredTools.length)} of ${filteredTools.length} tools`
                   }
                 </p>
                 <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground">
                   <span>{isRTL ? 'البحث والفلترة متاحة أعلاه' : 'Use search and filters above'}</span>
                 </div>
               </div>
             </div>
          </>
        ) : (
          <div className="text-center py-20">
            <div className="max-w-md mx-auto">
              <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-muted/30 flex items-center justify-center">
                <Filter className="h-12 w-12 text-muted-foreground/60" />
              </div>
              <h3 className="text-2xl font-bold mb-4 text-foreground">
                {isRTL ? 'لا توجد نتائج' : 'No results found'}
              </h3>
              <p className="text-muted-foreground mb-8 leading-relaxed">
                {isRTL 
                  ? 'لم نتمكن من العثور على أدوات تطابق معايير البحث الخاصة بك. جرب تعديل المرشحات أو البحث بكلمات مختلفة.'
                  : "We couldn't find any tools matching your search criteria. Try adjusting your filters or searching with different keywords."
                }
              </p>
              <Button 
                onClick={clearFilters}
                className="bg-gradient-to-r from-primary to-accent text-white hover:from-primary/90 hover:to-accent/90 shadow-lg"
              >
                {t('common.clear')} {isRTL ? 'جميع المرشحات' : 'All Filters'}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AITools;