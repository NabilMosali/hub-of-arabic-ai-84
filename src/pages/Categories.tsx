import { useEffect, useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import AIToolCard from '@/components/common/AIToolCard';
import { useToast } from '@/hooks/use-toast';
import { 
  Search, Layers, ArrowLeft, Filter, X, Check, 
  DollarSign, Globe, Languages, MessageSquarePlus, Sparkles,
  Image, Video, Music, FileText, Code, Palette, BarChart3,
  Zap, BookOpen, Bot, Megaphone, FolderKanban, Headphones, ChevronRight,
  Grid3X3, Star, TrendingUp, Clock
} from 'lucide-react';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

// Categories with icons - similar to ailist.tools
const toolCategories = [
  { id: 'chatbot', labelAr: 'روبوتات المحادثة', label: 'Chatbots', icon: Bot, color: 'from-blue-500 to-blue-600' },
  { id: 'image', labelAr: 'توليد الصور', label: 'Image Generation', icon: Image, color: 'from-purple-500 to-purple-600' },
  { id: 'video', labelAr: 'توليد الفيديو', label: 'Video Creation', icon: Video, color: 'from-red-500 to-red-600' },
  { id: 'audio', labelAr: 'الصوتيات', label: 'Audio & Voice', icon: Music, color: 'from-green-500 to-green-600' },
  { id: 'writing', labelAr: 'توليد النصوص', label: 'Text & Writing', icon: FileText, color: 'from-yellow-500 to-yellow-600' },
  { id: 'code', labelAr: 'البرمجة والتطوير', label: 'Coding & Dev', icon: Code, color: 'from-cyan-500 to-cyan-600' },
  { id: 'design', labelAr: 'التصميم', label: 'Design', icon: Palette, color: 'from-pink-500 to-pink-600' },
  { id: 'marketing', labelAr: 'التسويق الرقمي', label: 'Digital Marketing', icon: Megaphone, color: 'from-orange-500 to-orange-600' },
  { id: 'productivity', labelAr: 'إدارة المشاريع', label: 'Project Management', icon: FolderKanban, color: 'from-indigo-500 to-indigo-600' },
  { id: 'automation', labelAr: 'الأتمتة', label: 'Automation', icon: Zap, color: 'from-amber-500 to-amber-600' },
  { id: 'analysis', labelAr: 'تحليل البيانات', label: 'Data Analysis', icon: BarChart3, color: 'from-teal-500 to-teal-600' },
  { id: 'research', labelAr: 'البحث', label: 'Research', icon: Search, color: 'from-violet-500 to-violet-600' },
  { id: 'education', labelAr: 'التعليم والتدريب', label: 'Education', icon: BookOpen, color: 'from-emerald-500 to-emerald-600' },
  { id: 'customer', labelAr: 'خدمة العملاء', label: 'Customer Service', icon: Headphones, color: 'from-rose-500 to-rose-600' },
  { id: 'translation', labelAr: 'الترجمة', label: 'Translation', icon: Languages, color: 'from-sky-500 to-sky-600' },
];

const Categories = () => {
  const { t, isRTL } = useLanguage();
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedPricing, setSelectedPricing] = useState<string[]>([]);
  const [arabicOnly, setArabicOnly] = useState(false);
  const [categoryCounts, setCategoryCounts] = useState<Record<string, number>>({});
  
  const [tools, setTools] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  
  const [suggestDialogOpen, setSuggestDialogOpen] = useState(false);
  const [suggestion, setSuggestion] = useState({ name: '', website: '', description: '' });
  
  const itemsPerPage = 24;

  // Handle URL params
  useEffect(() => {
    const categoryParam = searchParams.get('category');
    if (categoryParam) {
      setSelectedCategory(categoryParam);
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
          .or(`category.ilike.%${cat.id}%,category.ilike.%${cat.labelAr}%,category.ilike.%${cat.label}%`);
        counts[cat.id] = count || 0;
      }
      setCategoryCounts(counts);
      setLoading(false);
    };
    fetchCategoryCounts();
  }, []);

  // Fetch tools when filters are applied
  useEffect(() => {
    if (!selectedCategory && !searchTerm && selectedPricing.length === 0 && !arabicOnly) {
      setTools([]);
      setTotalCount(0);
      return;
    }

    const fetchTools = async () => {
      setLoading(true);
      try {
        let query = supabase
          .from('ai_tools')
          .select('*', { count: 'exact' });

        // Category filter
        if (selectedCategory) {
          const catInfo = toolCategories.find(c => c.id === selectedCategory);
          if (catInfo) {
            query = query.or(`category.ilike.%${selectedCategory}%,category.ilike.%${catInfo.labelAr}%,category.ilike.%${catInfo.label}%`);
          } else {
            query = query.or(`category.ilike.%${selectedCategory}%`);
          }
        }

        // Pricing filter
        if (selectedPricing.length > 0) {
          const pricingConditions = selectedPricing.map(p => `pricing.ilike.%${p}%`).join(',');
          query = query.or(pricingConditions);
        }

        // Arabic support filter
        if (arabicOnly) {
          query = query.eq('arabic_support', true);
        }

        // Search
        if (searchTerm.trim()) {
          query = query.or(`name.ilike.%${searchTerm}%,name_ar.ilike.%${searchTerm}%,description.ilike.%${searchTerm}%,description_ar.ilike.%${searchTerm}%`);
        }

        // Pagination
        const from = (currentPage - 1) * itemsPerPage;
        query = query.range(from, from + itemsPerPage - 1).order('created_at', { ascending: false });

        const { data, error, count } = await query;
        if (error) throw error;

        setTools(data || []);
        setTotalCount(count || 0);
      } catch (error) {
        console.error('Error fetching tools:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTools();
  }, [currentPage, selectedCategory, selectedPricing, arabicOnly, searchTerm]);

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
      arabicSupport: tool.arabic_support
    };
  };

  const displayTools = useMemo(() => tools.map(transformTool), [tools, isRTL]);
  const totalPages = Math.ceil(totalCount / itemsPerPage);

  const handleCategorySelect = (catId: string) => {
    setSelectedCategory(selectedCategory === catId ? null : catId);
    setSearchParams(catId !== selectedCategory ? { category: catId } : {});
    setCurrentPage(1);
  };

  const togglePricing = (price: string) => {
    setSelectedPricing(prev => 
      prev.includes(price) ? prev.filter(p => p !== price) : [...prev, price]
    );
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedCategory(null);
    setSelectedPricing([]);
    setArabicOnly(false);
    setSearchParams({});
  };

  const hasActiveFilters = selectedCategory || selectedPricing.length > 0 || arabicOnly || searchTerm;

  const handleSuggestTool = async () => {
    if (!suggestion.name || !suggestion.website) {
      toast({ title: isRTL ? 'يرجى ملء الحقول المطلوبة' : 'Please fill required fields', variant: 'destructive' });
      return;
    }
    toast({ title: isRTL ? 'شكراً لاقتراحك!' : 'Thanks for your suggestion!', description: isRTL ? 'سنراجعها قريباً' : 'We will review it soon' });
    setSuggestion({ name: '', website: '', description: '' });
    setSuggestDialogOpen(false);
  };

  // Filter sidebar content
  const FilterSidebar = () => (
    <div className="space-y-6">
      {/* Pricing Filter */}
      <div className="bg-card rounded-xl p-4 border">
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <DollarSign className="h-4 w-4 text-primary" />
          {isRTL ? 'التسعير' : 'Pricing'}
        </h3>
        <div className="space-y-2">
          {[
            { id: 'free', label: 'Free', labelAr: 'مجاني', color: 'bg-green-500' },
            { id: 'freemium', label: 'Freemium', labelAr: 'مجاني جزئياً', color: 'bg-blue-500' },
            { id: 'paid', label: 'Paid', labelAr: 'مدفوع', color: 'bg-amber-500' },
          ].map((price) => {
            const isSelected = selectedPricing.includes(price.id);
            return (
              <div
                key={price.id}
                onClick={() => togglePricing(price.id)}
                className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-all ${
                  isSelected ? 'bg-primary/10 border border-primary/30' : 'hover:bg-muted border border-transparent'
                }`}
              >
                <div className={`w-3 h-3 rounded-full ${price.color}`} />
                <span className="flex-1 text-sm font-medium">{isRTL ? price.labelAr : price.label}</span>
                {isSelected && <Check className="h-4 w-4 text-primary" />}
              </div>
            );
          })}
        </div>
      </div>

      {/* Arabic Support Filter */}
      <div className="bg-card rounded-xl p-4 border">
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <Languages className="h-4 w-4 text-primary" />
          {isRTL ? 'اللغة' : 'Language'}
        </h3>
        <div
          onClick={() => { setArabicOnly(!arabicOnly); setCurrentPage(1); }}
          className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-all ${
            arabicOnly ? 'bg-primary/10 border border-primary/30' : 'hover:bg-muted border border-transparent'
          }`}
        >
          <Globe className="h-4 w-4" />
          <span className="flex-1 text-sm font-medium">{isRTL ? 'يدعم العربية' : 'Arabic Support'}</span>
          {arabicOnly && <Check className="h-4 w-4 text-primary" />}
        </div>
      </div>

      {/* Clear Filters */}
      {hasActiveFilters && (
        <Button variant="outline" className="w-full gap-2" onClick={clearFilters}>
          <X className="h-4 w-4" />
          {isRTL ? 'مسح الفلاتر' : 'Clear Filters'}
        </Button>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative py-12 md:py-16 px-4 overflow-hidden border-b bg-gradient-to-br from-primary/5 via-background to-secondary/5">
        <div className="container mx-auto max-w-7xl relative z-10">
          <Link 
            to="/tools" 
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors mb-6"
          >
            <ArrowLeft className={`h-4 w-4 ${isRTL ? 'rotate-180' : ''}`} />
            <span>{isRTL ? 'العودة للأدوات' : 'Back to Tools'}</span>
          </Link>
          
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div>
              <Badge variant="outline" className="mb-3 px-3 py-1">
                <Sparkles className="h-3 w-3 mr-1.5 text-primary" />
                {isRTL ? 'محرك بحث متقدم' : 'Advanced Search'}
              </Badge>
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-3">
                {isRTL ? 'تصنيفات الأدوات' : 'Tool Categories'}
              </h1>
              <p className="text-muted-foreground text-lg max-w-2xl">
                {isRTL 
                  ? 'استكشف أدوات الذكاء الاصطناعي حسب التصنيف والسعر ودعم اللغة'
                  : 'Explore AI tools by category, pricing, and language support'
                }
              </p>
            </div>

            {/* Suggest Tool Button */}
            <Dialog open={suggestDialogOpen} onOpenChange={setSuggestDialogOpen}>
              <DialogTrigger asChild>
                <Button size="lg" className="gap-2 shrink-0">
                  <MessageSquarePlus className="h-5 w-5" />
                  {isRTL ? 'اقترح أداة' : 'Suggest Tool'}
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{isRTL ? 'اقترح أداة جديدة' : 'Suggest a New Tool'}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 mt-4">
                  <div>
                    <label className="text-sm font-medium">{isRTL ? 'اسم الأداة *' : 'Tool Name *'}</label>
                    <Input
                      value={suggestion.name}
                      onChange={(e) => setSuggestion({ ...suggestion, name: e.target.value })}
                      placeholder={isRTL ? 'مثال: ChatGPT' : 'e.g., ChatGPT'}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">{isRTL ? 'الموقع الإلكتروني *' : 'Website *'}</label>
                    <Input
                      value={suggestion.website}
                      onChange={(e) => setSuggestion({ ...suggestion, website: e.target.value })}
                      placeholder="https://"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">{isRTL ? 'وصف مختصر' : 'Brief Description'}</label>
                    <Textarea
                      value={suggestion.description}
                      onChange={(e) => setSuggestion({ ...suggestion, description: e.target.value })}
                      placeholder={isRTL ? 'ماذا تفعل هذه الأداة؟' : 'What does this tool do?'}
                      className="mt-1"
                    />
                  </div>
                  <Button className="w-full" onClick={handleSuggestTool}>
                    {isRTL ? 'إرسال الاقتراح' : 'Submit Suggestion'}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {/* Search Bar */}
          <div className="mt-8 max-w-2xl">
            <div className="relative">
              <Search className={`absolute top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground ${isRTL ? 'right-4' : 'left-4'}`} />
              <Input
                type="text"
                placeholder={isRTL ? 'ابحث عن أداة...' : 'Search for a tool...'}
                value={searchTerm}
                onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                className={`h-12 ${isRTL ? 'pr-12' : 'pl-12'} bg-card border-border focus:border-primary`}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="py-10 px-4 border-b">
        <div className="container mx-auto max-w-7xl">
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
            <Grid3X3 className="h-5 w-5 text-primary" />
            {isRTL ? 'جميع التصنيفات' : 'All Categories'}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {toolCategories.map((cat) => {
              const Icon = cat.icon;
              const isSelected = selectedCategory === cat.id;
              const count = categoryCounts[cat.id] || 0;
              return (
                <Card
                  key={cat.id}
                  onClick={() => handleCategorySelect(cat.id)}
                  className={`cursor-pointer transition-all duration-300 hover:shadow-lg hover:-translate-y-1 ${
                    isSelected ? 'ring-2 ring-primary shadow-lg' : ''
                  }`}
                >
                  <CardContent className="p-4 text-center">
                    <div className={`w-12 h-12 mx-auto mb-3 rounded-xl bg-gradient-to-br ${cat.color} flex items-center justify-center`}>
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                    <h3 className="font-semibold text-sm mb-1 line-clamp-1">
                      {isRTL ? cat.labelAr : cat.label}
                    </h3>
                    <span className="text-xs text-muted-foreground">
                      {count} {isRTL ? 'أداة' : 'tools'}
                    </span>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Tools Section with Sidebar */}
      {hasActiveFilters && (
        <section className="py-10 px-4">
          <div className="container mx-auto max-w-7xl">
            <div className="flex gap-8">
              {/* Sidebar - Desktop */}
              <aside className="hidden lg:block w-72 shrink-0">
                <div className="sticky top-24">
                  <FilterSidebar />
                </div>
              </aside>

              {/* Mobile Filter Button */}
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline" className="lg:hidden fixed bottom-6 right-6 z-50 gap-2 shadow-lg">
                    <Filter className="h-4 w-4" />
                    {isRTL ? 'فلترة' : 'Filter'}
                  </Button>
                </SheetTrigger>
                <SheetContent side={isRTL ? 'right' : 'left'}>
                  <SheetHeader>
                    <SheetTitle>{isRTL ? 'فلترة الأدوات' : 'Filter Tools'}</SheetTitle>
                  </SheetHeader>
                  <div className="mt-6">
                    <FilterSidebar />
                  </div>
                </SheetContent>
              </Sheet>

              {/* Tools Grid */}
              <div className="flex-1">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    {selectedCategory && (
                      <Badge variant="secondary" className="gap-1">
                        {isRTL 
                          ? toolCategories.find(c => c.id === selectedCategory)?.labelAr 
                          : toolCategories.find(c => c.id === selectedCategory)?.label
                        }
                        <X className="h-3 w-3 cursor-pointer" onClick={() => handleCategorySelect(selectedCategory)} />
                      </Badge>
                    )}
                    <span className="text-muted-foreground text-sm">
                      {totalCount} {isRTL ? 'نتيجة' : 'results'}
                    </span>
                  </div>
                </div>

                {loading ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                    {[...Array(6)].map((_, i) => (
                      <Skeleton key={i} className="h-64 rounded-xl" />
                    ))}
                  </div>
                ) : displayTools.length === 0 ? (
                  <div className="text-center py-20 bg-card rounded-2xl border">
                    <Search className="h-16 w-16 text-muted-foreground mx-auto mb-4 opacity-50" />
                    <h3 className="text-xl font-semibold mb-2">
                      {isRTL ? 'لم يتم العثور على أدوات' : 'No tools found'}
                    </h3>
                    <p className="text-muted-foreground mb-4">
                      {isRTL ? 'جرب تغيير الفلاتر أو البحث' : 'Try changing filters or search'}
                    </p>
                    <Button variant="outline" onClick={clearFilters}>
                      {isRTL ? 'مسح الفلاتر' : 'Clear Filters'}
                    </Button>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                      {displayTools.map((tool) => (
                        <AIToolCard key={tool.id} tool={tool} />
                      ))}
                    </div>

                    {/* Pagination */}
                    {totalPages > 1 && (
                      <div className="mt-10 flex justify-center">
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
                  </>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Quick Stats when no filters */}
      {!hasActiveFilters && (
        <section className="py-10 px-4">
          <div className="container mx-auto max-w-7xl">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="bg-gradient-to-br from-green-500/10 to-green-600/5 border-green-500/20">
                <CardContent className="p-6 text-center">
                  <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-green-500 flex items-center justify-center">
                    <DollarSign className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="font-bold text-2xl mb-1">{isRTL ? 'مجاني' : 'Free'}</h3>
                  <p className="text-muted-foreground text-sm">
                    {isRTL ? 'أدوات مجانية بالكامل' : 'Completely free tools'}
                  </p>
                  <Button 
                    variant="outline" 
                    className="mt-4" 
                    onClick={() => { setSelectedPricing(['free']); }}
                  >
                    {isRTL ? 'تصفح' : 'Browse'}
                  </Button>
                </CardContent>
              </Card>
              
              <Card className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 border-blue-500/20">
                <CardContent className="p-6 text-center">
                  <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-blue-500 flex items-center justify-center">
                    <Star className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="font-bold text-2xl mb-1">{isRTL ? 'مجاني جزئياً' : 'Freemium'}</h3>
                  <p className="text-muted-foreground text-sm">
                    {isRTL ? 'مجاني مع خيارات مدفوعة' : 'Free with paid options'}
                  </p>
                  <Button 
                    variant="outline" 
                    className="mt-4" 
                    onClick={() => { setSelectedPricing(['freemium']); }}
                  >
                    {isRTL ? 'تصفح' : 'Browse'}
                  </Button>
                </CardContent>
              </Card>
              
              <Card className="bg-gradient-to-br from-purple-500/10 to-purple-600/5 border-purple-500/20">
                <CardContent className="p-6 text-center">
                  <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-purple-500 flex items-center justify-center">
                    <Languages className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="font-bold text-2xl mb-1">{isRTL ? 'يدعم العربية' : 'Arabic Support'}</h3>
                  <p className="text-muted-foreground text-sm">
                    {isRTL ? 'أدوات تدعم اللغة العربية' : 'Tools with Arabic support'}
                  </p>
                  <Button 
                    variant="outline" 
                    className="mt-4" 
                    onClick={() => { setArabicOnly(true); }}
                  >
                    {isRTL ? 'تصفح' : 'Browse'}
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default Categories;
