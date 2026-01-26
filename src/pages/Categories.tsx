import { useEffect, useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useLanguage } from '@/contexts/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import AIToolCard from '@/components/common/AIToolCard';
import { useToast } from '@/hooks/use-toast';
import { 
  Search, Layers, ArrowLeft, Filter, X, Check, 
  DollarSign, Globe, Languages, MessageSquarePlus,
  Image, Video, Music, FileText, Code, Palette, BarChart3,
  Zap, BookOpen, Bot, Megaphone, FolderKanban, Headphones, Grid3X3
} from 'lucide-react';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

// Popular search tags
const popularSearches = [
  { id: 'prompt', labelAr: 'توليد أوامر الذكاء الاصطناعي', label: 'AI Prompt Generation' },
  { id: 'image', labelAr: 'توليد الصور', label: 'Image Generation' },
  { id: 'code', labelAr: 'مساعد البرمجة', label: 'Coding Assistant' },
  { id: 'chatbot', labelAr: 'روبوتات المحادثة', label: 'Chatbots' },
  { id: 'design', labelAr: 'أدوات التصميم', label: 'Design Tools' },
];

// Categories with icons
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
  const [hasSearched, setHasSearched] = useState(true); // Default to true to show all tools
  
  const [suggestDialogOpen, setSuggestDialogOpen] = useState(false);
  const [suggestion, setSuggestion] = useState({ name: '', website: '', description: '' });
  
  const itemsPerPage = 24;
  const maxSearchLength = 250;

  // Handle URL params
  useEffect(() => {
    const categoryParam = searchParams.get('category');
    const searchParam = searchParams.get('q');
    if (categoryParam) {
      setSelectedCategory(categoryParam);
      setHasSearched(true);
    }
    if (searchParam) {
      setSearchTerm(searchParam);
      setHasSearched(true);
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

  // Fetch tools when searching
  useEffect(() => {
    if (!hasSearched) {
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
  }, [currentPage, selectedCategory, selectedPricing, arabicOnly, searchTerm, hasSearched]);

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

  const handleSearch = () => {
    if (searchTerm.trim()) {
      setHasSearched(true);
      setSearchParams({ q: searchTerm });
      setCurrentPage(1);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const handlePopularSearch = (tag: typeof popularSearches[0]) => {
    setSearchTerm(isRTL ? tag.labelAr : tag.label);
    setHasSearched(true);
    setSearchParams({ q: isRTL ? tag.labelAr : tag.label });
    setCurrentPage(1);
  };

  const handleCategorySelect = (catId: string) => {
    setSelectedCategory(selectedCategory === catId ? null : catId);
    setHasSearched(true);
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
    setHasSearched(false);
    setSearchParams({});
  };

  const hasActiveFilters = selectedCategory || selectedPricing.length > 0 || arabicOnly;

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
    <div className="min-h-screen bg-[#f5f7fa]">
      {/* Hero Search Section - Similar to ailist.tools */}
      <section className="relative py-16 md:py-24 px-4 overflow-hidden">
        {/* Animated Floating dots decoration */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {/* Large floating dots */}
          <motion.div
            className="absolute w-4 h-4 bg-gradient-to-r from-blue-400 to-blue-500 rounded-full opacity-60 blur-[1px]"
            style={{ top: '15%', left: '10%' }}
            animate={{
              y: [-20, 20, -20],
              x: [-10, 10, -10],
              scale: [1, 1.2, 1],
            }}
            transition={{
              duration: 6,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
          <motion.div
            className="absolute w-3 h-3 bg-gradient-to-r from-purple-400 to-purple-500 rounded-full opacity-50 blur-[1px]"
            style={{ top: '25%', right: '15%' }}
            animate={{
              y: [15, -25, 15],
              x: [10, -15, 10],
              scale: [1, 0.8, 1],
            }}
            transition={{
              duration: 7,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 0.5,
            }}
          />
          <motion.div
            className="absolute w-5 h-5 bg-gradient-to-r from-pink-400 to-rose-400 rounded-full opacity-40 blur-[2px]"
            style={{ bottom: '30%', left: '20%' }}
            animate={{
              y: [25, -15, 25],
              x: [-20, 15, -20],
              scale: [1, 1.3, 1],
            }}
            transition={{
              duration: 8,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 1,
            }}
          />
          <motion.div
            className="absolute w-3.5 h-3.5 bg-gradient-to-r from-cyan-400 to-teal-400 rounded-full opacity-50 blur-[1px]"
            style={{ top: '40%', right: '25%' }}
            animate={{
              y: [-30, 20, -30],
              x: [15, -10, 15],
              scale: [1, 0.9, 1],
            }}
            transition={{
              duration: 5,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 1.5,
            }}
          />
          <motion.div
            className="absolute w-4 h-4 bg-gradient-to-r from-violet-400 to-indigo-400 rounded-full opacity-45 blur-[1px]"
            style={{ bottom: '20%', right: '12%' }}
            animate={{
              y: [20, -30, 20],
              x: [-15, 20, -15],
              scale: [1, 1.1, 1],
            }}
            transition={{
              duration: 6.5,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 2,
            }}
          />
          
          {/* Medium floating dots */}
          <motion.div
            className="absolute w-2.5 h-2.5 bg-gradient-to-r from-amber-400 to-orange-400 rounded-full opacity-50"
            style={{ top: '60%', left: '8%' }}
            animate={{
              y: [-15, 25, -15],
              x: [10, -20, 10],
            }}
            transition={{
              duration: 7.5,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 0.3,
            }}
          />
          <motion.div
            className="absolute w-2 h-2 bg-gradient-to-r from-emerald-400 to-green-400 rounded-full opacity-55"
            style={{ top: '10%', left: '40%' }}
            animate={{
              y: [20, -20, 20],
              x: [-15, 15, -15],
            }}
            transition={{
              duration: 5.5,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 0.8,
            }}
          />
          <motion.div
            className="absolute w-2.5 h-2.5 bg-gradient-to-r from-sky-400 to-blue-400 rounded-full opacity-45"
            style={{ bottom: '15%', left: '45%' }}
            animate={{
              y: [-25, 15, -25],
              x: [20, -10, 20],
            }}
            transition={{
              duration: 6,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 1.2,
            }}
          />
          
          {/* Small accent dots */}
          <motion.div
            className="absolute w-1.5 h-1.5 bg-rose-400 rounded-full opacity-60"
            style={{ top: '35%', left: '30%' }}
            animate={{
              y: [10, -15, 10],
              opacity: [0.6, 0.3, 0.6],
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
          <motion.div
            className="absolute w-1.5 h-1.5 bg-indigo-400 rounded-full opacity-50"
            style={{ top: '55%', right: '35%' }}
            animate={{
              y: [-12, 18, -12],
              opacity: [0.5, 0.2, 0.5],
            }}
            transition={{
              duration: 4.5,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 0.5,
            }}
          />
          <motion.div
            className="absolute w-1.5 h-1.5 bg-teal-400 rounded-full opacity-55"
            style={{ bottom: '40%', right: '8%' }}
            animate={{
              y: [15, -20, 15],
              opacity: [0.55, 0.25, 0.55],
            }}
            transition={{
              duration: 5,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 1,
            }}
          />
          <motion.div
            className="absolute w-2 h-2 bg-fuchsia-400 rounded-full opacity-40"
            style={{ top: '70%', left: '60%' }}
            animate={{
              y: [-18, 22, -18],
              x: [12, -8, 12],
              opacity: [0.4, 0.2, 0.4],
            }}
            transition={{
              duration: 5.5,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 1.8,
            }}
          />
        </div>

        <div className="container mx-auto max-w-4xl relative z-10">
          {/* Search Icon */}
          <div className="flex justify-center mb-8">
            <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-purple-500 via-blue-500 to-cyan-400 flex items-center justify-center shadow-xl">
              <Search className="w-12 h-12 text-white" />
            </div>
          </div>

          {/* Title */}
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-center text-gray-800 mb-6">
            {isRTL ? 'اكتشف مواقع الذكاء الاصطناعي' : 'Discover AI Websites'}
          </h1>

          {/* Description */}
          <p className="text-lg text-gray-600 text-center max-w-2xl mx-auto mb-10">
            {isRTL 
              ? 'اكتب طلبك بدقة لتجد أفضل مواقع الذكاء الاصطناعي من قاعدة تضم أكثر من 10,000 موقع ذكاء اصطناعي مجاني تساعدك في إنجاز أعمالك بسهولة واحترافية.'
              : 'Type your request precisely to find the best AI websites from a database of over 10,000 free AI sites that help you accomplish your work easily and professionally.'
            }
          </p>

          {/* Search Box */}
          <div className="bg-white rounded-full shadow-lg border border-gray-100 p-2 flex items-center gap-2 max-w-2xl mx-auto">
            <Input
              type="text"
              placeholder={isRTL ? 'ماذا تحتاج اليوم؟ اكتب طلبك ودعنا نجد لك الأداة الذكية المناسبة' : 'What do you need today? Type your request and let us find the right AI tool for you'}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value.slice(0, maxSearchLength))}
              onKeyPress={handleKeyPress}
              className="flex-1 border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 text-right rtl:text-right ltr:text-left px-4"
              dir={isRTL ? 'rtl' : 'ltr'}
            />
            <span className="text-sm text-gray-400 px-2">
              {searchTerm.length}/{maxSearchLength}
            </span>
            <Button 
              onClick={handleSearch}
              className="rounded-full px-6 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700"
            >
              {isRTL ? 'بحث' : 'Search'}
            </Button>
          </div>

          {/* Popular Searches */}
          <div className="mt-8 text-center">
            <p className="text-sm text-gray-500 mb-4">
              {isRTL ? 'عمليات البحث الشائعة:' : 'Popular searches:'}
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {popularSearches.map((tag) => (
                <Button
                  key={tag.id}
                  variant="outline"
                  size="sm"
                  onClick={() => handlePopularSearch(tag)}
                  className="rounded-full border-gray-200 bg-white text-gray-700 hover:bg-gray-50 hover:border-blue-300 hover:text-blue-600 transition-all"
                >
                  {isRTL ? tag.labelAr : tag.label}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Results Section - Only show after search */}
      {hasSearched && (
        <section className="py-10 px-4 bg-white">
          <div className="container mx-auto max-w-7xl">
            <div className="flex gap-8">
              {/* Sidebar - Desktop */}
              <aside className="hidden lg:block w-72 shrink-0">
                <div className="sticky top-24">
                  {/* Categories */}
                  <div className="bg-card rounded-xl p-4 border mb-6">
                    <h3 className="font-semibold mb-4 flex items-center gap-2">
                      <Grid3X3 className="h-4 w-4 text-primary" />
                      {isRTL ? 'التصنيفات' : 'Categories'}
                    </h3>
                    <div className="space-y-1 max-h-[300px] overflow-y-auto">
                      {toolCategories.map((cat) => {
                        const Icon = cat.icon;
                        const isSelected = selectedCategory === cat.id;
                        return (
                          <div
                            key={cat.id}
                            onClick={() => handleCategorySelect(cat.id)}
                            className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-all ${
                              isSelected ? 'bg-primary/10 text-primary' : 'hover:bg-muted'
                            }`}
                          >
                            <Icon className="h-4 w-4" />
                            <span className="flex-1 text-sm">{isRTL ? cat.labelAr : cat.label}</span>
                            <span className="text-xs text-muted-foreground">{categoryCounts[cat.id] || 0}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  <FilterSidebar />
                </div>
              </aside>

              {/* Mobile Filter Button */}
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline" className="lg:hidden fixed bottom-6 right-6 z-50 gap-2 shadow-lg rounded-full">
                    <Filter className="h-4 w-4" />
                    {isRTL ? 'فلترة' : 'Filter'}
                  </Button>
                </SheetTrigger>
                <SheetContent side={isRTL ? 'right' : 'left'}>
                  <SheetHeader>
                    <SheetTitle>{isRTL ? 'فلترة الأدوات' : 'Filter Tools'}</SheetTitle>
                  </SheetHeader>
                  <div className="mt-6 space-y-6">
                    {/* Categories for mobile */}
                    <div className="bg-card rounded-xl p-4 border">
                      <h3 className="font-semibold mb-4">{isRTL ? 'التصنيفات' : 'Categories'}</h3>
                      <div className="space-y-1 max-h-[200px] overflow-y-auto">
                        {toolCategories.map((cat) => {
                          const Icon = cat.icon;
                          const isSelected = selectedCategory === cat.id;
                          return (
                            <div
                              key={cat.id}
                              onClick={() => handleCategorySelect(cat.id)}
                              className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-all ${
                                isSelected ? 'bg-primary/10 text-primary' : 'hover:bg-muted'
                              }`}
                            >
                              <Icon className="h-4 w-4" />
                              <span className="flex-1 text-sm">{isRTL ? cat.labelAr : cat.label}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                    <FilterSidebar />
                  </div>
                </SheetContent>
              </Sheet>

              {/* Tools Grid */}
              <div className="flex-1">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3 flex-wrap">
                    {searchTerm && (
                      <Badge variant="secondary" className="gap-1">
                        "{searchTerm}"
                        <X className="h-3 w-3 cursor-pointer" onClick={() => { setSearchTerm(''); setHasSearched(false); }} />
                      </Badge>
                    )}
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
                  <Button variant="ghost" size="sm" onClick={clearFilters} className="text-muted-foreground">
                    {isRTL ? 'مسح الكل' : 'Clear all'}
                  </Button>
                </div>

                {loading ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                    {[...Array(6)].map((_, i) => (
                      <Skeleton key={i} className="h-64 rounded-xl" />
                    ))}
                  </div>
                ) : displayTools.length === 0 ? (
                  <div className="text-center py-20 bg-gray-50 rounded-2xl border">
                    <Search className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold mb-2 text-gray-700">
                      {isRTL ? 'لم يتم العثور على أدوات' : 'No tools found'}
                    </h3>
                    <p className="text-gray-500 mb-4">
                      {isRTL ? 'جرب تغيير كلمات البحث أو الفلاتر' : 'Try changing search terms or filters'}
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

      {/* Categories Grid - Show when not searching */}
      {!hasSearched && (
        <section className="py-10 px-4 bg-white">
          <div className="container mx-auto max-w-7xl">
            <h2 className="text-2xl font-bold mb-8 text-center text-gray-800">
              {isRTL ? 'تصفح حسب التصنيف' : 'Browse by Category'}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {toolCategories.map((cat) => {
                const Icon = cat.icon;
                const count = categoryCounts[cat.id] || 0;
                return (
                  <Card
                    key={cat.id}
                    onClick={() => handleCategorySelect(cat.id)}
                    className="cursor-pointer transition-all duration-300 hover:shadow-lg hover:-translate-y-1 bg-white border-gray-100"
                  >
                    <CardContent className="p-5 text-center">
                      <div className={`w-14 h-14 mx-auto mb-4 rounded-2xl bg-gradient-to-br ${cat.color} flex items-center justify-center shadow-md`}>
                        <Icon className="h-7 w-7 text-white" />
                      </div>
                      <h3 className="font-semibold text-sm mb-1 text-gray-800 line-clamp-1">
                        {isRTL ? cat.labelAr : cat.label}
                      </h3>
                      <span className="text-xs text-gray-500">
                        {count} {isRTL ? 'أداة' : 'tools'}
                      </span>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Suggest Tool FAB */}
      <Dialog open={suggestDialogOpen} onOpenChange={setSuggestDialogOpen}>
        <DialogTrigger asChild>
          <Button 
            className="fixed bottom-6 left-6 z-50 gap-2 shadow-xl rounded-full bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600"
            size="lg"
          >
            <MessageSquarePlus className="h-5 w-5" />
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
  );
};

export default Categories;
