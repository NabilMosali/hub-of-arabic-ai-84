import { useEffect, useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import AIToolCard from '@/components/common/AIToolCard';
import { useToast } from '@/hooks/use-toast';
import { 
  Search, Layers, Hash, ArrowLeft, Filter, X, Check, 
  DollarSign, Globe, Languages, MessageSquarePlus, Sparkles,
  Image, Video, Music, FileText, Code, Palette, BarChart3,
  Zap, BookOpen, Bot, Megaphone, FolderKanban, Headphones, ChevronRight
} from 'lucide-react';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

// Categories with icons
const toolCategories = [
  { id: 'chatbot', labelAr: 'روبوتات المحادثة', label: 'Chatbots', icon: Bot, color: 'bg-blue-500' },
  { id: 'image', labelAr: 'توليد الصور', label: 'Image Generation', icon: Image, color: 'bg-purple-500' },
  { id: 'video', labelAr: 'توليد الفيديو', label: 'Video Creation', icon: Video, color: 'bg-red-500' },
  { id: 'audio', labelAr: 'الصوتيات', label: 'Audio & Voice', icon: Music, color: 'bg-green-500' },
  { id: 'writing', labelAr: 'توليد النصوص', label: 'Text & Writing', icon: FileText, color: 'bg-yellow-500' },
  { id: 'code', labelAr: 'البرمجة والتطوير', label: 'Coding & Dev', icon: Code, color: 'bg-cyan-500' },
  { id: 'design', labelAr: 'التصميم', label: 'Design', icon: Palette, color: 'bg-pink-500' },
  { id: 'marketing', labelAr: 'التسويق الرقمي', label: 'Digital Marketing', icon: Megaphone, color: 'bg-orange-500' },
  { id: 'productivity', labelAr: 'إدارة المشاريع', label: 'Project Management', icon: FolderKanban, color: 'bg-indigo-500' },
  { id: 'automation', labelAr: 'الأتمتة', label: 'Automation', icon: Zap, color: 'bg-amber-500' },
  { id: 'analysis', labelAr: 'تحليل البيانات', label: 'Data Analysis', icon: BarChart3, color: 'bg-teal-500' },
  { id: 'research', labelAr: 'البحث', label: 'Research', icon: Search, color: 'bg-violet-500' },
  { id: 'education', labelAr: 'التعليم والتدريب', label: 'Education', icon: BookOpen, color: 'bg-emerald-500' },
  { id: 'customer', labelAr: 'خدمة العملاء', label: 'Customer Service', icon: Headphones, color: 'bg-rose-500' },
  { id: 'translation', labelAr: 'الترجمة', label: 'Translation', icon: Languages, color: 'bg-sky-500' },
];

const Categories = () => {
  const { t, isRTL } = useLanguage();
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedPricing, setSelectedPricing] = useState<string[]>([]);
  const [arabicOnly, setArabicOnly] = useState(false);
  const [categoryCounts, setCategoryCounts] = useState<Record<string, number>>({});
  
  const [tools, setTools] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [showTools, setShowTools] = useState(false);
  
  const [suggestDialogOpen, setSuggestDialogOpen] = useState(false);
  const [suggestion, setSuggestion] = useState({ name: '', website: '', description: '' });
  
  const itemsPerPage = 24;

  // Handle URL params
  useEffect(() => {
    const categoryParam = searchParams.get('category');
    if (categoryParam) {
      setSelectedCategories([categoryParam]);
      setShowTools(true);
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
    if (!showTools && selectedCategories.length === 0 && !searchTerm && selectedPricing.length === 0 && !arabicOnly) {
      return;
    }

    const fetchTools = async () => {
      setLoading(true);
      try {
        let query = supabase
          .from('ai_tools')
          .select('*', { count: 'exact' });

        // Category filter
        if (selectedCategories.length > 0) {
          const categoryConditions = selectedCategories.map(cat => {
            const catInfo = toolCategories.find(c => c.id === cat);
            if (catInfo) {
              return `category.ilike.%${cat}%,category.ilike.%${catInfo.labelAr}%,category.ilike.%${catInfo.label}%`;
            }
            return `category.ilike.%${cat}%`;
          }).join(',');
          query = query.or(categoryConditions);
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
          query = query.or(`name.ilike.%${searchTerm}%,name_ar.ilike.%${searchTerm}%,description.ilike.%${searchTerm}%,description_ar.ilike.%${searchTerm}%,category.ilike.%${searchTerm}%`);
        }

        // Pagination
        const from = (currentPage - 1) * itemsPerPage;
        query = query.range(from, from + itemsPerPage - 1).order('created_at', { ascending: false });

        const { data, error, count } = await query;
        if (error) throw error;

        setTools(data || []);
        setTotalCount(count || 0);
        setShowTools(true);
      } catch (error) {
        console.error('Error fetching tools:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTools();
  }, [currentPage, selectedCategories, selectedPricing, arabicOnly, searchTerm, showTools]);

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

  const toggleCategory = (catId: string) => {
    setSelectedCategories(prev => 
      prev.includes(catId) ? prev.filter(c => c !== catId) : [...prev, catId]
    );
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
    setSelectedCategories([]);
    setSelectedPricing([]);
    setArabicOnly(false);
    setShowTools(false);
    setSearchParams({});
  };

  const hasActiveFilters = selectedCategories.length > 0 || selectedPricing.length > 0 || arabicOnly || searchTerm;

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
  const FilterContent = () => (
    <div className="space-y-6">
      {/* Categories */}
      <div>
        <h3 className="font-semibold mb-3 flex items-center gap-2">
          <Layers className="h-4 w-4" />
          {isRTL ? 'التصنيفات' : 'Categories'}
        </h3>
        <ScrollArea className="h-[300px] pr-2">
          <div className="space-y-2">
            {toolCategories.map((cat) => {
              const Icon = cat.icon;
              const isSelected = selectedCategories.includes(cat.id);
              return (
                <div
                  key={cat.id}
                  onClick={() => toggleCategory(cat.id)}
                  className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-all ${
                    isSelected ? 'bg-primary/10 border border-primary/30' : 'hover:bg-muted'
                  }`}
                >
                  <div className={`p-1.5 rounded ${cat.color} text-white`}>
                    <Icon className="h-3.5 w-3.5" />
                  </div>
                  <span className="flex-1 text-sm">{isRTL ? cat.labelAr : cat.label}</span>
                  <span className="text-xs text-muted-foreground">{categoryCounts[cat.id] || 0}</span>
                  {isSelected && <Check className="h-4 w-4 text-primary" />}
                </div>
              );
            })}
          </div>
        </ScrollArea>
      </div>

      {/* Pricing */}
      <div>
        <h3 className="font-semibold mb-3 flex items-center gap-2">
          <DollarSign className="h-4 w-4" />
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
                className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-all ${
                  isSelected ? 'bg-primary/10 border border-primary/30' : 'hover:bg-muted'
                }`}
              >
                <div className={`w-2 h-2 rounded-full ${price.color}`} />
                <span className="flex-1 text-sm">{isRTL ? price.labelAr : price.label}</span>
                {isSelected && <Check className="h-4 w-4 text-primary" />}
              </div>
            );
          })}
        </div>
      </div>

      {/* Arabic Support */}
      <div>
        <h3 className="font-semibold mb-3 flex items-center gap-2">
          <Languages className="h-4 w-4" />
          {isRTL ? 'اللغة' : 'Language'}
        </h3>
        <div
          onClick={() => { setArabicOnly(!arabicOnly); setCurrentPage(1); }}
          className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-all ${
            arabicOnly ? 'bg-primary/10 border border-primary/30' : 'hover:bg-muted'
          }`}
        >
          <Globe className="h-4 w-4" />
          <span className="flex-1 text-sm">{isRTL ? 'يدعم العربية فقط' : 'Arabic Support Only'}</span>
          {arabicOnly && <Check className="h-4 w-4 text-primary" />}
        </div>
      </div>

      {/* Clear Filters */}
      {hasActiveFilters && (
        <Button variant="outline" className="w-full" onClick={clearFilters}>
          <X className="h-4 w-4 mr-2" />
          {isRTL ? 'مسح الفلاتر' : 'Clear Filters'}
        </Button>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative py-16 px-4 overflow-hidden bg-gradient-to-br from-primary/5 via-background to-purple-500/5 border-b">
        <div className="container mx-auto max-w-7xl relative z-10">
          <Link 
            to="/tools" 
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors mb-6"
          >
            <ArrowLeft className={`h-4 w-4 ${isRTL ? 'rotate-180' : ''}`} />
            <span>{isRTL ? 'العودة للأدوات' : 'Back to Tools'}</span>
          </Link>
          
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 rounded-xl bg-primary/10">
              <Layers className="h-8 w-8 text-primary" />
            </div>
            <div>
              <Badge variant="outline" className="mb-2">
                <Sparkles className="h-3 w-3 mr-1 text-primary" />
                {isRTL ? 'محرك بحث متقدم' : 'Advanced Search Engine'}
              </Badge>
              <h1 className="text-3xl md:text-4xl font-bold">
                {isRTL ? 'تصنيفات أدوات الذكاء الاصطناعي' : 'AI Tools Categories'}
              </h1>
            </div>
          </div>
          
          <p className="text-lg text-muted-foreground max-w-3xl mb-8">
            {isRTL 
              ? 'ابحث واستكشف أدوات الذكاء الاصطناعي حسب التصنيف، السعر، ودعم اللغة العربية'
              : 'Search and explore AI tools by category, pricing, and Arabic language support'
            }
          </p>

          {/* Search Bar */}
          <div className="flex gap-4 max-w-3xl">
            <div className="relative flex-1">
              <Search className={`absolute top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground ${isRTL ? 'right-4' : 'left-4'}`} />
              <Input
                type="text"
                placeholder={isRTL ? 'ابحث عن أداة بالاسم، الوصف، أو الكلمات المفتاحية...' : 'Search by name, description, or keywords...'}
                value={searchTerm}
                onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                className={`h-12 ${isRTL ? 'pr-12' : 'pl-12'} bg-card/50 backdrop-blur-sm border-primary/20 focus:border-primary/50`}
              />
            </div>
            
            {/* Suggest Tool Button */}
            <Dialog open={suggestDialogOpen} onOpenChange={setSuggestDialogOpen}>
              <DialogTrigger asChild>
                <Button className="h-12 gap-2">
                  <MessageSquarePlus className="h-4 w-4" />
                  <span className="hidden sm:inline">{isRTL ? 'اقترح أداة' : 'Suggest Tool'}</span>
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
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">{isRTL ? 'الموقع الإلكتروني *' : 'Website *'}</label>
                    <Input
                      value={suggestion.website}
                      onChange={(e) => setSuggestion({ ...suggestion, website: e.target.value })}
                      placeholder="https://"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">{isRTL ? 'وصف مختصر' : 'Brief Description'}</label>
                    <Textarea
                      value={suggestion.description}
                      onChange={(e) => setSuggestion({ ...suggestion, description: e.target.value })}
                      placeholder={isRTL ? 'ماذا تفعل هذه الأداة؟' : 'What does this tool do?'}
                    />
                  </div>
                  <Button className="w-full" onClick={handleSuggestTool}>
                    {isRTL ? 'إرسال الاقتراح' : 'Submit Suggestion'}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-8 px-4">
        <div className="container mx-auto max-w-7xl">
          <div className="flex gap-8">
            {/* Sidebar Filters - Desktop */}
            <aside className="hidden lg:block w-72 shrink-0">
              <div className="sticky top-24 bg-card rounded-xl border p-4">
                <FilterContent />
              </div>
            </aside>

            {/* Mobile Filter Button */}
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" className="lg:hidden fixed bottom-4 right-4 z-50 shadow-lg gap-2">
                  <Filter className="h-4 w-4" />
                  {isRTL ? 'فلاتر' : 'Filters'}
                  {hasActiveFilters && (
                    <Badge variant="secondary" className="ml-1">
                      {selectedCategories.length + selectedPricing.length + (arabicOnly ? 1 : 0)}
                    </Badge>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent side={isRTL ? 'right' : 'left'}>
                <SheetHeader>
                  <SheetTitle>{isRTL ? 'تصفية الأدوات' : 'Filter Tools'}</SheetTitle>
                </SheetHeader>
                <div className="mt-6">
                  <FilterContent />
                </div>
              </SheetContent>
            </Sheet>

            {/* Main Content */}
            <div className="flex-1">
              {/* Show Categories Grid or Tools Results */}
              {!showTools && !hasActiveFilters ? (
                /* Categories Grid */
                <div>
                  <h2 className="text-2xl font-bold mb-6">
                    {isRTL ? 'تصفح حسب التصنيف' : 'Browse by Category'}
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {toolCategories.map((cat) => {
                      const Icon = cat.icon;
                      return (
                        <Card 
                          key={cat.id}
                          className="group cursor-pointer hover:border-primary/50 transition-all"
                          onClick={() => toggleCategory(cat.id)}
                        >
                          <CardContent className="p-4 flex items-center gap-4">
                            <div className={`p-3 rounded-xl ${cat.color} text-white`}>
                              <Icon className="h-6 w-6" />
                            </div>
                            <div className="flex-1">
                              <h3 className="font-semibold group-hover:text-primary transition-colors">
                                {isRTL ? cat.labelAr : cat.label}
                              </h3>
                              <p className="text-sm text-muted-foreground">
                                {categoryCounts[cat.id] || 0} {isRTL ? 'أداة' : 'tools'}
                              </p>
                            </div>
                            <ChevronRight className={`h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors ${isRTL ? 'rotate-180' : ''}`} />
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </div>
              ) : (
                /* Tools Results */
                <div>
                  {/* Active Filters */}
                  {hasActiveFilters && (
                    <div className="flex flex-wrap items-center gap-2 mb-6">
                      <span className="text-sm text-muted-foreground">
                        {isRTL ? 'الفلاتر النشطة:' : 'Active filters:'}
                      </span>
                      {selectedCategories.map(catId => {
                        const cat = toolCategories.find(c => c.id === catId);
                        return cat ? (
                          <Badge key={catId} variant="secondary" className="gap-1">
                            {isRTL ? cat.labelAr : cat.label}
                            <X className="h-3 w-3 cursor-pointer" onClick={() => toggleCategory(catId)} />
                          </Badge>
                        ) : null;
                      })}
                      {selectedPricing.map(price => (
                        <Badge key={price} variant="secondary" className="gap-1">
                          {price}
                          <X className="h-3 w-3 cursor-pointer" onClick={() => togglePricing(price)} />
                        </Badge>
                      ))}
                      {arabicOnly && (
                        <Badge variant="secondary" className="gap-1">
                          {isRTL ? 'يدعم العربية' : 'Arabic Support'}
                          <X className="h-3 w-3 cursor-pointer" onClick={() => setArabicOnly(false)} />
                        </Badge>
                      )}
                      <Button variant="ghost" size="sm" onClick={clearFilters}>
                        {isRTL ? 'مسح الكل' : 'Clear All'}
                      </Button>
                    </div>
                  )}

                  {/* Results Count */}
                  <div className="flex items-center justify-between mb-6">
                    <p className="text-sm text-muted-foreground">
                      {isRTL ? `عرض ${displayTools.length} من ${totalCount} أداة` : `Showing ${displayTools.length} of ${totalCount} tools`}
                    </p>
                  </div>

                  {/* Tools Grid */}
                  {loading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {[...Array(6)].map((_, i) => (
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
                        {isRTL ? 'جرب تعديل الفلاتر أو البحث بكلمات مختلفة' : 'Try adjusting filters or searching with different keywords'}
                      </p>
                      <Button variant="outline" onClick={clearFilters}>
                        {isRTL ? 'مسح الفلاتر' : 'Clear Filters'}
                      </Button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {displayTools.map((tool) => (
                        <AIToolCard key={tool.id} tool={tool} />
                      ))}
                    </div>
                  )}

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
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Categories;
