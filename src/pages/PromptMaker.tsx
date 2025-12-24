import React, { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { 
  Wand2, Copy, Check, Loader2, Sparkles, Brain, 
  FileText, Image, Video, Package, Zap, ArrowRight,
  Target, Lightbulb, Settings, ChevronRight, Save, Heart,
  Bookmark, Trash2, Clock, Share2, Link as LinkIcon
} from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { Link } from 'react-router-dom';

interface SavedPrompt {
  id: string;
  title: string;
  prompt_content: string;
  tool_type: string;
  platform: string | null;
  output_style: string | null;
  original_idea: string | null;
  is_favorite: boolean;
  is_public?: boolean;
  share_id?: string | null;
  created_at: string;
}

const PromptMaker = () => {
  const { language } = useLanguage();
  const { user } = useAuth();
  const isRTL = language === 'ar';
  
  const [idea, setIdea] = useState('');
  const [toolType, setToolType] = useState('text');
  const [platform, setPlatform] = useState('ChatGPT');
  const [outputStyle, setOutputStyle] = useState('professional');
  const [outputLanguage, setOutputLanguage] = useState('ar');
  const [additionalDetails, setAdditionalDetails] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  
  // Save dialog state
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [promptTitle, setPromptTitle] = useState('');
  const [saving, setSaving] = useState(false);
  
  // Saved prompts state
  const [savedPrompts, setSavedPrompts] = useState<SavedPrompt[]>([]);
  const [showSavedPrompts, setShowSavedPrompts] = useState(false);
  const [loadingPrompts, setLoadingPrompts] = useState(false);

  // Fetch saved prompts when user is logged in
  useEffect(() => {
    if (user) {
      fetchSavedPrompts();
    }
  }, [user]);

  const fetchSavedPrompts = async () => {
    if (!user) return;
    
    setLoadingPrompts(true);
    try {
      const { data, error } = await supabase
        .from('saved_prompts')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(20);
      
      if (error) throw error;
      setSavedPrompts(data || []);
    } catch (error) {
      console.error('Error fetching saved prompts:', error);
    } finally {
      setLoadingPrompts(false);
    }
  };

  const handleSavePrompt = async () => {
    if (!user) {
      toast.error(isRTL ? 'يجب تسجيل الدخول لحفظ الأوامر' : 'Please login to save prompts');
      return;
    }

    if (!promptTitle.trim()) {
      toast.error(isRTL ? 'يرجى إدخال عنوان للأمر' : 'Please enter a title for the prompt');
      return;
    }

    setSaving(true);
    try {
      const { error } = await supabase.from('saved_prompts').insert({
        user_id: user.id,
        title: promptTitle,
        prompt_content: result,
        tool_type: toolType,
        platform: platform,
        output_style: outputStyle,
        original_idea: idea,
      });

      if (error) throw error;

      toast.success(isRTL ? 'تم حفظ الأمر بنجاح!' : 'Prompt saved successfully!');
      setSaveDialogOpen(false);
      setPromptTitle('');
      fetchSavedPrompts();
    } catch (error) {
      console.error('Error saving prompt:', error);
      toast.error(isRTL ? 'حدث خطأ أثناء الحفظ' : 'Error saving prompt');
    } finally {
      setSaving(false);
    }
  };

  const handleDeletePrompt = async (id: string) => {
    try {
      const { error } = await supabase.from('saved_prompts').delete().eq('id', id);
      if (error) throw error;
      
      toast.success(isRTL ? 'تم الحذف بنجاح' : 'Deleted successfully');
      setSavedPrompts(prev => prev.filter(p => p.id !== id));
    } catch (error) {
      console.error('Error deleting prompt:', error);
      toast.error(isRTL ? 'حدث خطأ أثناء الحذف' : 'Error deleting prompt');
    }
  };

  const handleToggleFavorite = async (id: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('saved_prompts')
        .update({ is_favorite: !currentStatus })
        .eq('id', id);
      
      if (error) throw error;
      
      setSavedPrompts(prev => 
        prev.map(p => p.id === id ? { ...p, is_favorite: !currentStatus } : p)
      );
    } catch (error) {
      console.error('Error updating favorite:', error);
    }
  };

  const generateShareId = () => {
    return Math.random().toString(36).substring(2, 10) + Date.now().toString(36);
  };

  const handleSharePrompt = async (prompt: SavedPrompt) => {
    try {
      let shareId = prompt.share_id;
      
      // If not already shared, generate share_id and make public
      if (!shareId) {
        shareId = generateShareId();
        const { error } = await supabase
          .from('saved_prompts')
          .update({ is_public: true, share_id: shareId })
          .eq('id', prompt.id);
        
        if (error) throw error;
        
        setSavedPrompts(prev => 
          prev.map(p => p.id === prompt.id ? { ...p, is_public: true, share_id: shareId } : p)
        );
      }
      
      const shareUrl = `${window.location.origin}/shared/${shareId}`;
      
      if (navigator.share) {
        await navigator.share({
          title: prompt.title,
          text: isRTL ? 'شاهد هذا الأمر الاحترافي' : 'Check out this AI prompt',
          url: shareUrl,
        });
      } else {
        await navigator.clipboard.writeText(shareUrl);
        toast.success(isRTL ? 'تم نسخ رابط المشاركة!' : 'Share link copied!');
      }
    } catch (error) {
      console.error('Error sharing prompt:', error);
      toast.error(isRTL ? 'حدث خطأ أثناء المشاركة' : 'Error sharing prompt');
    }
  };

  const handleTogglePublic = async (id: string, currentStatus: boolean) => {
    try {
      const updates: { is_public: boolean; share_id?: string | null } = { 
        is_public: !currentStatus 
      };
      
      // If making public and no share_id, generate one
      if (!currentStatus) {
        updates.share_id = generateShareId();
      }
      
      const { error } = await supabase
        .from('saved_prompts')
        .update(updates)
        .eq('id', id);
      
      if (error) throw error;
      
      setSavedPrompts(prev => 
        prev.map(p => p.id === id ? { ...p, ...updates } : p)
      );
      
      toast.success(!currentStatus 
        ? (isRTL ? 'تم تفعيل المشاركة' : 'Sharing enabled')
        : (isRTL ? 'تم إيقاف المشاركة' : 'Sharing disabled')
      );
    } catch (error) {
      console.error('Error updating public status:', error);
    }
  };

  const handleLoadPrompt = (prompt: SavedPrompt) => {
    setResult(prompt.prompt_content);
    setToolType(prompt.tool_type);
    if (prompt.platform) setPlatform(prompt.platform);
    if (prompt.output_style) setOutputStyle(prompt.output_style);
    if (prompt.original_idea) setIdea(prompt.original_idea);
    setShowSavedPrompts(false);
    toast.success(isRTL ? 'تم تحميل الأمر' : 'Prompt loaded');
  };

  const toolTypes = [
    { 
      id: 'text', 
      icon: FileText, 
      label: isRTL ? 'نصوص' : 'Text',
      color: 'from-blue-500 to-cyan-500',
      platforms: ['ChatGPT', 'Claude', 'Gemini', 'GPT-4', 'GPT-5', 'Llama']
    },
    { 
      id: 'image', 
      icon: Image, 
      label: isRTL ? 'صور' : 'Images',
      color: 'from-purple-500 to-pink-500',
      platforms: ['Midjourney', 'DALL-E 3', 'Stable Diffusion', 'Leonardo AI', 'Ideogram', 'Flux']
    },
    { 
      id: 'video', 
      icon: Video, 
      label: isRTL ? 'فيديو' : 'Video',
      color: 'from-red-500 to-orange-500',
      platforms: ['Veo 3', 'Runway', 'Pika', 'Sora', 'Kling', 'Luma']
    },
    { 
      id: 'product', 
      icon: Package, 
      label: isRTL ? 'منتجات' : 'Products',
      color: 'from-emerald-500 to-teal-500',
      platforms: ['Amazon', 'Shopify', 'eBay', 'Etsy', 'WooCommerce', 'General E-commerce']
    },
  ];

  const outputStyles = [
    { id: 'professional', label: isRTL ? 'احترافي' : 'Professional' },
    { id: 'marketing', label: isRTL ? 'تسويقي' : 'Marketing' },
    { id: 'creative', label: isRTL ? 'إبداعي' : 'Creative' },
    { id: 'casual', label: isRTL ? 'غير رسمي' : 'Casual' },
    { id: 'formal', label: isRTL ? 'رسمي' : 'Formal' },
  ];

  const languages = [
    { id: 'ar', label: isRTL ? 'العربية' : 'Arabic' },
    { id: 'en', label: isRTL ? 'الإنجليزية' : 'English' },
    { id: 'both', label: isRTL ? 'ثنائي اللغة' : 'Bilingual' },
  ];

  const currentToolType = toolTypes.find(t => t.id === toolType);

  const handleGenerate = async () => {
    if (!idea.trim()) {
      toast.error(isRTL ? 'يرجى إدخال فكرتك أولاً' : 'Please enter your idea first');
      return;
    }

    setLoading(true);
    setResult('');

    try {
      const response = await supabase.functions.invoke('prompt-engineer', {
        body: {
          service: 'prompt_maker',
          prompt: idea,
          options: {
            toolType,
            platform,
            outputStyle,
            outputLanguage,
            additionalDetails,
          },
          language: outputLanguage === 'both' ? 'ar' : outputLanguage,
        },
      });

      if (response.error) throw response.error;

      setResult(response.data?.output || response.data?.generatedPrompt || '');
      toast.success(isRTL ? 'تم توليد الأمر بنجاح!' : 'Prompt generated successfully!');
    } catch (error) {
      console.error('Error:', error);
      toast.error(isRTL ? 'حدث خطأ أثناء التوليد' : 'An error occurred during generation');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (result) {
      await navigator.clipboard.writeText(result);
      setCopied(true);
      toast.success(isRTL ? 'تم النسخ!' : 'Copied!');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleUsePrompt = () => {
    // Navigate to the appropriate tool page based on tool type
    const routes: Record<string, string> = {
      text: '/text-tools',
      image: '/image-tools',
      video: '/video-tools',
      product: '/product-tools',
    };
    window.location.href = routes[toolType] || '/prompt-services';
  };

  return (
    <div className="min-h-screen" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Hero Section */}
      <section className="relative py-16 md:py-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-purple-500/10 to-pink-500/20" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-primary/10 backdrop-blur-sm border border-primary/20 text-primary px-6 py-2 rounded-full mb-6 animate-pulse">
              <Brain className="h-5 w-5" />
              <span className="font-medium">
                {isRTL ? 'مولّد الأوامر الذكي' : 'Smart Prompt Generator'}
              </span>
            </div>
            
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
              <span className="gradient-text">
                {isRTL ? '🧠 Prompt Maker' : '🧠 Prompt Maker'}
              </span>
            </h1>
            
            <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto mb-4">
              {isRTL 
                ? 'حوّل أفكارك إلى أوامر احترافية خلال ثوانٍ'
                : 'Transform your ideas into professional prompts in seconds'}
            </p>
            
            <p className="text-muted-foreground max-w-xl mx-auto">
              {isRTL 
                ? 'أدخل أفكارك الأولية وكافة تفاصيل طلبك، ودع مولّد الأوامر الذكي يحوّلها إلى Prompt احترافي جاهز للاستخدام'
                : 'Enter your initial ideas and request details, and let the smart generator transform them into a professional, ready-to-use prompt'}
            </p>
          </div>
        </div>
      </section>

      {/* Tool Type Selection */}
      <section className="py-8 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            {toolTypes.map((tool) => {
              const Icon = tool.icon;
              const isActive = toolType === tool.id;
              return (
                <Card
                  key={tool.id}
                  className={`cursor-pointer transition-all duration-300 hover:scale-105 ${
                    isActive ? 'ring-2 ring-primary shadow-lg shadow-primary/20' : 'hover:shadow-md'
                  }`}
                  onClick={() => {
                    setToolType(tool.id);
                    setPlatform(tool.platforms[0]);
                  }}
                >
                  <CardContent className="p-6 text-center">
                    <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${tool.color} flex items-center justify-center mx-auto mb-3 ${isActive ? 'animate-pulse' : ''}`}>
                      <Icon className="h-7 w-7 text-white" />
                    </div>
                    <h3 className="font-bold text-lg">{tool.label}</h3>
                    {isActive && (
                      <Badge variant="secondary" className="mt-2">
                        {isRTL ? 'محدد' : 'Selected'}
                      </Badge>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Form */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <Card className="border-2 border-primary/20 shadow-xl">
              <CardHeader className="text-center border-b border-border/50 pb-6">
                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${currentToolType?.color} flex items-center justify-center mx-auto mb-4`}>
                  {currentToolType && <currentToolType.icon className="h-8 w-8 text-white" />}
                </div>
                <CardTitle className="text-2xl">
                  {isRTL ? `مولّد أوامر ${currentToolType?.label}` : `${currentToolType?.label} Prompt Generator`}
                </CardTitle>
                <CardDescription>
                  {isRTL 
                    ? 'أدخل فكرتك وسنحولها إلى أمر احترافي جاهز'
                    : 'Enter your idea and we\'ll transform it into a professional prompt'}
                </CardDescription>
              </CardHeader>
              
              <CardContent className="p-6 space-y-6">
                {/* Main Idea Input */}
                <div className="space-y-2">
                  <Label className="text-lg font-semibold flex items-center gap-2">
                    <Lightbulb className="h-5 w-5 text-yellow-500" />
                    {isRTL ? 'فكرة الطلب / الهدف الأساسي *' : 'Request Idea / Main Goal *'}
                  </Label>
                  <Textarea
                    placeholder={isRTL 
                      ? 'مثال: أريد صورة لمنظر طبيعي خلاب مع جبال وبحيرة عند الغروب...'
                      : 'Example: I want an image of a stunning landscape with mountains and a lake at sunset...'}
                    value={idea}
                    onChange={(e) => setIdea(e.target.value)}
                    rows={4}
                    className="text-lg resize-none"
                  />
                </div>

                {/* Options Grid */}
                <div className="grid md:grid-cols-3 gap-4">
                  {/* Platform */}
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                      <Target className="h-4 w-4 text-primary" />
                      {isRTL ? 'المنصة المستهدفة' : 'Target Platform'}
                    </Label>
                    <Select value={platform} onValueChange={setPlatform}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {currentToolType?.platforms.map((p) => (
                          <SelectItem key={p} value={p}>{p}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Output Style */}
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-purple-500" />
                      {isRTL ? 'أسلوب الإخراج' : 'Output Style'}
                    </Label>
                    <Select value={outputStyle} onValueChange={setOutputStyle}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {outputStyles.map((style) => (
                          <SelectItem key={style.id} value={style.id}>{style.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Language */}
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                      <Settings className="h-4 w-4 text-emerald-500" />
                      {isRTL ? 'اللغة' : 'Language'}
                    </Label>
                    <Select value={outputLanguage} onValueChange={setOutputLanguage}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {languages.map((lang) => (
                          <SelectItem key={lang.id} value={lang.id}>{lang.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Additional Details */}
                <div className="space-y-2">
                  <Label className="text-sm text-muted-foreground">
                    {isRTL ? 'تفاصيل إضافية (اختياري)' : 'Additional Details (Optional)'}
                  </Label>
                  <Textarea
                    placeholder={isRTL 
                      ? 'أضف أي تفاصيل إضافية تريد تضمينها في الأمر...'
                      : 'Add any additional details you want to include in the prompt...'}
                    value={additionalDetails}
                    onChange={(e) => setAdditionalDetails(e.target.value)}
                    rows={2}
                    className="resize-none"
                  />
                </div>

                {/* Generate Button */}
                <Button
                  onClick={handleGenerate}
                  disabled={loading || !idea.trim()}
                  size="lg"
                  className="w-full h-14 text-lg font-bold bg-gradient-to-r from-primary via-purple-500 to-pink-500 hover:opacity-90 transition-all"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-6 w-6 animate-spin mr-2" />
                      {isRTL ? 'جاري التوليد...' : 'Generating...'}
                    </>
                  ) : (
                    <>
                      <Wand2 className="h-6 w-6 mr-2" />
                      {isRTL ? '👉 توليد الأمر الذكي' : '👉 Generate Smart Prompt'}
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* Result Section */}
            {result && (
              <Card className="mt-8 border-2 border-emerald-500/30 shadow-xl animate-in fade-in-50 slide-in-from-bottom-4">
                <CardHeader className="border-b border-border/50">
                  <div className="flex items-center justify-between flex-wrap gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center">
                        <Zap className="h-5 w-5 text-white" />
                      </div>
                      <div>
                        <CardTitle className="text-xl">
                          {isRTL ? 'الأمر الجاهز' : 'Ready Prompt'}
                        </CardTitle>
                        <CardDescription>
                          {isRTL ? 'جاهز للنسخ والاستخدام' : 'Ready to copy and use'}
                        </CardDescription>
                      </div>
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      <Button variant="outline" size="sm" onClick={handleCopy}>
                        {copied ? <Check className="h-4 w-4 mr-2" /> : <Copy className="h-4 w-4 mr-2" />}
                        {copied ? (isRTL ? 'تم!' : 'Copied!') : (isRTL ? 'نسخ' : 'Copy')}
                      </Button>
                      
                      {/* Save Button */}
                      {user ? (
                        <Dialog open={saveDialogOpen} onOpenChange={setSaveDialogOpen}>
                          <DialogTrigger asChild>
                            <Button variant="outline" size="sm" className="bg-primary/10 hover:bg-primary/20">
                              <Save className="h-4 w-4 mr-2" />
                              {isRTL ? 'حفظ' : 'Save'}
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>{isRTL ? 'حفظ الأمر' : 'Save Prompt'}</DialogTitle>
                              <DialogDescription>
                                {isRTL ? 'أدخل عنواناً لحفظ هذا الأمر' : 'Enter a title to save this prompt'}
                              </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4 py-4">
                              <div className="space-y-2">
                                <Label>{isRTL ? 'عنوان الأمر' : 'Prompt Title'}</Label>
                                <Input
                                  placeholder={isRTL ? 'مثال: أمر توليد صورة منظر طبيعي' : 'e.g., Landscape image prompt'}
                                  value={promptTitle}
                                  onChange={(e) => setPromptTitle(e.target.value)}
                                />
                              </div>
                              <div className="flex gap-2 flex-wrap">
                                <Badge variant="secondary">{currentToolType?.label}</Badge>
                                <Badge variant="outline">{platform}</Badge>
                                <Badge variant="outline">{outputStyle}</Badge>
                              </div>
                            </div>
                            <DialogFooter>
                              <Button variant="ghost" onClick={() => setSaveDialogOpen(false)}>
                                {isRTL ? 'إلغاء' : 'Cancel'}
                              </Button>
                              <Button onClick={handleSavePrompt} disabled={saving}>
                                {saving ? (
                                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                ) : (
                                  <Save className="h-4 w-4 mr-2" />
                                )}
                                {isRTL ? 'حفظ' : 'Save'}
                              </Button>
                            </DialogFooter>
                          </DialogContent>
                        </Dialog>
                      ) : (
                        <Link to="/auth">
                          <Button variant="outline" size="sm">
                            <Save className="h-4 w-4 mr-2" />
                            {isRTL ? 'سجّل لتحفظ' : 'Login to Save'}
                          </Button>
                        </Link>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="bg-muted/50 rounded-xl p-6 border border-border/50">
                    <pre className="whitespace-pre-wrap text-sm md:text-base font-mono leading-relaxed">
                      {result}
                    </pre>
                  </div>
                  
                  {/* Quick Actions */}
                  <div className="flex flex-wrap gap-3 mt-6">
                    <Button variant="outline" onClick={handleUsePrompt} className="flex-1 min-w-[200px]">
                      <ChevronRight className="h-4 w-4 mr-2" />
                      {isRTL ? 'استخدم في أدوات ' + currentToolType?.label : 'Use in ' + currentToolType?.label + ' Tools'}
                    </Button>
                    <Button variant="ghost" onClick={() => setResult('')} className="flex-1 min-w-[200px]">
                      {isRTL ? 'توليد أمر جديد' : 'Generate New Prompt'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Saved Prompts Section */}
            {user && (
              <Card className="mt-8 border border-border/50">
                <CardHeader 
                  className="cursor-pointer hover:bg-muted/30 transition-colors"
                  onClick={() => setShowSavedPrompts(!showSavedPrompts)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Bookmark className="h-5 w-5 text-primary" />
                      <CardTitle className="text-lg">
                        {isRTL ? 'الأوامر المحفوظة' : 'Saved Prompts'}
                      </CardTitle>
                      <Badge variant="secondary">{savedPrompts.length}</Badge>
                    </div>
                    <ChevronRight className={`h-5 w-5 transition-transform ${showSavedPrompts ? 'rotate-90' : ''}`} />
                  </div>
                </CardHeader>
                
                {showSavedPrompts && (
                  <CardContent className="border-t border-border/50">
                    {loadingPrompts ? (
                      <div className="flex justify-center py-8">
                        <Loader2 className="h-6 w-6 animate-spin text-primary" />
                      </div>
                    ) : savedPrompts.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">
                        <Bookmark className="h-12 w-12 mx-auto mb-3 opacity-30" />
                        <p>{isRTL ? 'لا توجد أوامر محفوظة بعد' : 'No saved prompts yet'}</p>
                      </div>
                    ) : (
                      <div className="space-y-3 max-h-96 overflow-y-auto">
                        {savedPrompts.map((prompt) => (
                          <div
                            key={prompt.id}
                            className="p-4 rounded-lg border border-border/50 hover:border-primary/30 transition-colors"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-2">
                                  <h4 className="font-semibold truncate">{prompt.title}</h4>
                                  {prompt.is_favorite && (
                                    <Heart className="h-4 w-4 text-red-500 fill-red-500" />
                                  )}
                                  {prompt.is_public && (
                                    <Badge variant="outline" className="text-xs text-emerald-500 border-emerald-500/50">
                                      <Share2 className="h-3 w-3 mr-1" />
                                      {isRTL ? 'مشارك' : 'Shared'}
                                    </Badge>
                                  )}
                                </div>
                                <div className="flex gap-2 flex-wrap mb-2">
                                  <Badge variant="secondary" className="text-xs">{prompt.tool_type}</Badge>
                                  {prompt.platform && <Badge variant="outline" className="text-xs">{prompt.platform}</Badge>}
                                </div>
                                <p className="text-sm text-muted-foreground line-clamp-2">
                                  {prompt.prompt_content.substring(0, 150)}...
                                </p>
                                <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                                  <Clock className="h-3 w-3" />
                                  {new Date(prompt.created_at).toLocaleDateString(isRTL ? 'ar' : 'en')}
                                </div>
                              </div>
                              <div className="flex flex-col gap-1">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8"
                                  onClick={() => handleToggleFavorite(prompt.id, prompt.is_favorite)}
                                  title={isRTL ? 'المفضلة' : 'Favorite'}
                                >
                                  <Heart className={`h-4 w-4 ${prompt.is_favorite ? 'text-red-500 fill-red-500' : ''}`} />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className={`h-8 w-8 ${prompt.is_public ? 'text-emerald-500' : ''}`}
                                  onClick={() => handleSharePrompt(prompt)}
                                  title={isRTL ? 'مشاركة' : 'Share'}
                                >
                                  <Share2 className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8"
                                  onClick={() => handleLoadPrompt(prompt)}
                                  title={isRTL ? 'تحميل' : 'Load'}
                                >
                                  <ArrowRight className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8 text-destructive hover:text-destructive"
                                  onClick={() => handleDeletePrompt(prompt.id)}
                                  title={isRTL ? 'حذف' : 'Delete'}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                )}
              </Card>
            )}
          </div>
        </div>
      </section>

      {/* Quick Links */}
      <section className="py-12 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold mb-2">
              {isRTL ? 'أدوات متخصصة' : 'Specialized Tools'}
            </h2>
            <p className="text-muted-foreground">
              {isRTL ? 'استخدم الأدوات المتخصصة لكل نوع من المحتوى' : 'Use specialized tools for each content type'}
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            <Link to="/text-tools">
              <Card className="hover:shadow-lg transition-all hover:scale-105 cursor-pointer h-full">
                <CardContent className="p-6 text-center">
                  <FileText className="h-8 w-8 mx-auto mb-3 text-blue-500" />
                  <h3 className="font-semibold">{isRTL ? 'أدوات النصوص' : 'Text Tools'}</h3>
                </CardContent>
              </Card>
            </Link>
            <Link to="/image-tools">
              <Card className="hover:shadow-lg transition-all hover:scale-105 cursor-pointer h-full">
                <CardContent className="p-6 text-center">
                  <Image className="h-8 w-8 mx-auto mb-3 text-purple-500" />
                  <h3 className="font-semibold">{isRTL ? 'أدوات الصور' : 'Image Tools'}</h3>
                </CardContent>
              </Card>
            </Link>
            <Link to="/video-tools">
              <Card className="hover:shadow-lg transition-all hover:scale-105 cursor-pointer h-full">
                <CardContent className="p-6 text-center">
                  <Video className="h-8 w-8 mx-auto mb-3 text-red-500" />
                  <h3 className="font-semibold">{isRTL ? 'أدوات الفيديو' : 'Video Tools'}</h3>
                </CardContent>
              </Card>
            </Link>
            <Link to="/product-tools">
              <Card className="hover:shadow-lg transition-all hover:scale-105 cursor-pointer h-full">
                <CardContent className="p-6 text-center">
                  <Package className="h-8 w-8 mx-auto mb-3 text-emerald-500" />
                  <h3 className="font-semibold">{isRTL ? 'أدوات المنتجات' : 'Product Tools'}</h3>
                </CardContent>
              </Card>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default PromptMaker;
