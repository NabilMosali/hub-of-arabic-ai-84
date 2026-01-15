import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import { 
  Globe, Search, Download, RefreshCw, CheckCircle, XCircle, 
  Loader2, Play, Pause, Database, ExternalLink, FileQuestion, Image, Type, Zap, Sparkles
} from 'lucide-react';

interface ScrapedTool {
  name: string;
  name_ar: string;
  description: string;
  description_ar: string;
  category: string;
  pricing: string;
  website: string;
  image: string | null;
  features: string[];
  use_cases: string[];
  status: 'pending' | 'scraped' | 'saved' | 'error';
}

interface ExistingTool {
  id: string;
  name: string;
  image: string | null;
}

const ToolsScraper = () => {
  const { isRTL } = useLanguage();
  const { toast } = useToast();
  
  const [sourceUrl, setSourceUrl] = useState('https://aitoolsbot.com');
  const [isMapping, setIsMapping] = useState(false);
  const [isScraping, setIsScraping] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isFetchingDetails, setIsFetchingDetails] = useState(false);
  const [isFixingImages, setIsFixingImages] = useState(false);
  const [isFixingNames, setIsFixingNames] = useState(false);
  const [isBatchScraping, setIsBatchScraping] = useState(false);
  const [batchPaused, setBatchPaused] = useState(false);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [aiPaused, setAiPaused] = useState(false);
  
  const [toolUrls, setToolUrls] = useState<string[]>([]);
  const [scrapedTools, setScrapedTools] = useState<ScrapedTool[]>([]);
  const [existingTools, setExistingTools] = useState<ExistingTool[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [detailsProgress, setDetailsProgress] = useState(0);
  
  const [stats, setStats] = useState({
    total: 0,
    scraped: 0,
    saved: 0,
    errors: 0,
  });

  const [detailsStats, setDetailsStats] = useState({
    total: 0,
    processed: 0,
    faqAdded: 0,
    howItWorksAdded: 0,
    errors: 0,
  });

  const [batchStats, setBatchStats] = useState({
    total: 828,
    processed: 0,
    imagesUpdated: 0,
    faqAdded: 0,
    howItWorksAdded: 0,
    errors: 0,
    currentOffset: 0,
  });

  const [aiStats, setAiStats] = useState({
    total: 828,
    processed: 0,
    faqAdded: 0,
    howItWorksAdded: 0,
    skipped: 0,
    errors: 0,
    currentOffset: 0,
  });

  const [isFetchingImages, setIsFetchingImages] = useState(false);
  const [imagesPaused, setImagesPaused] = useState(false);
  const [imageStats, setImageStats] = useState({
    total: 828,
    processed: 0,
    imagesUpdated: 0,
    skipped: 0,
    errors: 0,
    currentOffset: 0,
  });

  // Step 1: Map the website to discover tool URLs
  const handleMapWebsite = async () => {
    setIsMapping(true);
    setToolUrls([]);
    setScrapedTools([]);
    setCurrentIndex(0);
    setProgress(0);
    
    try {
      const { data, error } = await supabase.functions.invoke('scrape-aitoolsbot', {
        body: { action: 'map', url: sourceUrl, limit: 600 }
      });

      if (error) throw error;

      if (data.success) {
        setToolUrls(data.data.toolUrls);
        setStats(prev => ({ ...prev, total: data.data.toolUrls.length }));
        toast({
          title: isRTL ? 'تم اكتشاف الأدوات' : 'Tools Discovered',
          description: isRTL 
            ? `تم العثور على ${data.data.toolUrls.length} أداة`
            : `Found ${data.data.toolUrls.length} tools`,
        });
      } else {
        throw new Error(data.error);
      }
    } catch (error) {
      console.error('Map error:', error);
      toast({
        title: isRTL ? 'خطأ' : 'Error',
        description: error instanceof Error ? error.message : 'Failed to map website',
        variant: 'destructive',
      });
    } finally {
      setIsMapping(false);
    }
  };

  // Step 2: Scrape individual tool details
  const handleStartScraping = async () => {
    if (toolUrls.length === 0) {
      toast({
        title: isRTL ? 'لا توجد أدوات' : 'No Tools',
        description: isRTL ? 'قم بتعيين الموقع أولاً' : 'Map the website first',
        variant: 'destructive',
      });
      return;
    }

    setIsScraping(true);
    setIsPaused(false);

    for (let i = currentIndex; i < toolUrls.length; i++) {
      if (isPaused) {
        setCurrentIndex(i);
        break;
      }

      const url = toolUrls[i];
      setProgress(((i + 1) / toolUrls.length) * 100);

      try {
        const { data, error } = await supabase.functions.invoke('scrape-aitoolsbot', {
          body: { action: 'scrape-tool', url }
        });

        if (error) throw error;

        if (data.success && data.data) {
          const tool: ScrapedTool = {
            ...data.data,
            status: 'scraped'
          };
          
          setScrapedTools(prev => [...prev, tool]);
          setStats(prev => ({ ...prev, scraped: prev.scraped + 1 }));
        }
      } catch (error) {
        console.error(`Error scraping ${url}:`, error);
        setStats(prev => ({ ...prev, errors: prev.errors + 1 }));
      }

      // Small delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 1500));
    }

    setIsScraping(false);
    if (!isPaused) {
      toast({
        title: isRTL ? 'اكتمل السحب' : 'Scraping Complete',
        description: isRTL 
          ? `تم سحب ${stats.scraped} أداة`
          : `Scraped ${stats.scraped} tools`,
      });
    }
  };

  // Pause scraping
  const handlePauseScraping = () => {
    setIsPaused(true);
  };

  // Step 3: Save tools to database
  const handleSaveToDatabase = async () => {
    const toolsToSave = scrapedTools.filter(t => t.status === 'scraped');
    
    if (toolsToSave.length === 0) {
      toast({
        title: isRTL ? 'لا توجد أدوات للحفظ' : 'No Tools to Save',
        variant: 'destructive',
      });
      return;
    }

    try {
      const { data, error } = await supabase.functions.invoke('scrape-aitoolsbot', {
        body: { action: 'save-tools', tools: toolsToSave }
      });

      if (error) throw error;

      if (data.success) {
        setStats(prev => ({ ...prev, saved: data.data.saved }));
        setScrapedTools(prev => 
          prev.map(t => t.status === 'scraped' ? { ...t, status: 'saved' } : t)
        );
        toast({
          title: isRTL ? 'تم الحفظ' : 'Saved',
          description: isRTL 
            ? `تم حفظ ${data.data.saved} أداة`
            : `Saved ${data.data.saved} tools`,
        });
      }
    } catch (error) {
      console.error('Save error:', error);
      toast({
        title: isRTL ? 'خطأ في الحفظ' : 'Save Error',
        description: error instanceof Error ? error.message : 'Failed to save',
        variant: 'destructive',
      });
    }
  };

  // Fetch existing tools from database
  const fetchExistingTools = async () => {
    const { data, error } = await supabase
      .from('ai_tools')
      .select('id, name, image')
      .order('name');
    
    if (!error && data) {
      setExistingTools(data);
      setDetailsStats(prev => ({ ...prev, total: data.length }));
    }
    return data || [];
  };

  // Scrape FAQ and how_it_works for existing tools
  const handleFetchDetails = async () => {
    setIsFetchingDetails(true);
    setDetailsProgress(0);
    setDetailsStats({ total: 0, processed: 0, faqAdded: 0, howItWorksAdded: 0, errors: 0 });

    try {
      const tools = await fetchExistingTools();
      if (tools.length === 0) {
        toast({
          title: isRTL ? 'لا توجد أدوات' : 'No Tools',
          description: isRTL ? 'لا توجد أدوات في قاعدة البيانات' : 'No tools in database',
          variant: 'destructive',
        });
        setIsFetchingDetails(false);
        return;
      }

      setDetailsStats(prev => ({ ...prev, total: tools.length }));

      for (let i = 0; i < tools.length; i++) {
        const tool = tools[i];
        setDetailsProgress(((i + 1) / tools.length) * 100);

        try {
          const { data, error } = await supabase.functions.invoke('scrape-aitoolsbot', {
            body: { action: 'scrape-tool-details', toolId: tool.id }
          });

          if (error) throw error;

          if (data.success) {
            setDetailsStats(prev => ({
              ...prev,
              processed: prev.processed + 1,
              faqAdded: prev.faqAdded + (data.data.faqCount || 0),
              howItWorksAdded: prev.howItWorksAdded + (data.data.howItWorksCount || 0),
            }));
          }
        } catch (err) {
          console.error(`Error fetching details for ${tool.name}:`, err);
          setDetailsStats(prev => ({ ...prev, errors: prev.errors + 1 }));
        }

        // Delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 2000));
      }

      toast({
        title: isRTL ? 'اكتمل سحب التفاصيل' : 'Details Fetch Complete',
        description: isRTL 
          ? `تم معالجة ${detailsStats.processed} أداة`
          : `Processed ${detailsStats.processed} tools`,
      });
    } catch (error) {
      console.error('Fetch details error:', error);
      toast({
        title: isRTL ? 'خطأ' : 'Error',
        description: error instanceof Error ? error.message : 'Failed to fetch details',
        variant: 'destructive',
      });
    } finally {
      setIsFetchingDetails(false);
    }
  };

  // Fix images - fetch proper image URLs instead of base64
  const handleFixImages = async () => {
    setIsFixingImages(true);
    
    try {
      const tools = await fetchExistingTools();
      const toolsWithBase64 = tools.filter(t => t.image?.startsWith('data:'));
      
      if (toolsWithBase64.length === 0) {
        toast({
          title: isRTL ? 'لا توجد صور للإصلاح' : 'No Images to Fix',
          description: isRTL ? 'جميع الصور بصيغة صحيحة' : 'All images are in correct format',
        });
        setIsFixingImages(false);
        return;
      }

      toast({
        title: isRTL ? 'جاري إصلاح الصور' : 'Fixing Images',
        description: isRTL 
          ? `سيتم إصلاح ${toolsWithBase64.length} صورة`
          : `Fixing ${toolsWithBase64.length} images`,
      });

      let fixed = 0;
      for (const tool of toolsWithBase64) {
        try {
          // Try to get image from tool website
          const { data, error } = await supabase.functions.invoke('scrape-aitoolsbot', {
            body: { 
              action: 'scrape-tool', 
              url: `https://aitoolsbot.com/tool/${tool.name.toLowerCase().replace(/\s+/g, '-')}` 
            }
          });

          if (data?.success && data.data?.image && !data.data.image.startsWith('data:')) {
            await supabase
              .from('ai_tools')
              .update({ image: data.data.image })
              .eq('id', tool.id);
            fixed++;
          } else {
            // Set to null if can't get proper URL
            await supabase
              .from('ai_tools')
              .update({ image: null })
              .eq('id', tool.id);
          }
        } catch (err) {
          console.error(`Error fixing image for ${tool.name}:`, err);
        }

        await new Promise(resolve => setTimeout(resolve, 1500));
      }

      toast({
        title: isRTL ? 'تم إصلاح الصور' : 'Images Fixed',
        description: isRTL 
          ? `تم إصلاح ${fixed} صورة`
          : `Fixed ${fixed} images`,
      });
    } catch (error) {
      console.error('Fix images error:', error);
      toast({
        title: isRTL ? 'خطأ' : 'Error',
        description: error instanceof Error ? error.message : 'Failed to fix images',
        variant: 'destructive',
      });
    } finally {
      setIsFixingImages(false);
    }
  };

  // Fix tool names - remove "موقع AItoolsBot لـ أدوات الذكاء الاصطناعي"
  const handleFixNames = async () => {
    setIsFixingNames(true);
    
    try {
      // Get tools with problematic names
      const { data: badTools, error } = await supabase
        .from('ai_tools')
        .select('id, name, name_ar')
        .or('name.ilike.%موقع AItoolsBot%,name_ar.ilike.%موقع AItoolsBot%');

      if (error) throw error;

      if (!badTools || badTools.length === 0) {
        toast({
          title: isRTL ? 'لا توجد أسماء للإصلاح' : 'No Names to Fix',
          description: isRTL ? 'جميع الأسماء صحيحة' : 'All names are correct',
        });
        setIsFixingNames(false);
        return;
      }

      toast({
        title: isRTL ? 'جاري إصلاح الأسماء' : 'Fixing Names',
        description: isRTL 
          ? `سيتم إصلاح ${badTools.length} أداة`
          : `Fixing ${badTools.length} tools`,
      });

      let fixed = 0;
      const suffixToRemove = ' - موقع AItoolsBot لـ أدوات الذكاء الاصطناعي';

      for (const tool of badTools) {
        try {
          const cleanName = tool.name.replace(suffixToRemove, '').trim();
          const cleanNameAr = tool.name_ar.replace(suffixToRemove, '').trim();

          await supabase
            .from('ai_tools')
            .update({ 
              name: cleanName,
              name_ar: cleanNameAr 
            })
            .eq('id', tool.id);
          
          fixed++;
        } catch (err) {
          console.error(`Error fixing name for ${tool.name}:`, err);
        }
      }

      toast({
        title: isRTL ? 'تم إصلاح الأسماء' : 'Names Fixed',
        description: isRTL 
          ? `تم إصلاح ${fixed} أداة`
          : `Fixed ${fixed} tools`,
      });
    } catch (error) {
      console.error('Fix names error:', error);
      toast({
        title: isRTL ? 'خطأ' : 'Error',
        description: error instanceof Error ? error.message : 'Failed to fix names',
        variant: 'destructive',
      });
    } finally {
      setIsFixingNames(false);
    }
  };

  // Batch scrape all tools for images, FAQ, and how_it_works
  const handleBatchScrape = async () => {
    setIsBatchScraping(true);
    setBatchPaused(false);
    
    // Get total count first
    const { count } = await supabase
      .from('ai_tools')
      .select('*', { count: 'exact', head: true });
    
    const totalTools = count || 828;
    setBatchStats(prev => ({ ...prev, total: totalTools }));

    let currentOffset = batchStats.currentOffset;
    const batchSize = 5; // Process 5 tools at a time

    while (currentOffset < totalTools && !batchPaused) {
      try {
        const { data, error } = await supabase.functions.invoke('scrape-aitoolsbot', {
          body: { 
            action: 'batch-scrape-details', 
            limit: batchSize, 
            offset: currentOffset 
          }
        });

        if (error) throw error;

        if (data.success && data.data) {
          setBatchStats(prev => ({
            ...prev,
            processed: prev.processed + data.data.processed,
            imagesUpdated: prev.imagesUpdated + data.data.imagesUpdated,
            faqAdded: prev.faqAdded + data.data.faqAdded,
            howItWorksAdded: prev.howItWorksAdded + data.data.howItWorksAdded,
            errors: prev.errors + data.data.errors,
            currentOffset: data.data.nextOffset,
          }));

          currentOffset = data.data.nextOffset;

          if (!data.data.hasMore) {
            break;
          }
        }
      } catch (err) {
        console.error('Batch scrape error:', err);
        setBatchStats(prev => ({ ...prev, errors: prev.errors + 1 }));
      }

      // Small delay between batches
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    setIsBatchScraping(false);
    
    if (!batchPaused) {
      toast({
        title: isRTL ? 'اكتمل السحب الشامل' : 'Batch Scraping Complete',
        description: isRTL 
          ? `تم معالجة ${batchStats.processed} أداة، ${batchStats.imagesUpdated} صورة، ${batchStats.faqAdded} FAQ`
          : `Processed ${batchStats.processed} tools, ${batchStats.imagesUpdated} images, ${batchStats.faqAdded} FAQs`,
      });
    }
  };

  const handlePauseBatchScrape = () => {
    setBatchPaused(true);
  };

  const handleResetBatchProgress = () => {
    setBatchStats({
      total: 828,
      processed: 0,
      imagesUpdated: 0,
      faqAdded: 0,
      howItWorksAdded: 0,
      errors: 0,
      currentOffset: 0,
    });
  };

  // Generate FAQ and how_it_works using AI (no scraping needed)
  const handleGenerateAI = async () => {
    setIsGeneratingAI(true);
    setAiPaused(false);
    
    // Get total count first
    const { count } = await supabase
      .from('ai_tools')
      .select('*', { count: 'exact', head: true });
    
    const totalTools = count || 828;
    setAiStats(prev => ({ ...prev, total: totalTools }));

    let currentOffset = aiStats.currentOffset;
    const batchSize = 5; // Process 5 tools at a time

    while (currentOffset < totalTools && !aiPaused) {
      try {
        const { data, error } = await supabase.functions.invoke('scrape-aitoolsbot', {
          body: { 
            action: 'generate-details', 
            limit: batchSize, 
            offset: currentOffset 
          }
        });

        if (error) throw error;

        if (data.success && data.data) {
          setAiStats(prev => ({
            ...prev,
            processed: prev.processed + data.data.processed + (data.data.skipped || 0),
            faqAdded: prev.faqAdded + data.data.faqAdded,
            howItWorksAdded: prev.howItWorksAdded + data.data.howItWorksAdded,
            skipped: prev.skipped + (data.data.skipped || 0),
            errors: prev.errors + data.data.errors,
            currentOffset: data.data.nextOffset,
          }));

          currentOffset = data.data.nextOffset;

          if (!data.data.hasMore) {
            break;
          }
        }
      } catch (err) {
        console.error('AI generation error:', err);
        setAiStats(prev => ({ ...prev, errors: prev.errors + 1 }));
      }

      // Small delay between batches
      await new Promise(resolve => setTimeout(resolve, 300));
    }

    setIsGeneratingAI(false);
    
    if (!aiPaused) {
      toast({
        title: isRTL ? 'اكتمل التوليد بالذكاء الاصطناعي' : 'AI Generation Complete',
        description: isRTL 
          ? `تم معالجة ${aiStats.processed} أداة، ${aiStats.faqAdded} FAQ، ${aiStats.howItWorksAdded} خطوة`
          : `Processed ${aiStats.processed} tools, ${aiStats.faqAdded} FAQs, ${aiStats.howItWorksAdded} steps`,
      });
    }
  };

  const handlePauseAI = () => {
    setAiPaused(true);
  };

  const handleResetAIProgress = () => {
    setAiStats({
      total: 828,
      processed: 0,
      faqAdded: 0,
      howItWorksAdded: 0,
      skipped: 0,
      errors: 0,
      currentOffset: 0,
    });
  };

  // Fetch images using Clearbit and Google Favicons
  const handleFetchImages = async () => {
    setIsFetchingImages(true);
    setImagesPaused(false);
    
    // Get total count first
    const { count } = await supabase
      .from('ai_tools')
      .select('*', { count: 'exact', head: true });
    
    const totalTools = count || 828;
    setImageStats(prev => ({ ...prev, total: totalTools }));

    let currentOffset = imageStats.currentOffset;
    const batchSize = 20; // Process 20 tools at a time

    while (currentOffset < totalTools && !imagesPaused) {
      try {
        const { data, error } = await supabase.functions.invoke('scrape-aitoolsbot', {
          body: { 
            action: 'fetch-images', 
            limit: batchSize, 
            offset: currentOffset 
          }
        });

        if (error) throw error;

        if (data.success && data.data) {
          setImageStats(prev => ({
            ...prev,
            processed: prev.processed + data.data.processed + (data.data.skipped || 0),
            imagesUpdated: prev.imagesUpdated + data.data.imagesUpdated,
            skipped: prev.skipped + (data.data.skipped || 0),
            errors: prev.errors + data.data.errors,
            currentOffset: data.data.nextOffset,
          }));

          currentOffset = data.data.nextOffset;

          if (!data.data.hasMore) {
            break;
          }
        }
      } catch (err) {
        console.error('Image fetch error:', err);
        setImageStats(prev => ({ ...prev, errors: prev.errors + 1 }));
      }

      // Small delay between batches
      await new Promise(resolve => setTimeout(resolve, 200));
    }

    setIsFetchingImages(false);
    
    if (!imagesPaused) {
      toast({
        title: isRTL ? 'اكتمل سحب الصور' : 'Image Fetch Complete',
        description: isRTL 
          ? `تم تحديث ${imageStats.imagesUpdated} صورة`
          : `Updated ${imageStats.imagesUpdated} images`,
      });
    }
  };

  const handlePauseFetchImages = () => {
    setImagesPaused(true);
  };

  const handleResetImageProgress = () => {
    setImageStats({
      total: 828,
      processed: 0,
      imagesUpdated: 0,
      skipped: 0,
      errors: 0,
      currentOffset: 0,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5 text-primary" />
            {isRTL ? 'سحب أدوات الذكاء الاصطناعي' : 'AI Tools Scraper'}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Source URL */}
          <div className="flex gap-2">
            <Input
              value={sourceUrl}
              onChange={(e) => setSourceUrl(e.target.value)}
              placeholder="https://aitoolsbot.com"
              className="flex-1"
              dir="ltr"
            />
            <Button 
              onClick={handleMapWebsite} 
              disabled={isMapping}
              className="gap-2"
            >
              {isMapping ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Search className="h-4 w-4" />
              )}
              {isRTL ? 'اكتشاف' : 'Discover'}
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-muted rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-primary">{stats.total}</div>
              <div className="text-sm text-muted-foreground">
                {isRTL ? 'إجمالي الأدوات' : 'Total Tools'}
              </div>
            </div>
            <div className="bg-muted rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-blue-500">{stats.scraped}</div>
              <div className="text-sm text-muted-foreground">
                {isRTL ? 'تم السحب' : 'Scraped'}
              </div>
            </div>
            <div className="bg-muted rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-green-500">{stats.saved}</div>
              <div className="text-sm text-muted-foreground">
                {isRTL ? 'تم الحفظ' : 'Saved'}
              </div>
            </div>
            <div className="bg-muted rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-red-500">{stats.errors}</div>
              <div className="text-sm text-muted-foreground">
                {isRTL ? 'أخطاء' : 'Errors'}
              </div>
            </div>
          </div>

          {/* Progress */}
          {toolUrls.length > 0 && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>{isRTL ? 'التقدم' : 'Progress'}</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-wrap gap-2">
            {toolUrls.length > 0 && !isScraping && (
              <Button onClick={handleStartScraping} className="gap-2">
                <Play className="h-4 w-4" />
                {currentIndex > 0 
                  ? (isRTL ? 'استئناف السحب' : 'Resume Scraping')
                  : (isRTL ? 'بدء السحب' : 'Start Scraping')
                }
              </Button>
            )}
            
            {isScraping && (
              <Button onClick={handlePauseScraping} variant="secondary" className="gap-2">
                <Pause className="h-4 w-4" />
                {isRTL ? 'إيقاف مؤقت' : 'Pause'}
              </Button>
            )}

            {scrapedTools.filter(t => t.status === 'scraped').length > 0 && (
              <Button onClick={handleSaveToDatabase} variant="outline" className="gap-2">
                <Database className="h-4 w-4" />
                {isRTL ? 'حفظ في قاعدة البيانات' : 'Save to Database'}
              </Button>
            )}
          </div>

          {/* Separator */}
          <div className="border-t pt-4 mt-4">
            <h3 className="font-medium mb-3 flex items-center gap-2">
              <Zap className="h-4 w-4 text-yellow-500" />
              {isRTL ? 'السحب الشامل (صور + تفاصيل + FAQ)' : 'Batch Scrape (Images + Details + FAQ)'}
            </h3>
            
            <div className="flex flex-wrap gap-2 mb-4">
              {!isBatchScraping ? (
                <Button 
                  onClick={handleBatchScrape} 
                  className="gap-2 bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600"
                >
                  <Zap className="h-4 w-4" />
                  {batchStats.currentOffset > 0 
                    ? (isRTL ? `استئناف من ${batchStats.currentOffset}` : `Resume from ${batchStats.currentOffset}`)
                    : (isRTL ? 'بدء السحب الشامل' : 'Start Batch Scraping')
                  }
                </Button>
              ) : (
                <Button 
                  onClick={handlePauseBatchScrape} 
                  variant="secondary"
                  className="gap-2"
                >
                  <Pause className="h-4 w-4" />
                  {isRTL ? 'إيقاف مؤقت' : 'Pause'}
                </Button>
              )}
              
              {batchStats.currentOffset > 0 && !isBatchScraping && (
                <Button 
                  onClick={handleResetBatchProgress} 
                  variant="outline"
                  className="gap-2"
                >
                  <RefreshCw className="h-4 w-4" />
                  {isRTL ? 'إعادة من البداية' : 'Reset Progress'}
                </Button>
              )}
            </div>

            {/* Batch Progress */}
            {(isBatchScraping || batchStats.processed > 0) && (
              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-sm">
                  <span>{isRTL ? 'التقدم الشامل' : 'Batch Progress'}</span>
                  <span>{batchStats.processed} / {batchStats.total} ({Math.round((batchStats.processed / batchStats.total) * 100)}%)</span>
                </div>
                <Progress value={(batchStats.processed / batchStats.total) * 100} className="h-3" />
                <div className="grid grid-cols-2 md:grid-cols-5 gap-2 mt-3">
                  <div className="bg-primary/10 rounded-lg p-3 text-center">
                    <div className="text-xl font-bold">{batchStats.processed}</div>
                    <div className="text-xs text-muted-foreground">{isRTL ? 'تم المعالجة' : 'Processed'}</div>
                  </div>
                  <div className="bg-purple-500/10 rounded-lg p-3 text-center">
                    <div className="text-xl font-bold text-purple-500">{batchStats.imagesUpdated}</div>
                    <div className="text-xs text-muted-foreground">{isRTL ? 'صور محدثة' : 'Images'}</div>
                  </div>
                  <div className="bg-green-500/10 rounded-lg p-3 text-center">
                    <div className="text-xl font-bold text-green-500">{batchStats.faqAdded}</div>
                    <div className="text-xs text-muted-foreground">FAQ</div>
                  </div>
                  <div className="bg-blue-500/10 rounded-lg p-3 text-center">
                    <div className="text-xl font-bold text-blue-500">{batchStats.howItWorksAdded}</div>
                    <div className="text-xs text-muted-foreground">{isRTL ? 'خطوات' : 'Steps'}</div>
                  </div>
                  <div className="bg-red-500/10 rounded-lg p-3 text-center">
                    <div className="text-xl font-bold text-red-500">{batchStats.errors}</div>
                    <div className="text-xs text-muted-foreground">{isRTL ? 'أخطاء' : 'Errors'}</div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* AI Generation Section */}
          <div className="border-t pt-4 mt-4">
            <h3 className="font-medium mb-3 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-purple-500" />
              {isRTL ? 'توليد التفاصيل بالذكاء الاصطناعي (بدون سحب)' : 'Generate Details with AI (No Scraping)'}
            </h3>
            <p className="text-sm text-muted-foreground mb-3">
              {isRTL 
                ? 'يولّد FAQ وخطوات الاستخدام باستخدام الذكاء الاصطناعي بناءً على معلومات الأداة الموجودة'
                : 'Generates FAQ and how-to-use steps using AI based on existing tool information'
              }
            </p>
            
            <div className="flex flex-wrap gap-2 mb-4">
              {!isGeneratingAI ? (
                <Button 
                  onClick={handleGenerateAI} 
                  className="gap-2 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                >
                  <Sparkles className="h-4 w-4" />
                  {aiStats.currentOffset > 0 
                    ? (isRTL ? `استئناف من ${aiStats.currentOffset}` : `Resume from ${aiStats.currentOffset}`)
                    : (isRTL ? 'بدء التوليد بالذكاء الاصطناعي' : 'Start AI Generation')
                  }
                </Button>
              ) : (
                <Button 
                  onClick={handlePauseAI} 
                  variant="secondary"
                  className="gap-2"
                >
                  <Pause className="h-4 w-4" />
                  {isRTL ? 'إيقاف مؤقت' : 'Pause'}
                </Button>
              )}
              
              {aiStats.currentOffset > 0 && !isGeneratingAI && (
                <Button 
                  onClick={handleResetAIProgress} 
                  variant="outline"
                  className="gap-2"
                >
                  <RefreshCw className="h-4 w-4" />
                  {isRTL ? 'إعادة من البداية' : 'Reset Progress'}
                </Button>
              )}
            </div>

            {/* AI Progress */}
            {(isGeneratingAI || aiStats.processed > 0) && (
              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-sm">
                  <span>{isRTL ? 'تقدم التوليد' : 'Generation Progress'}</span>
                  <span>{aiStats.processed} / {aiStats.total} ({Math.round((aiStats.processed / aiStats.total) * 100)}%)</span>
                </div>
                <Progress value={(aiStats.processed / aiStats.total) * 100} className="h-3" />
                <div className="grid grid-cols-2 md:grid-cols-5 gap-2 mt-3">
                  <div className="bg-primary/10 rounded-lg p-3 text-center">
                    <div className="text-xl font-bold">{aiStats.processed}</div>
                    <div className="text-xs text-muted-foreground">{isRTL ? 'تم المعالجة' : 'Processed'}</div>
                  </div>
                  <div className="bg-gray-500/10 rounded-lg p-3 text-center">
                    <div className="text-xl font-bold text-gray-500">{aiStats.skipped}</div>
                    <div className="text-xs text-muted-foreground">{isRTL ? 'تم تخطيه' : 'Skipped'}</div>
                  </div>
                  <div className="bg-green-500/10 rounded-lg p-3 text-center">
                    <div className="text-xl font-bold text-green-500">{aiStats.faqAdded}</div>
                    <div className="text-xs text-muted-foreground">FAQ</div>
                  </div>
                  <div className="bg-blue-500/10 rounded-lg p-3 text-center">
                    <div className="text-xl font-bold text-blue-500">{aiStats.howItWorksAdded}</div>
                    <div className="text-xs text-muted-foreground">{isRTL ? 'خطوات' : 'Steps'}</div>
                  </div>
                  <div className="bg-red-500/10 rounded-lg p-3 text-center">
                    <div className="text-xl font-bold text-red-500">{aiStats.errors}</div>
                    <div className="text-xs text-muted-foreground">{isRTL ? 'أخطاء' : 'Errors'}</div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Image Fetch Section */}
          <div className="border-t pt-4 mt-4">
            <h3 className="font-medium mb-3 flex items-center gap-2">
              <Image className="h-4 w-4 text-green-500" />
              {isRTL ? 'سحب الصور (Clearbit + Google Favicons)' : 'Fetch Images (Clearbit + Google Favicons)'}
            </h3>
            <p className="text-sm text-muted-foreground mb-3">
              {isRTL 
                ? 'يسحب صور الأدوات من مواقعها الأصلية باستخدام Clearbit Logo API و Google Favicons'
                : 'Fetches tool images from their original websites using Clearbit Logo API and Google Favicons'
              }
            </p>
            
            <div className="flex flex-wrap gap-2 mb-4">
              {!isFetchingImages ? (
                <Button 
                  onClick={handleFetchImages} 
                  className="gap-2 bg-gradient-to-r from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600"
                >
                  <Image className="h-4 w-4" />
                  {imageStats.currentOffset > 0 
                    ? (isRTL ? `استئناف من ${imageStats.currentOffset}` : `Resume from ${imageStats.currentOffset}`)
                    : (isRTL ? 'بدء سحب الصور' : 'Start Fetching Images')
                  }
                </Button>
              ) : (
                <Button 
                  onClick={handlePauseFetchImages} 
                  variant="secondary"
                  className="gap-2"
                >
                  <Pause className="h-4 w-4" />
                  {isRTL ? 'إيقاف مؤقت' : 'Pause'}
                </Button>
              )}
              
              {imageStats.currentOffset > 0 && !isFetchingImages && (
                <Button 
                  onClick={handleResetImageProgress} 
                  variant="outline"
                  className="gap-2"
                >
                  <RefreshCw className="h-4 w-4" />
                  {isRTL ? 'إعادة من البداية' : 'Reset Progress'}
                </Button>
              )}
            </div>

            {/* Image Progress */}
            {(isFetchingImages || imageStats.processed > 0) && (
              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-sm">
                  <span>{isRTL ? 'تقدم سحب الصور' : 'Image Fetch Progress'}</span>
                  <span>{imageStats.processed} / {imageStats.total} ({Math.round((imageStats.processed / imageStats.total) * 100)}%)</span>
                </div>
                <Progress value={(imageStats.processed / imageStats.total) * 100} className="h-3" />
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-3">
                  <div className="bg-primary/10 rounded-lg p-3 text-center">
                    <div className="text-xl font-bold">{imageStats.processed}</div>
                    <div className="text-xs text-muted-foreground">{isRTL ? 'تم المعالجة' : 'Processed'}</div>
                  </div>
                  <div className="bg-green-500/10 rounded-lg p-3 text-center">
                    <div className="text-xl font-bold text-green-500">{imageStats.imagesUpdated}</div>
                    <div className="text-xs text-muted-foreground">{isRTL ? 'صور محدثة' : 'Updated'}</div>
                  </div>
                  <div className="bg-gray-500/10 rounded-lg p-3 text-center">
                    <div className="text-xl font-bold text-gray-500">{imageStats.skipped}</div>
                    <div className="text-xs text-muted-foreground">{isRTL ? 'تم تخطيه' : 'Skipped'}</div>
                  </div>
                  <div className="bg-red-500/10 rounded-lg p-3 text-center">
                    <div className="text-xl font-bold text-red-500">{imageStats.errors}</div>
                    <div className="text-xs text-muted-foreground">{isRTL ? 'أخطاء' : 'Errors'}</div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Separator - Old Tools */}
          <div className="border-t pt-4 mt-4">
            <h3 className="font-medium mb-3 flex items-center gap-2">
              <FileQuestion className="h-4 w-4" />
              {isRTL ? 'أدوات إضافية' : 'Additional Tools'}
            </h3>
            
            <div className="flex flex-wrap gap-2">
              <Button 
                onClick={handleFetchDetails} 
                disabled={isFetchingDetails}
                variant="outline"
                className="gap-2"
              >
                {isFetchingDetails ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <FileQuestion className="h-4 w-4" />
                )}
                {isRTL ? 'سحب FAQ وخطوات الاستخدام' : 'Fetch FAQ & How It Works'}
              </Button>

              <Button 
                onClick={handleFixImages} 
                disabled={isFixingImages}
                variant="outline"
                className="gap-2"
              >
                {isFixingImages ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Image className="h-4 w-4" />
                )}
                {isRTL ? 'إصلاح الصور' : 'Fix Images'}
              </Button>

              <Button 
                onClick={handleFixNames} 
                disabled={isFixingNames}
                variant="outline"
                className="gap-2"
              >
                {isFixingNames ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Type className="h-4 w-4" />
                )}
                {isRTL ? 'إصلاح الأسماء' : 'Fix Names'}
              </Button>
            </div>

            {/* Details Progress */}
            {isFetchingDetails && (
              <div className="mt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span>{isRTL ? 'تقدم سحب التفاصيل' : 'Details Fetch Progress'}</span>
                  <span>{Math.round(detailsProgress)}%</span>
                </div>
                <Progress value={detailsProgress} className="h-2" />
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-2">
                  <div className="bg-muted/50 rounded p-2 text-center text-sm">
                    <div className="font-bold">{detailsStats.processed}</div>
                    <div className="text-xs text-muted-foreground">{isRTL ? 'معالجة' : 'Processed'}</div>
                  </div>
                  <div className="bg-muted/50 rounded p-2 text-center text-sm">
                    <div className="font-bold text-green-500">{detailsStats.faqAdded}</div>
                    <div className="text-xs text-muted-foreground">FAQ</div>
                  </div>
                  <div className="bg-muted/50 rounded p-2 text-center text-sm">
                    <div className="font-bold text-blue-500">{detailsStats.howItWorksAdded}</div>
                    <div className="text-xs text-muted-foreground">{isRTL ? 'خطوات' : 'Steps'}</div>
                  </div>
                  <div className="bg-muted/50 rounded p-2 text-center text-sm">
                    <div className="font-bold text-red-500">{detailsStats.errors}</div>
                    <div className="text-xs text-muted-foreground">{isRTL ? 'أخطاء' : 'Errors'}</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Discovered URLs */}
      {toolUrls.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              {isRTL ? `الروابط المكتشفة (${toolUrls.length})` : `Discovered URLs (${toolUrls.length})`}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-48">
              <div className="space-y-1">
                {toolUrls.slice(0, 50).map((url, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-sm">
                    <Badge variant={idx < currentIndex ? 'default' : 'secondary'} className="w-8 justify-center">
                      {idx + 1}
                    </Badge>
                    <a 
                      href={url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-muted-foreground hover:text-primary truncate flex-1"
                    >
                      {url}
                    </a>
                    {idx < stats.scraped && <CheckCircle className="h-4 w-4 text-green-500" />}
                  </div>
                ))}
                {toolUrls.length > 50 && (
                  <div className="text-sm text-muted-foreground py-2">
                    ... {isRTL ? `و ${toolUrls.length - 50} رابط آخر` : `and ${toolUrls.length - 50} more`}
                  </div>
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      )}

      {/* Scraped Tools */}
      {scrapedTools.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              {isRTL ? `الأدوات المسحوبة (${scrapedTools.length})` : `Scraped Tools (${scrapedTools.length})`}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-96">
              <div className="space-y-3">
                {scrapedTools.map((tool, idx) => (
                  <div 
                    key={idx} 
                    className="flex items-start gap-4 p-4 bg-muted rounded-lg"
                  >
                    {tool.image && (
                      <img 
                        src={tool.image} 
                        alt={tool.name}
                        className="w-12 h-12 rounded-lg object-cover"
                        onError={(e) => { e.currentTarget.style.display = 'none'; }}
                      />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold truncate">{tool.name}</h3>
                        <Badge variant={
                          tool.status === 'saved' ? 'default' :
                          tool.status === 'scraped' ? 'secondary' :
                          tool.status === 'error' ? 'destructive' : 'outline'
                        }>
                          {tool.status === 'saved' && <CheckCircle className="h-3 w-3 mr-1" />}
                          {tool.status === 'error' && <XCircle className="h-3 w-3 mr-1" />}
                          {tool.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {isRTL ? tool.description_ar : tool.description}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge variant="outline">{tool.category}</Badge>
                        <Badge variant="outline">{tool.pricing}</Badge>
                        <a 
                          href={tool.website} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-xs text-primary hover:underline flex items-center gap-1"
                        >
                          <ExternalLink className="h-3 w-3" />
                          {isRTL ? 'زيارة' : 'Visit'}
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ToolsScraper;
