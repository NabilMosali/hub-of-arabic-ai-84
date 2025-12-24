import React, { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Image as ImageIcon, Wand2, Sparkles, Download, RefreshCw, 
  Loader2, Zap, Palette, Camera, Box, User, Film,
  Settings2, ArrowRight, Trophy, Star, Lightbulb, Upload, Copy, Check, FileImage
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';

const AIImageStudio = () => {
  const { language, isRTL } = useLanguage();
  const [prompt, setPrompt] = useState('');
  const [imageType, setImageType] = useState('realistic');
  const [style, setStyle] = useState('cinematic');
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [detailLevel, setDetailLevel] = useState('high');
  const [improvePrompt, setImprovePrompt] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [enhancedPrompt, setEnhancedPrompt] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('generate');
  
  // Arena mode state
  const [isArenaGenerating, setIsArenaGenerating] = useState(false);
  const [arenaImages, setArenaImages] = useState<Array<{imageUrl: string; prompt: string; variation: number}>>([]);
  const [selectedWinner, setSelectedWinner] = useState<number | null>(null);
  
  // Image to Prompt state
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [extractedPrompt, setExtractedPrompt] = useState<string | null>(null);
  const [isExtracting, setIsExtracting] = useState(false);
  const [promptDetailLevel, setPromptDetailLevel] = useState<'simple' | 'detailed'>('detailed');
  const [promptCopied, setPromptCopied] = useState(false);

  const imageTypes = [
    { id: 'realistic', name: 'واقعية', nameEn: 'Realistic', icon: Camera },
    { id: 'artistic', name: 'فنية', nameEn: 'Artistic', icon: Palette },
    { id: 'advertising', name: 'إعلانية', nameEn: 'Advertising', icon: Zap },
    { id: 'product', name: 'منتجات', nameEn: 'Products', icon: Box },
    { id: 'character', name: 'شخصيات', nameEn: 'Characters', icon: User },
    { id: 'cinematic', name: 'سينمائية', nameEn: 'Cinematic', icon: Film },
  ];

  const styles = [
    { id: 'cinematic', name: 'سينمائي', nameEn: 'Cinematic' },
    { id: '3d', name: 'ثلاثي الأبعاد', nameEn: '3D Rendered' },
    { id: 'minimal', name: 'بسيط', nameEn: 'Minimal' },
    { id: 'ultra-realistic', name: 'واقعي جداً', nameEn: 'Ultra-Realistic' },
    { id: 'artistic', name: 'فني', nameEn: 'Artistic' },
    { id: 'anime', name: 'أنمي', nameEn: 'Anime' },
  ];

  const aspectRatios = [
    { id: '1:1', name: 'مربع', nameEn: 'Square' },
    { id: '16:9', name: 'أفقي عريض', nameEn: 'Landscape' },
    { id: '9:16', name: 'عمودي', nameEn: 'Portrait' },
    { id: '4:3', name: 'كلاسيكي', nameEn: 'Classic' },
    { id: '3:2', name: 'قياسي', nameEn: 'Standard' },
  ];

  const detailLevels = [
    { id: 'low', name: 'منخفض', nameEn: 'Low' },
    { id: 'medium', name: 'متوسط', nameEn: 'Medium' },
    { id: 'high', name: 'عالي', nameEn: 'High' },
    { id: 'ultra', name: 'فائق', nameEn: 'Ultra' },
  ];

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast.error(language === 'ar' ? 'الرجاء إدخال وصف للصورة' : 'Please enter an image description');
      return;
    }

    setIsGenerating(true);
    setGeneratedImage(null);
    setEnhancedPrompt(null);

    try {
      const { data, error } = await supabase.functions.invoke('generate-image', {
        body: { prompt, style, imageType, aspectRatio, detailLevel, improvePrompt }
      });

      if (error) throw error;

      if (data.error) {
        if (data.code === 'RATE_LIMIT') {
          toast.error(language === 'ar' ? 'تم تجاوز الحد المسموح. حاول لاحقاً.' : 'Rate limit exceeded. Try again later.');
        } else if (data.code === 'PAYMENT_REQUIRED') {
          toast.error(language === 'ar' ? 'الرصيد غير كافٍ. أضف رصيداً جديداً.' : 'Insufficient credits. Please add more credits.');
        } else {
          throw new Error(data.error);
        }
        return;
      }

      setGeneratedImage(data.imageUrl);
      setEnhancedPrompt(data.enhancedPrompt);
      toast.success(language === 'ar' ? 'تم إنشاء الصورة بنجاح!' : 'Image generated successfully!');
    } catch (error) {
      console.error('Error generating image:', error);
      toast.error(language === 'ar' ? 'حدث خطأ أثناء إنشاء الصورة' : 'Error generating image');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleArenaGenerate = async () => {
    if (!prompt.trim()) {
      toast.error(language === 'ar' ? 'الرجاء إدخال وصف للصورة' : 'Please enter an image description');
      return;
    }

    setIsArenaGenerating(true);
    setArenaImages([]);
    setSelectedWinner(null);

    try {
      const { data, error } = await supabase.functions.invoke('compare-images', {
        body: { prompt, style, imageType }
      });

      if (error) throw error;

      if (data.error) {
        throw new Error(data.error);
      }

      setArenaImages(data.images);
      toast.success(language === 'ar' ? 'تم إنشاء الصورتين للمقارنة!' : 'Both images generated for comparison!');
    } catch (error) {
      console.error('Error in arena mode:', error);
      toast.error(language === 'ar' ? 'حدث خطأ أثناء إنشاء الصور' : 'Error generating images');
    } finally {
      setIsArenaGenerating(false);
    }
  };

  const handleDownload = async () => {
    if (!generatedImage) return;
    
    try {
      const link = document.createElement('a');
      link.href = generatedImage;
      link.download = `ai-image-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success(language === 'ar' ? 'جاري تحميل الصورة...' : 'Downloading image...');
    } catch (error) {
      toast.error(language === 'ar' ? 'فشل تحميل الصورة' : 'Failed to download image');
    }
  };

  const selectWinner = (variation: number) => {
    setSelectedWinner(variation);
    toast.success(language === 'ar' ? `تم اختيار النسخة ${variation} كأفضل صورة!` : `Variation ${variation} selected as winner!`);
  };

  // Image to Prompt handlers
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error(language === 'ar' ? 'الرجاء اختيار ملف صورة' : 'Please select an image file');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      setUploadedImage(event.target?.result as string);
      setExtractedPrompt(null);
    };
    reader.readAsDataURL(file);
  };

  const handleExtractPrompt = async () => {
    if (!uploadedImage) {
      toast.error(language === 'ar' ? 'الرجاء رفع صورة أولاً' : 'Please upload an image first');
      return;
    }

    setIsExtracting(true);
    setExtractedPrompt(null);

    try {
      const { data, error } = await supabase.functions.invoke('image-to-prompt', {
        body: { imageUrl: uploadedImage, detailLevel: promptDetailLevel }
      });

      if (error) throw error;

      if (data.error) {
        if (data.code === 'RATE_LIMIT') {
          toast.error(language === 'ar' ? 'تم تجاوز الحد المسموح. حاول لاحقاً.' : 'Rate limit exceeded. Try again later.');
          return;
        }
        throw new Error(data.error);
      }

      setExtractedPrompt(data.prompt);
      toast.success(language === 'ar' ? 'تم استخراج الأمر بنجاح!' : 'Prompt extracted successfully!');
    } catch (error) {
      console.error('Error extracting prompt:', error);
      toast.error(language === 'ar' ? 'حدث خطأ أثناء تحليل الصورة' : 'Error analyzing image');
    } finally {
      setIsExtracting(false);
    }
  };

  const handleCopyPrompt = async () => {
    if (!extractedPrompt) return;
    await navigator.clipboard.writeText(extractedPrompt);
    setPromptCopied(true);
    toast.success(language === 'ar' ? 'تم نسخ الأمر!' : 'Prompt copied!');
    setTimeout(() => setPromptCopied(false), 2000);
  };

  const handleUsePromptForGeneration = () => {
    if (!extractedPrompt) return;
    setPrompt(extractedPrompt);
    setActiveTab('generate');
    toast.success(language === 'ar' ? 'تم نقل الأمر لتوليد صورة جديدة' : 'Prompt transferred for new image generation');
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-16 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-violet-600/20 via-purple-500/10 to-pink-500/20" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-violet-500/20 to-purple-500/20 backdrop-blur-sm border border-violet-500/30 text-violet-400 px-6 py-2 rounded-full mb-6 animate-fade-in">
              <Sparkles className="h-5 w-5" />
              <span className="font-medium">
                {language === 'ar' ? 'AI Image Studio' : 'AI Image Studio'}
              </span>
            </div>
            
            <h1 className="text-4xl md:text-6xl font-bold mb-6 animate-fade-in" style={{ animationDelay: '0.1s' }}>
              <span className="gradient-text">
                {language === 'ar' ? 'استوديو الصور بالذكاء الاصطناعي' : 'AI Image Studio'}
              </span>
            </h1>
            
            <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto mb-8 animate-fade-in" style={{ animationDelay: '0.2s' }}>
              {language === 'ar' 
                ? 'أنشئ صوراً احترافية بالذكاء الاصطناعي خلال ثوانٍ. تحسين تلقائي للأوامر، أنماط متعددة، ووضع المقارنة.'
                : 'Create professional AI images in seconds. Auto prompt enhancement, multiple styles, and comparison mode.'}
            </p>

            {/* Quick Links */}
            <div className="flex flex-wrap justify-center gap-3 mb-8 animate-fade-in" style={{ animationDelay: '0.3s' }}>
              <Link to="/prompts">
                <Button variant="outline" size="sm" className="rounded-full">
                  <Wand2 className="h-4 w-4 mr-2 rtl:ml-2 rtl:mr-0" />
                  {language === 'ar' ? 'هندسة الأوامر' : 'Prompt Engineering'}
                </Button>
              </Link>
              <Link to="/prompt-maker">
                <Button variant="outline" size="sm" className="rounded-full">
                  <Lightbulb className="h-4 w-4 mr-2 rtl:ml-2 rtl:mr-0" />
                  {language === 'ar' ? 'مولّد الأوامر' : 'Prompt Maker'}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-12 container mx-auto px-4">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full max-w-xl mx-auto grid-cols-3 mb-8">
            <TabsTrigger value="generate" className="flex items-center gap-2">
              <ImageIcon className="h-4 w-4" />
              {language === 'ar' ? 'توليد صورة' : 'Generate'}
            </TabsTrigger>
            <TabsTrigger value="image-to-prompt" className="flex items-center gap-2">
              <FileImage className="h-4 w-4" />
              {language === 'ar' ? 'صورة → أمر' : 'Image → Prompt'}
            </TabsTrigger>
            <TabsTrigger value="arena" className="flex items-center gap-2">
              <Trophy className="h-4 w-4" />
              {language === 'ar' ? 'مقارنة' : 'Arena'}
            </TabsTrigger>
          </TabsList>

          {/* Generate Tab */}
          <TabsContent value="generate">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Controls */}
              <Card className="border-2 border-primary/20">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Settings2 className="h-5 w-5 text-primary" />
                    {language === 'ar' ? 'إعدادات الصورة' : 'Image Settings'}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Prompt Input */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium">
                      {language === 'ar' ? 'وصف الصورة' : 'Image Description'}
                    </label>
                    <Textarea
                      placeholder={language === 'ar' 
                        ? 'صف الصورة التي تريد إنشاءها... مثال: منظر طبيعي لجبال مغطاة بالثلوج عند الغروب'
                        : 'Describe the image you want to create... Example: A snowy mountain landscape at sunset'}
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      className="min-h-[120px] resize-none"
                      dir={isRTL ? 'rtl' : 'ltr'}
                    />
                  </div>

                  {/* Image Type */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium">
                      {language === 'ar' ? 'نوع الصورة' : 'Image Type'}
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {imageTypes.map((type) => {
                        const Icon = type.icon;
                        return (
                          <Button
                            key={type.id}
                            variant={imageType === type.id ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setImageType(type.id)}
                            className="flex flex-col items-center gap-1 h-auto py-3"
                          >
                            <Icon className="h-4 w-4" />
                            <span className="text-xs">{language === 'ar' ? type.name : type.nameEn}</span>
                          </Button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Style */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium">
                      {language === 'ar' ? 'أسلوب الصورة' : 'Image Style'}
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {styles.map((s) => (
                        <Badge
                          key={s.id}
                          variant={style === s.id ? 'default' : 'outline'}
                          className="cursor-pointer hover:bg-primary/20 transition-colors"
                          onClick={() => setStyle(s.id)}
                        >
                          {language === 'ar' ? s.name : s.nameEn}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Aspect Ratio */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium">
                      {language === 'ar' ? 'النسبة / المقاس' : 'Aspect Ratio'}
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {aspectRatios.map((ar) => (
                        <Badge
                          key={ar.id}
                          variant={aspectRatio === ar.id ? 'default' : 'outline'}
                          className="cursor-pointer hover:bg-primary/20 transition-colors"
                          onClick={() => setAspectRatio(ar.id)}
                        >
                          {ar.id} - {language === 'ar' ? ar.name : ar.nameEn}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Detail Level */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium">
                      {language === 'ar' ? 'مستوى التفاصيل' : 'Detail Level'}
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {detailLevels.map((dl) => (
                        <Badge
                          key={dl.id}
                          variant={detailLevel === dl.id ? 'default' : 'outline'}
                          className="cursor-pointer hover:bg-primary/20 transition-colors"
                          onClick={() => setDetailLevel(dl.id)}
                        >
                          {language === 'ar' ? dl.name : dl.nameEn}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Improve Prompt Toggle */}
                  <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <div className="flex items-center gap-2">
                      <Wand2 className="h-4 w-4 text-primary" />
                      <span className="text-sm font-medium">
                        {language === 'ar' ? 'تحسين الأمر تلقائياً' : 'Auto-improve prompt'}
                      </span>
                    </div>
                    <Button
                      variant={improvePrompt ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setImprovePrompt(!improvePrompt)}
                    >
                      {improvePrompt 
                        ? (language === 'ar' ? 'مفعّل' : 'On')
                        : (language === 'ar' ? 'معطّل' : 'Off')}
                    </Button>
                  </div>

                  {/* Generate Button */}
                  <Button 
                    className="w-full h-12 text-lg bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700"
                    onClick={handleGenerate}
                    disabled={isGenerating || !prompt.trim()}
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 className="h-5 w-5 mr-2 rtl:ml-2 rtl:mr-0 animate-spin" />
                        {language === 'ar' ? 'جاري الإنشاء...' : 'Generating...'}
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-5 w-5 mr-2 rtl:ml-2 rtl:mr-0" />
                        {language === 'ar' ? 'إنشاء الصورة' : 'Generate Image'}
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>

              {/* Result */}
              <Card className="border-2 border-primary/20">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <ImageIcon className="h-5 w-5 text-primary" />
                    {language === 'ar' ? 'الصورة المُنشأة' : 'Generated Image'}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {isGenerating ? (
                    <div className="aspect-square bg-muted/50 rounded-lg flex items-center justify-center">
                      <div className="text-center">
                        <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
                        <p className="text-muted-foreground">
                          {language === 'ar' ? 'جاري إنشاء صورتك الفريدة...' : 'Creating your unique image...'}
                        </p>
                      </div>
                    </div>
                  ) : generatedImage ? (
                    <div className="space-y-4">
                      <div className="relative group">
                        <img 
                          src={generatedImage} 
                          alt="Generated" 
                          className="w-full rounded-lg shadow-xl"
                        />
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center gap-4">
                          <Button variant="secondary" size="sm" onClick={handleDownload}>
                            <Download className="h-4 w-4 mr-2" />
                            {language === 'ar' ? 'تحميل' : 'Download'}
                          </Button>
                          <Button variant="secondary" size="sm" onClick={handleGenerate}>
                            <RefreshCw className="h-4 w-4 mr-2" />
                            {language === 'ar' ? 'إعادة' : 'Regenerate'}
                          </Button>
                        </div>
                      </div>
                      
                      {enhancedPrompt && (
                        <div className="p-4 bg-muted/50 rounded-lg">
                          <p className="text-sm font-medium mb-2 flex items-center gap-2">
                            <Wand2 className="h-4 w-4 text-primary" />
                            {language === 'ar' ? 'الأمر المُحسّن:' : 'Enhanced Prompt:'}
                          </p>
                          <p className="text-sm text-muted-foreground" dir="ltr">
                            {enhancedPrompt}
                          </p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="aspect-square bg-gradient-to-br from-muted/50 to-muted/30 rounded-lg flex items-center justify-center border-2 border-dashed border-muted-foreground/30">
                      <div className="text-center p-8">
                        <ImageIcon className="h-16 w-16 text-muted-foreground/50 mx-auto mb-4" />
                        <p className="text-muted-foreground">
                          {language === 'ar' ? 'صورتك ستظهر هنا' : 'Your image will appear here'}
                        </p>
                        <p className="text-sm text-muted-foreground/70 mt-2">
                          {language === 'ar' ? 'أدخل وصفاً واضغط على "إنشاء الصورة"' : 'Enter a description and click "Generate Image"'}
                        </p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Image to Prompt Tab */}
          <TabsContent value="image-to-prompt">
            <div className="max-w-4xl mx-auto">
              <Card className="border-2 border-emerald-500/30 bg-gradient-to-br from-emerald-500/5 to-teal-500/5">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-emerald-500">
                    <FileImage className="h-5 w-5" />
                    {language === 'ar' ? 'تحويل الصورة إلى أمر (Image → Prompt)' : 'Image to Prompt'}
                  </CardTitle>
                  <p className="text-muted-foreground">
                    {language === 'ar' 
                      ? 'ارفع صورة واحصل على أمر نصي يمكنك استخدامه لإعادة إنشائها أو إنشاء صور مشابهة'
                      : 'Upload an image and get a text prompt you can use to recreate it or generate similar images'}
                  </p>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Upload Section */}
                    <div className="space-y-4">
                      <label className="text-sm font-medium">
                        {language === 'ar' ? 'رفع الصورة' : 'Upload Image'}
                      </label>
                      
                      <div className="relative">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          className="hidden"
                          id="image-upload"
                        />
                        <label
                          htmlFor="image-upload"
                          className={`flex flex-col items-center justify-center w-full aspect-square border-2 border-dashed rounded-xl cursor-pointer transition-all ${
                            uploadedImage 
                              ? 'border-emerald-500/50 bg-emerald-500/5' 
                              : 'border-muted-foreground/30 hover:border-emerald-500/50 hover:bg-emerald-500/5'
                          }`}
                        >
                          {uploadedImage ? (
                            <img 
                              src={uploadedImage} 
                              alt="Uploaded" 
                              className="w-full h-full object-cover rounded-xl"
                            />
                          ) : (
                            <div className="text-center p-8">
                              <Upload className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
                              <p className="text-muted-foreground font-medium">
                                {language === 'ar' ? 'اضغط لرفع صورة' : 'Click to upload image'}
                              </p>
                              <p className="text-sm text-muted-foreground/70 mt-2">
                                {language === 'ar' ? 'PNG, JPG, WEBP' : 'PNG, JPG, WEBP'}
                              </p>
                            </div>
                          )}
                        </label>
                      </div>

                      {/* Detail Level Selection */}
                      <div className="space-y-2">
                        <label className="text-sm font-medium">
                          {language === 'ar' ? 'مستوى التفاصيل' : 'Detail Level'}
                        </label>
                        <div className="flex gap-2">
                          <Button
                            variant={promptDetailLevel === 'simple' ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setPromptDetailLevel('simple')}
                            className="flex-1"
                          >
                            {language === 'ar' ? 'بسيط' : 'Simple'}
                          </Button>
                          <Button
                            variant={promptDetailLevel === 'detailed' ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setPromptDetailLevel('detailed')}
                            className="flex-1"
                          >
                            {language === 'ar' ? 'تفصيلي' : 'Detailed'}
                          </Button>
                        </div>
                      </div>

                      <Button 
                        className="w-full h-12 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white"
                        onClick={handleExtractPrompt}
                        disabled={isExtracting || !uploadedImage}
                      >
                        {isExtracting ? (
                          <>
                            <Loader2 className="h-5 w-5 mr-2 rtl:ml-2 rtl:mr-0 animate-spin" />
                            {language === 'ar' ? 'جاري التحليل...' : 'Analyzing...'}
                          </>
                        ) : (
                          <>
                            <Wand2 className="h-5 w-5 mr-2 rtl:ml-2 rtl:mr-0" />
                            {language === 'ar' ? 'استخراج الأمر' : 'Extract Prompt'}
                          </>
                        )}
                      </Button>
                    </div>

                    {/* Result Section */}
                    <div className="space-y-4">
                      <label className="text-sm font-medium">
                        {language === 'ar' ? 'الأمر المستخرج' : 'Extracted Prompt'}
                      </label>
                      
                      <div className={`min-h-[300px] p-4 rounded-xl border-2 ${
                        extractedPrompt 
                          ? 'border-emerald-500/30 bg-emerald-500/5' 
                          : 'border-muted-foreground/20 bg-muted/30'
                      }`}>
                        {isExtracting ? (
                          <div className="h-full flex items-center justify-center">
                            <div className="text-center">
                              <Loader2 className="h-10 w-10 animate-spin text-emerald-500 mx-auto mb-4" />
                              <p className="text-muted-foreground">
                                {language === 'ar' ? 'جاري تحليل الصورة...' : 'Analyzing image...'}
                              </p>
                            </div>
                          </div>
                        ) : extractedPrompt ? (
                          <div className="space-y-4">
                            <p className="text-foreground leading-relaxed" dir="ltr">
                              {extractedPrompt}
                            </p>
                            
                            <div className="flex flex-wrap gap-2 pt-4 border-t border-border/50">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={handleCopyPrompt}
                                className="flex-1"
                              >
                                {promptCopied ? (
                                  <>
                                    <Check className="h-4 w-4 mr-2" />
                                    {language === 'ar' ? 'تم النسخ!' : 'Copied!'}
                                  </>
                                ) : (
                                  <>
                                    <Copy className="h-4 w-4 mr-2" />
                                    {language === 'ar' ? 'نسخ' : 'Copy'}
                                  </>
                                )}
                              </Button>
                              <Button
                                size="sm"
                                onClick={handleUsePromptForGeneration}
                                className="flex-1 bg-gradient-to-r from-violet-600 to-purple-600"
                              >
                                <Sparkles className="h-4 w-4 mr-2" />
                                {language === 'ar' ? 'استخدم للتوليد' : 'Use for Generation'}
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <div className="h-full flex items-center justify-center">
                            <div className="text-center text-muted-foreground/70">
                              <FileImage className="h-12 w-12 mx-auto mb-4 opacity-50" />
                              <p>{language === 'ar' ? 'الأمر المستخرج سيظهر هنا' : 'Extracted prompt will appear here'}</p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Arena Tab */}
          <TabsContent value="arena">
            <div className="max-w-5xl mx-auto space-y-8">
              <Card className="border-2 border-amber-500/30 bg-gradient-to-br from-amber-500/5 to-orange-500/5">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-amber-500">
                    <Trophy className="h-5 w-5" />
                    {language === 'ar' ? 'وضع المقارنة (Arena Mode)' : 'Arena Mode'}
                  </CardTitle>
                  <p className="text-muted-foreground">
                    {language === 'ar' 
                      ? 'أنشئ صورتين بأساليب مختلفة من نفس الوصف واختر الأفضل!'
                      : 'Generate two images with different styles from the same prompt and pick the winner!'}
                  </p>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">
                      {language === 'ar' ? 'وصف الصورة' : 'Image Description'}
                    </label>
                    <Textarea
                      placeholder={language === 'ar' 
                        ? 'صف الصورة التي تريد مقارنتها...'
                        : 'Describe the image you want to compare...'}
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      className="min-h-[100px] resize-none"
                      dir={isRTL ? 'rtl' : 'ltr'}
                    />
                  </div>

                  <Button 
                    className="w-full h-12 text-lg bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white"
                    onClick={handleArenaGenerate}
                    disabled={isArenaGenerating || !prompt.trim()}
                  >
                    {isArenaGenerating ? (
                      <>
                        <Loader2 className="h-5 w-5 mr-2 rtl:ml-2 rtl:mr-0 animate-spin" />
                        {language === 'ar' ? 'جاري إنشاء الصورتين...' : 'Generating both images...'}
                      </>
                    ) : (
                      <>
                        <Trophy className="h-5 w-5 mr-2 rtl:ml-2 rtl:mr-0" />
                        {language === 'ar' ? 'بدء المقارنة' : 'Start Comparison'}
                      </>
                    )}
                  </Button>

                  {/* Arena Results */}
                  {arenaImages.length === 2 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
                      {arenaImages.map((image, index) => (
                        <div 
                          key={index}
                          className={`relative group rounded-xl overflow-hidden border-4 transition-all ${
                            selectedWinner === image.variation 
                              ? 'border-amber-500 ring-4 ring-amber-500/30' 
                              : 'border-border hover:border-primary/50'
                          }`}
                        >
                          <img 
                            src={image.imageUrl} 
                            alt={`Variation ${image.variation}`}
                            className="w-full aspect-square object-cover"
                          />
                          <div className="absolute top-3 left-3 rtl:right-3 rtl:left-auto">
                            <Badge className="bg-background/80 backdrop-blur-sm">
                              {language === 'ar' ? `نسخة ${image.variation}` : `Variation ${image.variation}`}
                            </Badge>
                          </div>
                          {selectedWinner === image.variation && (
                            <div className="absolute top-3 right-3 rtl:left-3 rtl:right-auto">
                              <Badge className="bg-amber-500 text-white">
                                <Star className="h-3 w-3 mr-1 fill-current" />
                                {language === 'ar' ? 'الفائز' : 'Winner'}
                              </Badge>
                            </div>
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center p-4">
                            <Button 
                              variant="secondary"
                              onClick={() => selectWinner(image.variation)}
                              className="w-full"
                            >
                              <Trophy className="h-4 w-4 mr-2" />
                              {language === 'ar' ? 'اختر هذه' : 'Select this one'}
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">
            {language === 'ar' ? 'مميزات الاستوديو' : 'Studio Features'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Wand2, title: language === 'ar' ? 'تحسين تلقائي' : 'Auto Enhancement', desc: language === 'ar' ? 'تحسين ذكي للأوامر' : 'Smart prompt improvement' },
              { icon: Palette, title: language === 'ar' ? 'أنماط متعددة' : 'Multiple Styles', desc: language === 'ar' ? '6 أنماط مختلفة' : '6 different styles' },
              { icon: Trophy, title: language === 'ar' ? 'وضع المقارنة' : 'Arena Mode', desc: language === 'ar' ? 'قارن بين نسختين' : 'Compare two versions' },
              { icon: Download, title: language === 'ar' ? 'تحميل مباشر' : 'Direct Download', desc: language === 'ar' ? 'احفظ صورك بسهولة' : 'Save your images easily' },
            ].map((feature, index) => (
              <Card key={index} className="text-center p-6 hover:shadow-lg transition-shadow">
                <feature.icon className="h-10 w-10 text-primary mx-auto mb-4" />
                <h3 className="font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-violet-600 to-purple-600 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            {language === 'ar' ? 'جاهز لإنشاء صور مذهلة؟' : 'Ready to create amazing images?'}
          </h2>
          <p className="text-lg opacity-90 mb-8 max-w-2xl mx-auto">
            {language === 'ar' 
              ? 'استكشف المزيد من أدوات الذكاء الاصطناعي لتحسين إنتاجيتك'
              : 'Explore more AI tools to boost your productivity'}
          </p>
          <Link to="/prompts">
            <Button size="lg" variant="secondary" className="rounded-full px-8">
              {language === 'ar' ? 'استكشف هندسة الأوامر' : 'Explore Prompt Engineering'}
              <ArrowRight className="h-5 w-5 ml-2 rtl:mr-2 rtl:ml-0" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
};

export default AIImageStudio;
