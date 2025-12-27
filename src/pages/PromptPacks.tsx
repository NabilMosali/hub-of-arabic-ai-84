import React, { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  Search, 
  Package, 
  Star, 
  Sparkles, 
  Copy, 
  Check,
  ExternalLink,
  BookOpen,
  Filter,
  ChevronDown
} from 'lucide-react';
import { toast } from 'sonner';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface PromptPack {
  id: string;
  title: string;
  title_ar: string;
  description: string | null;
  description_ar: string | null;
  source: string;
  source_url: string | null;
  version: string | null;
  image: string | null;
  prompts_count: number;
  featured: boolean;
  published: boolean;
  created_at: string;
}

interface PackPrompt {
  id: string;
  pack_id: string;
  title: string;
  title_ar: string;
  content: string;
  content_ar: string;
  sub_category: string | null;
  level: string | null;
  use_case: string | null;
  use_case_ar: string | null;
  industry: string | null;
  tags: string[] | null;
  display_order: number;
}

const PromptPacks = () => {
  const { isRTL } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSource, setSelectedSource] = useState<string | null>(null);
  const [selectedPack, setSelectedPack] = useState<PromptPack | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Fetch prompt packs
  const { data: packs, isLoading } = useQuery({
    queryKey: ['prompt-packs'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('prompt_packs')
        .select('*')
        .eq('published', true)
        .order('featured', { ascending: false })
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data as PromptPack[];
    }
  });

  // Fetch prompts for selected pack
  const { data: packPrompts, isLoading: loadingPrompts } = useQuery({
    queryKey: ['pack-prompts', selectedPack?.id],
    queryFn: async () => {
      if (!selectedPack?.id) return [];
      const { data, error } = await supabase
        .from('pack_prompts')
        .select('*')
        .eq('pack_id', selectedPack.id)
        .order('display_order', { ascending: true });
      
      if (error) throw error;
      return data as PackPrompt[];
    },
    enabled: !!selectedPack?.id
  });

  // Get unique sources
  const sources = [...new Set(packs?.map(p => p.source) || [])];

  // Filter packs
  const filteredPacks = packs?.filter(pack => {
    const matchesSearch = 
      pack.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pack.title_ar.includes(searchQuery) ||
      pack.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pack.description_ar?.includes(searchQuery);
    
    const matchesSource = !selectedSource || pack.source === selectedSource;
    
    return matchesSearch && matchesSource;
  });

  const copyToClipboard = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      toast.success(isRTL ? 'تم نسخ الأمر بنجاح' : 'Prompt copied successfully');
      setTimeout(() => setCopiedId(null), 2000);
    } catch (error) {
      toast.error(isRTL ? 'فشل في النسخ' : 'Failed to copy');
    }
  };

  const getSourceLabel = (source: string) => {
    switch (source) {
      case 'openai_academy':
        return isRTL ? 'أكاديمية OpenAI' : 'OpenAI Academy';
      case 'ai_hub':
        return 'AI HUB';
      default:
        return source;
    }
  };

  const getLevelColor = (level: string | null) => {
    switch (level) {
      case 'beginner':
        return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'intermediate':
        return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'advanced':
        return 'bg-red-500/20 text-red-400 border-red-500/30';
      default:
        return 'bg-primary/20 text-primary border-primary/30';
    }
  };

  const getLevelLabel = (level: string | null) => {
    if (!level) return isRTL ? 'عام' : 'General';
    switch (level) {
      case 'beginner':
        return isRTL ? 'مبتدئ' : 'Beginner';
      case 'intermediate':
        return isRTL ? 'متوسط' : 'Intermediate';
      case 'advanced':
        return isRTL ? 'متقدم' : 'Advanced';
      default:
        return level;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative py-20 bg-gradient-to-b from-primary/10 via-background to-background overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern opacity-5" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <Badge className="mb-4 bg-primary/20 text-primary border-primary/30">
              <Package className="h-3 w-3 mr-1" />
              {isRTL ? 'مجموعات الأوامر' : 'Prompt Packs'}
            </Badge>
            <h1 className="text-4xl md:text-5xl font-bold mb-6 gradient-text">
              {isRTL ? 'Prompt Packs' : 'Prompt Packs'}
            </h1>
            <p className="text-xl text-muted-foreground mb-8">
              {isRTL 
                ? 'مجموعات احترافية من الأوامر الجاهزة للاستخدام، مصنفة حسب المجال والقطاع'
                : 'Professional collections of ready-to-use prompts, classified by field and sector'}
            </p>

            {/* Search and Filter */}
            <div className="flex flex-col md:flex-row gap-4 max-w-2xl mx-auto">
              <div className="relative flex-1">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={isRTL ? 'ابحث في Prompt Packs...' : 'Search Prompt Packs...'}
                  className="pr-10 bg-background/50 backdrop-blur-sm border-primary/20"
                />
              </div>
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="gap-2">
                    <Filter className="h-4 w-4" />
                    {selectedSource ? getSourceLabel(selectedSource) : (isRTL ? 'المصدر' : 'Source')}
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem onClick={() => setSelectedSource(null)}>
                    {isRTL ? 'الكل' : 'All'}
                  </DropdownMenuItem>
                  {sources.map(source => (
                    <DropdownMenuItem key={source} onClick={() => setSelectedSource(source)}>
                      {getSourceLabel(source)}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </section>

      {/* Packs Grid */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <Card key={i} className="overflow-hidden">
                  <Skeleton className="h-40" />
                  <CardContent className="p-6">
                    <Skeleton className="h-6 w-3/4 mb-2" />
                    <Skeleton className="h-4 w-full mb-4" />
                    <Skeleton className="h-8 w-24" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filteredPacks?.length === 0 ? (
            <div className="text-center py-16">
              <Package className="h-16 w-16 mx-auto text-muted-foreground/50 mb-4" />
              <h3 className="text-xl font-semibold mb-2">
                {isRTL ? 'لا توجد حزم أوامر' : 'No Prompt Packs Found'}
              </h3>
              <p className="text-muted-foreground">
                {isRTL 
                  ? 'لم يتم العثور على أي حزم تطابق بحثك'
                  : 'No packs match your search criteria'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredPacks?.map(pack => (
                <Card 
                  key={pack.id} 
                  className="group overflow-hidden border-primary/10 hover:border-primary/30 transition-all duration-300 cursor-pointer hover:shadow-lg hover:shadow-primary/10"
                  onClick={() => setSelectedPack(pack)}
                >
                  {/* Pack Header */}
                  <div className="h-32 bg-gradient-to-br from-primary/20 via-purple-500/20 to-pink-500/20 relative flex items-center justify-center">
                    {pack.featured && (
                      <Badge className="absolute top-3 right-3 bg-yellow-500/20 text-yellow-400 border-yellow-500/30">
                        <Star className="h-3 w-3 mr-1" />
                        {isRTL ? 'مميز' : 'Featured'}
                      </Badge>
                    )}
                    <Package className="h-16 w-16 text-primary/50 group-hover:scale-110 transition-transform" />
                  </div>
                  
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="font-bold text-lg group-hover:text-primary transition-colors">
                        {isRTL ? pack.title_ar : pack.title}
                      </h3>
                      <Badge variant="outline" className="text-xs shrink-0">
                        {pack.prompts_count} {isRTL ? 'أمر' : 'prompts'}
                      </Badge>
                    </div>
                    
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                      {isRTL ? pack.description_ar : pack.description}
                    </p>
                    
                    <div className="flex items-center justify-between">
                      <Badge variant="secondary" className="text-xs">
                        {getSourceLabel(pack.source)}
                      </Badge>
                      <Button variant="ghost" size="sm" className="gap-1">
                        <BookOpen className="h-4 w-4" />
                        {isRTL ? 'عرض' : 'View'}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Pack Details Dialog */}
      <Dialog open={!!selectedPack} onOpenChange={() => setSelectedPack(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              <Package className="h-6 w-6 text-primary" />
              {isRTL ? selectedPack?.title_ar : selectedPack?.title}
            </DialogTitle>
          </DialogHeader>
          
          <div className="mb-4">
            <p className="text-muted-foreground">
              {isRTL ? selectedPack?.description_ar : selectedPack?.description}
            </p>
            <div className="flex items-center gap-3 mt-3">
              <Badge variant="secondary">
                {getSourceLabel(selectedPack?.source || '')}
              </Badge>
              {selectedPack?.source_url && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="gap-1"
                  onClick={() => window.open(selectedPack.source_url!, '_blank')}
                >
                  <ExternalLink className="h-4 w-4" />
                  {isRTL ? 'المصدر' : 'Source'}
                </Button>
              )}
            </div>
          </div>
          
          <ScrollArea className="h-[60vh]">
            {loadingPrompts ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => (
                  <Card key={i}>
                    <CardContent className="p-4">
                      <Skeleton className="h-5 w-1/3 mb-2" />
                      <Skeleton className="h-20 w-full" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : packPrompts?.length === 0 ? (
              <div className="text-center py-8">
                <Sparkles className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
                <p className="text-muted-foreground">
                  {isRTL ? 'لا توجد أوامر في هذه الحزمة بعد' : 'No prompts in this pack yet'}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {packPrompts?.map((prompt, index) => (
                  <Card key={prompt.id} className="border-primary/10">
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-base flex items-center gap-2">
                          <span className="w-6 h-6 rounded-full bg-primary/20 text-primary text-xs flex items-center justify-center">
                            {index + 1}
                          </span>
                          {isRTL ? prompt.title_ar : prompt.title}
                        </CardTitle>
                        <div className="flex items-center gap-2">
                          {prompt.level && (
                            <Badge className={`text-xs ${getLevelColor(prompt.level)}`}>
                              {getLevelLabel(prompt.level)}
                            </Badge>
                          )}
                          {prompt.sub_category && (
                            <Badge variant="outline" className="text-xs">
                              {prompt.sub_category}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="bg-muted/50 rounded-lg p-4 relative group">
                        <pre className="whitespace-pre-wrap text-sm font-mono">
                          {isRTL ? prompt.content_ar : prompt.content}
                        </pre>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="absolute top-2 left-2 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={(e) => {
                            e.stopPropagation();
                            copyToClipboard(isRTL ? prompt.content_ar : prompt.content, prompt.id);
                          }}
                        >
                          {copiedId === prompt.id ? (
                            <Check className="h-4 w-4 text-green-500" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                      
                      {(prompt.use_case || prompt.use_case_ar) && (
                        <p className="text-sm text-muted-foreground mt-3">
                          <span className="font-medium">
                            {isRTL ? 'الاستخدام: ' : 'Use case: '}
                          </span>
                          {isRTL ? prompt.use_case_ar : prompt.use_case}
                        </p>
                      )}
                      
                      {prompt.tags && prompt.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-3">
                          {prompt.tags.map((tag, i) => (
                            <Badge key={i} variant="secondary" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PromptPacks;