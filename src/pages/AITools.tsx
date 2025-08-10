import React, { useState, useMemo, useEffect } from 'react';
import { Search, Filter, Grid, List, SlidersHorizontal } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import AIToolCard from '@/components/common/AIToolCard';
import { useLanguage } from '@/contexts/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import aiToolsBg from '@/assets/ai-tools-bg.jpg';

const AITools = () => {
  const { t, isRTL } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedPricing, setSelectedPricing] = useState('all');
  const [selectedLanguage, setSelectedLanguage] = useState('all');
  const [sortBy, setSortBy] = useState('latest');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [allTools, setAllTools] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // جلب البيانات من Supabase
  useEffect(() => {
    const fetchTools = async () => {
      try {
        const { data, error } = await supabase
          .from('ai_tools')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) throw error;

        // تحويل البيانات إلى الشكل المطلوب
        const formattedTools = data?.map(tool => ({
          id: tool.id,
          name: tool.name,
          description: isRTL ? tool.description_ar : tool.description,
          category: tool.category,
          pricing: tool.pricing.toLowerCase(),
          website: tool.website,
          logo: tool.image || (tool as any).logo || 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=64&h=64&fit=crop&crop=center',
          rating: tool.rating || 0,
          users: tool.users || '0',
          supportedLanguages: tool.supported_languages || [],
          features: tool.features || [],
          country: tool.country || 'Unknown',
          addedDate: tool.created_at
        })) || [];

        setAllTools(formattedTools);
      } catch (error) {
        console.error('Error fetching tools:', error);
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

      <div className="container mx-auto px-4 py-8">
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
          <div className="text-center py-16">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-muted-foreground">
              {isRTL ? 'جاري تحميل الأدوات...' : 'Loading tools...'}
            </p>
          </div>
        ) : filteredTools.length > 0 ? (
          <div className={`grid gap-6 ${
            viewMode === 'grid' 
              ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' 
              : 'grid-cols-1'
          }`}>
            {filteredTools.map((tool, index) => (
              <div
                key={tool.id}
                className="animate-fade-in"
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <AIToolCard tool={tool} />
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="max-w-md mx-auto">
              <Filter className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">
                {isRTL ? 'لا توجد نتائج' : 'No results found'}
              </h3>
              <p className="text-muted-foreground mb-4">
                {isRTL 
                  ? 'لم نتمكن من العثور على أدوات تطابق معايير البحث الخاصة بك'
                  : "We couldn't find any tools matching your search criteria"
                }
              </p>
              <Button onClick={clearFilters}>
                {t('common.clear')} {isRTL ? 'المرشحات' : 'Filters'}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AITools;