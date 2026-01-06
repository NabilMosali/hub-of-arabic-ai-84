import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { 
  Search, Grid, List, SlidersHorizontal, Clock, Star, TrendingUp, 
  Layers, X, Smartphone, Sparkles, ChevronLeft, ChevronRight, 
  Globe, Languages, DollarSign, Filter, Lightbulb, MessageSquarePlus,
  Image, Video, Music, FileText, Code, Palette, BarChart3, Users,
  Zap, BookOpen, Bot, Megaphone, FolderKanban, Headphones, Check
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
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
import { useToast } from '@/hooks/use-toast';

// Enhanced categories with icons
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

// Quick sections
const quickSections = [
  { id: 'top100', label: 'Top 100', labelAr: 'أفضل 100', icon: TrendingUp },
  { id: 'latest', label: 'Latest', labelAr: 'الأحدث', icon: Clock },
  { id: 'featured', label: 'Featured', labelAr: 'مميزة', icon: Star },
  { id: 'mobile', label: 'Mobile', labelAr: 'للجوال', icon: Smartphone },
];

// Popular search tags
const popularTags = [
  { labelAr: 'كتابة المحتوى', label: 'Content Writing' },
  { labelAr: 'تحرير الصور', label: 'Photo Editing' },
  { labelAr: 'إنشاء الفيديو', label: 'Video Creation' },
  { labelAr: 'مساعد برمجة', label: 'Coding Assistant' },
  { labelAr: 'تصميم جرافيك', label: 'Graphic Design' },
  { labelAr: 'تحويل الصوت', label: 'Voice Conversion' },
];

const AITools = () => {
  const { t, isRTL } = useLanguage();
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSection, setActiveSection] = useState<string>('all');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedPricing, setSelectedPricing] = useState<string[]>([]);
  const [arabicOnly, setArabicOnly] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [rawTools, setRawTools] = useState<any[]>([]);
  const [latestTools, setLatestTools] = useState<any[]>([]);
  const [topTools, setTopTools] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [categoryCounts, setCategoryCounts] = useState<Record<string, number>>({});
  const [suggestDialogOpen, setSuggestDialogOpen] = useState(false);
  const [suggestion, setSuggestion] = useState({ name: '', website: '', description: '' });
  const itemsPerPage = 24;

  // Handle URL params
  useEffect(() => {
    const categoryParam = searchParams.get('category');
    const sectionParam = searchParams.get('section');
    if (categoryParam) {
      setSelectedCategories([categoryParam]);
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

  // Fetch section tools
  useEffect(() => {
    const fetchSectionTools = async () => {
      const { data: latest } = await supabase
        .from('ai_tools')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(8);
      setLatestTools(latest || []);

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
          query = query.order('rating', { ascending: false });
        } else if (activeSection === 'featured') {
          query = query.eq('featured', true);
        }

        // Category filter
        if (selectedCategories.length > 0) {
          const categoryConditions = selectedCategories.map(cat => {
            const catInfo = toolCategories.find(c => c.id === cat);
            return catInfo ? `category.ilike.%${cat}%,category.ilike.%${catInfo.labelAr}%` : `category.ilike.%${cat}%`;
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
  }, [currentPage, activeSection, selectedCategories, selectedPricing, arabicOnly, searchQuery]);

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
  const displayTopTools = useMemo(() => topTools.map(transformTool), [topTools, isRTL]);

  const totalPages = Math.ceil(totalCount / itemsPerPage);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeSection, selectedCategories, selectedPricing, arabicOnly, searchQuery]);

  const clearFilters = () => {
    setSearchQuery('');
    setActiveSection('all');
    setSelectedCategories([]);
    setSelectedPricing([]);
    setArabicOnly(false);
    setSearchParams({});
  };

  const hasActiveFilters = activeSection !== 'all' || selectedCategories.length > 0 || selectedPricing.length > 0 || arabicOnly || searchQuery;

  const toggleCategory = (catId: string) => {
    setSelectedCategories(prev => 
      prev.includes(catId) ? prev.filter(c => c !== catId) : [...prev, catId]
    );
  };

  const togglePricing = (price: string) => {
    setSelectedPricing(prev => 
      prev.includes(price) ? prev.filter(p => p !== price) : [...prev, price]
    );
  };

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
          onClick={() => setArabicOnly(!arabicOnly)}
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
      <section className="relative py-20 md:py-28 overflow-hidden bg-gradient-to-br from-primary/10 via-background to-purple-500/10">
        {/* Animated Background */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-20 left-10 w-72 h-72 bg-primary/20 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse delay-1000" />
        </div>

        <div className="container mx-auto px-4 relative z-10">
          {/* Title */}
          <div className="text-center mb-10">
            <Badge variant="outline" className="mb-4 px-4 py-2">
              <Sparkles className="h-4 w-4 mr-2 text-primary" />
              {isRTL ? 'أكبر دليل عربي لأدوات الذكاء الاصطناعي' : 'Largest Arabic AI Tools Directory'}
            </Badge>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-4 bg-gradient-to-r from-foreground via-primary to-purple-500 bg-clip-text text-transparent">
              {isRTL ? 'اكتشف أدوات الذكاء الاصطناعي' : 'Discover AI Tools'}
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
              {isRTL 
                ? `أكثر من ${totalCount} أداة ذكاء اصطناعي تساعدك في إنجاز أعمالك بسهولة واحترافية`
                : `Over ${totalCount} AI tools to help you work smarter and more efficiently`
              }
            </p>
          </div>

          {/* Search Box */}
          <div className="max-w-3xl mx-auto mb-8">
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-r from-primary/50 to-purple-500/50 rounded-2xl blur-xl opacity-30 group-focus-within:opacity-50 transition-opacity" />
              <div className="relative flex items-center bg-card border border-border rounded-2xl shadow-lg overflow-hidden">
                <Search className="absolute left-4 rtl:right-4 rtl:left-auto h-5 w-5 text-muted-foreground" />
                <Input
                  placeholder={isRTL ? 'ابحث عن أدوات الذكاء الاصطناعي... مثال: كتابة محتوى، تحرير صور' : 'Search AI tools... e.g., content writing, photo editing'}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-14 pl-12 pr-32 rtl:pr-12 rtl:pl-32 border-0 bg-transparent text-lg focus-visible:ring-0"
                />
                <Button className="absolute right-2 rtl:left-2 rtl:right-auto h-10 px-6 rounded-xl">
                  {isRTL ? 'بحث' : 'Search'}
                </Button>
              </div>
            </div>

            {/* Popular Tags */}
            <div className="flex flex-wrap justify-center gap-2 mt-4">
              <span className="text-sm text-muted-foreground">{isRTL ? 'الأكثر بحثاً:' : 'Popular:'}</span>
              {popularTags.map((tag, i) => (
                <Badge 
                  key={i} 
                  variant="secondary" 
                  className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors"
                  onClick={() => setSearchQuery(isRTL ? tag.labelAr : tag.label)}
                >
                  {isRTL ? tag.labelAr : tag.label}
                </Badge>
              ))}
            </div>
          </div>

          {/* Quick Section Buttons */}
          <div className="flex flex-wrap justify-center gap-3 mb-6">
            {quickSections.map((section) => {
              const Icon = section.icon;
              const isActive = activeSection === section.id;
              return (
                <Button
                  key={section.id}
                  onClick={() => {
                    setActiveSection(section.id);
                    setSelectedCategories([]);
                  }}
                  variant={isActive ? 'default' : 'outline'}
                  className="rounded-full"
                >
                  <Icon className="h-4 w-4 mr-2 rtl:ml-2 rtl:mr-0" />
                  {isRTL ? section.labelAr : section.label}
                </Button>
              );
            })}
          </div>

          {/* Suggest Tool Button */}
          <div className="flex justify-center">
            <Dialog open={suggestDialogOpen} onOpenChange={setSuggestDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="ghost" className="text-primary hover:text-primary/80">
                  <MessageSquarePlus className="h-4 w-4 mr-2" />
                  {isRTL ? 'اقترح أداة جديدة' : 'Suggest a Tool'}
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{isRTL ? 'اقترح أداة ذكاء اصطناعي' : 'Suggest an AI Tool'}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label>{isRTL ? 'اسم الأداة *' : 'Tool Name *'}</Label>
                    <Input 
                      value={suggestion.name} 
                      onChange={(e) => setSuggestion({...suggestion, name: e.target.value})}
                      placeholder={isRTL ? 'مثال: ChatGPT' : 'e.g., ChatGPT'}
                    />
                  </div>
                  <div>
                    <Label>{isRTL ? 'رابط الموقع *' : 'Website URL *'}</Label>
                    <Input 
                      value={suggestion.website}
                      onChange={(e) => setSuggestion({...suggestion, website: e.target.value})}
                      placeholder="https://..."
                    />
                  </div>
                  <div>
                    <Label>{isRTL ? 'وصف مختصر' : 'Brief Description'}</Label>
                    <Textarea 
                      value={suggestion.description}
                      onChange={(e) => setSuggestion({...suggestion, description: e.target.value})}
                      placeholder={isRTL ? 'ما الذي تفعله هذه الأداة؟' : 'What does this tool do?'}
                    />
                  </div>
                  <Button onClick={handleSuggestTool} className="w-full">
                    <Lightbulb className="h-4 w-4 mr-2" />
                    {isRTL ? 'إرسال الاقتراح' : 'Submit Suggestion'}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="flex gap-8">
          {/* Sidebar Filters - Desktop */}
          <aside className="hidden lg:block w-72 flex-shrink-0">
            <div className="sticky top-24 bg-card border border-border rounded-2xl p-5">
              <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
                <Filter className="h-5 w-5" />
                {isRTL ? 'تصفية النتائج' : 'Filter Results'}
              </h2>
              <FilterContent />
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1 min-w-0">
            {/* Mobile Filter Button */}
            <div className="lg:hidden mb-4">
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline" className="w-full">
                    <SlidersHorizontal className="h-4 w-4 mr-2" />
                    {isRTL ? 'فلترة وتصفية' : 'Filter & Sort'}
                    {hasActiveFilters && (
                      <Badge variant="secondary" className="ml-2">{selectedCategories.length + selectedPricing.length + (arabicOnly ? 1 : 0)}</Badge>
                    )}
                  </Button>
                </SheetTrigger>
                <SheetContent side={isRTL ? 'right' : 'left'}>
                  <SheetHeader>
                    <SheetTitle>{isRTL ? 'تصفية النتائج' : 'Filter Results'}</SheetTitle>
                  </SheetHeader>
                  <div className="mt-6">
                    <FilterContent />
                  </div>
                </SheetContent>
              </Sheet>
            </div>

            {/* Active Filters */}
            {hasActiveFilters && (
              <div className="flex flex-wrap items-center gap-2 mb-6 p-4 bg-muted/50 rounded-xl">
                <span className="text-sm text-muted-foreground">{isRTL ? 'الفلاتر:' : 'Filters:'}</span>
                {activeSection !== 'all' && (
                  <Badge variant="secondary" className="gap-1">
                    {quickSections.find(s => s.id === activeSection)?.[isRTL ? 'labelAr' : 'label']}
                    <X className="h-3 w-3 cursor-pointer" onClick={() => setActiveSection('all')} />
                  </Badge>
                )}
                {selectedCategories.map(cat => (
                  <Badge key={cat} variant="secondary" className="gap-1">
                    {toolCategories.find(c => c.id === cat)?.[isRTL ? 'labelAr' : 'label']}
                    <X className="h-3 w-3 cursor-pointer" onClick={() => toggleCategory(cat)} />
                  </Badge>
                ))}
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
                <Button variant="ghost" size="sm" onClick={clearFilters} className="text-destructive">
                  {isRTL ? 'مسح الكل' : 'Clear all'}
                </Button>
              </div>
            )}

            {/* Results Header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold">
                  {hasActiveFilters 
                    ? (isRTL ? 'نتائج البحث' : 'Search Results')
                    : (isRTL ? 'جميع الأدوات' : 'All Tools')
                  }
                </h2>
                <p className="text-sm text-muted-foreground">
                  {totalCount} {isRTL ? 'أداة' : 'tools'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex border border-border rounded-lg p-1">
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

            {/* Featured & Latest Sections (only when no filters) */}
            {!hasActiveFilters && (
              <>
                {/* Latest Tools */}
                <section className="mb-10">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <div className="p-2 rounded-xl bg-primary/10">
                        <Clock className="h-5 w-5 text-primary" />
                      </div>
                      <h3 className="text-xl font-bold">{isRTL ? 'أحدث الأدوات' : 'Latest Tools'}</h3>
                    </div>
                    <Button variant="ghost" onClick={() => setActiveSection('latest')} className="text-primary">
                      {isRTL ? 'عرض الكل' : 'View All'}
                      {isRTL ? <ChevronLeft className="h-4 w-4 mr-1" /> : <ChevronRight className="h-4 w-4 ml-1" />}
                    </Button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                    {displayLatestTools.slice(0, 4).map((tool) => (
                      <AIToolCard key={tool.id} tool={tool} />
                    ))}
                  </div>
                </section>

                {/* Featured Tools */}
                <section className="mb-10">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <div className="p-2 rounded-xl bg-yellow-500/10">
                        <Star className="h-5 w-5 text-yellow-500" />
                      </div>
                      <h3 className="text-xl font-bold">{isRTL ? 'الأدوات المميزة' : 'Featured Tools'}</h3>
                    </div>
                    <Button variant="ghost" onClick={() => setActiveSection('featured')} className="text-primary">
                      {isRTL ? 'عرض الكل' : 'View All'}
                      {isRTL ? <ChevronLeft className="h-4 w-4 mr-1" /> : <ChevronRight className="h-4 w-4 ml-1" />}
                    </Button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                    {displayTopTools.slice(0, 4).map((tool) => (
                      <AIToolCard key={tool.id} tool={tool} featured />
                    ))}
                  </div>
                </section>

                {/* Categories Grid */}
                <section className="mb-10">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="p-2 rounded-xl bg-purple-500/10">
                      <Layers className="h-5 w-5 text-purple-500" />
                    </div>
                    <h3 className="text-xl font-bold">{isRTL ? 'تصفح حسب التصنيف' : 'Browse by Category'}</h3>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                    {toolCategories.slice(0, 10).map((cat) => {
                      const Icon = cat.icon;
                      return (
                        <Card 
                          key={cat.id} 
                          className="cursor-pointer hover:border-primary/50 hover:shadow-md transition-all group"
                          onClick={() => setSelectedCategories([cat.id])}
                        >
                          <CardContent className="p-4 text-center">
                            <div className={`inline-flex p-3 rounded-xl ${cat.color} text-white mb-2 group-hover:scale-110 transition-transform`}>
                              <Icon className="h-5 w-5" />
                            </div>
                            <h4 className="font-medium text-sm">{isRTL ? cat.labelAr : cat.label}</h4>
                            <p className="text-xs text-muted-foreground mt-1">{categoryCounts[cat.id] || 0} {isRTL ? 'أداة' : 'tools'}</p>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </section>
              </>
            )}

            {/* Tools Grid */}
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="bg-card border border-border rounded-2xl overflow-hidden animate-pulse">
                    <div className="h-32 bg-muted" />
                    <div className="p-4 space-y-3">
                      <div className="h-5 bg-muted rounded w-2/3" />
                      <div className="h-4 bg-muted rounded w-full" />
                      <div className="flex gap-2">
                        <div className="h-6 bg-muted rounded-full w-16" />
                        <div className="h-6 bg-muted rounded-full w-20" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : displayTools.length > 0 ? (
              <>
                <div className={viewMode === 'grid' 
                  ? 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4'
                  : 'space-y-4'
                }>
                  {displayTools.map((tool) => (
                    <AIToolCard key={tool.id} tool={tool} />
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex justify-center mt-10">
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
            ) : (
              <div className="text-center py-16">
                <Sparkles className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">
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
          </main>
        </div>
      </div>
    </div>
  );
};

export default AITools;
