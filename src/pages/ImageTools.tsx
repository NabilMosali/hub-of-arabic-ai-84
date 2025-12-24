import React, { useState, useRef } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Image, Wand2, Copy, Check, Loader2, ArrowRight, 
  Upload, ImagePlus, Sparkles, FileText, Combine, 
  Camera, Download, RefreshCw, Trash2
} from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { Link } from 'react-router-dom';

interface ServiceResult {
  output: string;
  imageUrl?: string;
}

const ImageTools = () => {
  const { language } = useLanguage();
  const isRTL = language === 'ar';
  
  const [activeService, setActiveService] = useState('image-prompt-generator');
  const [result, setResult] = useState<ServiceResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  
  // Image prompt generator state
  const [imageDescription, setImageDescription] = useState('');
  const [imageStyle, setImageStyle] = useState('realistic');
  const [imageModel, setImageModel] = useState('midjourney');
  const [aspectRatio, setAspectRatio] = useState('1:1');
  
  // Image to prompt state
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [uploadedImage2, setUploadedImage2] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef2 = useRef<HTMLInputElement>(null);

  const services = [
    {
      id: 'image-prompt-generator',
      icon: Wand2,
      title: isRTL ? 'توليد أوامر الصور' : 'Image Prompt Generator',
      description: isRTL 
        ? 'أنشئ أوامر صور احترافية لـ Midjourney و DALL-E و Stable Diffusion'
        : 'Generate professional image prompts for Midjourney, DALL-E & Stable Diffusion',
      color: 'from-purple-500 to-pink-600',
      bgColor: 'bg-purple-500/10',
    },
    {
      id: 'nano-banana',
      icon: Sparkles,
      title: isRTL ? 'توليد أوامر نانو بنانا' : 'Nano Banana Prompts',
      description: isRTL 
        ? 'أوامر محسّنة خصيصاً لنموذج Nano Banana من Google'
        : 'Optimized prompts specifically for Google Nano Banana model',
      color: 'from-yellow-500 to-orange-600',
      bgColor: 'bg-yellow-500/10',
    },
    {
      id: 'image-to-prompt',
      icon: Camera,
      title: isRTL ? 'محول الصور إلى أوامر' : 'Image to Prompt',
      description: isRTL 
        ? 'حوّل صورك إلى أوامر احترافية قابلة لإعادة الإنتاج'
        : 'Convert your images into professional reproducible prompts',
      color: 'from-blue-500 to-cyan-600',
      bgColor: 'bg-blue-500/10',
    },
    {
      id: 'merge-images',
      icon: Combine,
      title: isRTL ? 'دمج صورتين في أمر' : 'Merge Two Images',
      description: isRTL 
        ? 'ادمج صورتين للحصول على أمر يجمع خصائصهما'
        : 'Merge two images to get a prompt combining their features',
      color: 'from-green-500 to-emerald-600',
      bgColor: 'bg-green-500/10',
    },
    {
      id: 'image-to-text',
      icon: FileText,
      title: isRTL ? 'تحويل الصورة إلى نص' : 'Image to Text (OCR)',
      description: isRTL 
        ? 'استخراج النصوص من الصور بدقة عالية'
        : 'Extract text from images with high accuracy',
      color: 'from-indigo-500 to-violet-600',
      bgColor: 'bg-indigo-500/10',
    },
  ];

  const imageStyles = [
    { id: 'realistic', label: isRTL ? 'واقعي' : 'Realistic' },
    { id: 'artistic', label: isRTL ? 'فني' : 'Artistic' },
    { id: 'anime', label: isRTL ? 'أنمي' : 'Anime' },
    { id: 'cinematic', label: isRTL ? 'سينمائي' : 'Cinematic' },
    { id: 'fantasy', label: isRTL ? 'خيالي' : 'Fantasy' },
    { id: '3d', label: isRTL ? 'ثلاثي الأبعاد' : '3D Render' },
    { id: 'illustration', label: isRTL ? 'رسم توضيحي' : 'Illustration' },
    { id: 'photography', label: isRTL ? 'تصوير فوتوغرافي' : 'Photography' },
  ];

  const imageModels = [
    { id: 'midjourney', label: 'Midjourney' },
    { id: 'dalle3', label: 'DALL-E 3' },
    { id: 'stable-diffusion', label: 'Stable Diffusion' },
    { id: 'flux', label: 'Flux' },
    { id: 'ideogram', label: 'Ideogram' },
    { id: 'leonardo', label: 'Leonardo AI' },
  ];

  const aspectRatios = [
    { id: '1:1', label: '1:1 (Square)' },
    { id: '16:9', label: '16:9 (Landscape)' },
    { id: '9:16', label: '9:16 (Portrait)' },
    { id: '4:3', label: '4:3' },
    { id: '3:4', label: '3:4' },
    { id: '21:9', label: '21:9 (Ultra-wide)' },
  ];

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, isSecond = false) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error(isRTL ? 'حجم الصورة يجب أن يكون أقل من 5MB' : 'Image size must be less than 5MB');
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        if (isSecond) {
          setUploadedImage2(reader.result as string);
        } else {
          setUploadedImage(reader.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const clearImage = (isSecond = false) => {
    if (isSecond) {
      setUploadedImage2(null);
      if (fileInputRef2.current) fileInputRef2.current.value = '';
    } else {
      setUploadedImage(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleProcess = async () => {
    // Validation
    if (activeService === 'image-prompt-generator' || activeService === 'nano-banana') {
      if (!imageDescription.trim()) {
        toast.error(isRTL ? 'يرجى وصف الصورة المطلوبة' : 'Please describe the image you want');
        return;
      }
    } else if (activeService === 'merge-images') {
      if (!uploadedImage || !uploadedImage2) {
        toast.error(isRTL ? 'يرجى رفع صورتين' : 'Please upload two images');
        return;
      }
    } else if (!uploadedImage) {
      toast.error(isRTL ? 'يرجى رفع صورة' : 'Please upload an image');
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const response = await supabase.functions.invoke('prompt-engineer', {
        body: {
          service: activeService,
          options: {
            description: imageDescription,
            style: imageStyle,
            model: imageModel,
            aspectRatio: aspectRatio,
            image: uploadedImage,
            image2: uploadedImage2,
          },
          language: language,
        },
      });

      if (response.error) throw response.error;

      setResult(response.data);
      toast.success(isRTL ? 'تم بنجاح!' : 'Success!');
    } catch (error) {
      console.error('Error:', error);
      toast.error(isRTL ? 'حدث خطأ أثناء المعالجة' : 'An error occurred during processing');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (result?.output) {
      await navigator.clipboard.writeText(result.output);
      setCopied(true);
      toast.success(isRTL ? 'تم النسخ!' : 'Copied!');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const currentService = services.find(s => s.id === activeService);

  const renderImagePromptForm = () => (
    <div className="grid gap-4">
      <div className="space-y-2">
        <Label>{isRTL ? 'وصف الصورة المطلوبة *' : 'Describe the Image You Want *'}</Label>
        <Textarea
          placeholder={isRTL 
            ? 'مثال: صورة لقطة بيضاء تجلس على نافذة خشبية عند الغروب، ضوء دافئ ذهبي، خلفية ضبابية...'
            : 'Example: A white cat sitting on a wooden window at sunset, warm golden light, blurry background...'}
          value={imageDescription}
          onChange={(e) => setImageDescription(e.target.value)}
          rows={4}
        />
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label>{isRTL ? 'نمط الصورة' : 'Image Style'}</Label>
          <Select value={imageStyle} onValueChange={setImageStyle}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {imageStyles.map((style) => (
                <SelectItem key={style.id} value={style.id}>{style.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>{isRTL ? 'نموذج الصور' : 'Image Model'}</Label>
          <Select value={imageModel} onValueChange={setImageModel}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {imageModels.map((model) => (
                <SelectItem key={model.id} value={model.id}>{model.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>{isRTL ? 'نسبة الأبعاد' : 'Aspect Ratio'}</Label>
          <Select value={aspectRatio} onValueChange={setAspectRatio}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {aspectRatios.map((ratio) => (
                <SelectItem key={ratio.id} value={ratio.id}>{ratio.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );

  const renderNanoBananaForm = () => (
    <div className="grid gap-4">
      <div className="p-4 bg-gradient-to-r from-yellow-500/10 to-orange-500/10 rounded-lg border border-yellow-500/20">
        <p className="text-sm text-muted-foreground">
          {isRTL 
            ? '🍌 نموذج Nano Banana من Google مُحسّن لتوليد صور عالية الجودة بسرعة فائقة. أوامر هذا النموذج تتميز بالبساطة والفعالية.'
            : '🍌 Google Nano Banana model is optimized for high-quality image generation at lightning speed. Prompts for this model are simple and effective.'}
        </p>
      </div>
      
      <div className="space-y-2">
        <Label>{isRTL ? 'وصف الصورة المطلوبة *' : 'Describe the Image You Want *'}</Label>
        <Textarea
          placeholder={isRTL 
            ? 'مثال: منظر طبيعي جبلي مع بحيرة زرقاء صافية وسماء مشمسة'
            : 'Example: Mountain landscape with a clear blue lake and sunny sky'}
          value={imageDescription}
          onChange={(e) => setImageDescription(e.target.value)}
          rows={4}
        />
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>{isRTL ? 'نمط الصورة' : 'Image Style'}</Label>
          <Select value={imageStyle} onValueChange={setImageStyle}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {imageStyles.map((style) => (
                <SelectItem key={style.id} value={style.id}>{style.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>{isRTL ? 'نسبة الأبعاد' : 'Aspect Ratio'}</Label>
          <Select value={aspectRatio} onValueChange={setAspectRatio}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {aspectRatios.map((ratio) => (
                <SelectItem key={ratio.id} value={ratio.id}>{ratio.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );

  const renderImageUploadForm = (showSecondImage = false) => (
    <div className="grid gap-4">
      <div className={`grid ${showSecondImage ? 'md:grid-cols-2' : ''} gap-4`}>
        {/* First Image */}
        <div className="space-y-2">
          <Label>{isRTL ? (showSecondImage ? 'الصورة الأولى *' : 'ارفع الصورة *') : (showSecondImage ? 'First Image *' : 'Upload Image *')}</Label>
          <div 
            className={`relative border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
              uploadedImage ? 'border-primary bg-primary/5' : 'border-muted-foreground/25 hover:border-primary/50'
            }`}
          >
            {uploadedImage ? (
              <div className="space-y-3">
                <img 
                  src={uploadedImage} 
                  alt="Uploaded" 
                  className="max-h-48 mx-auto rounded-lg object-contain"
                />
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => clearImage(false)}
                  className="gap-2"
                >
                  <Trash2 className="h-4 w-4" />
                  {isRTL ? 'حذف' : 'Remove'}
                </Button>
              </div>
            ) : (
              <div 
                className="cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="h-12 w-12 mx-auto mb-3 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  {isRTL ? 'اضغط لرفع صورة أو اسحبها هنا' : 'Click to upload or drag and drop'}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  PNG, JPG, WEBP (max 5MB)
                </p>
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleImageUpload(e, false)}
            />
          </div>
        </div>

        {/* Second Image (for merge) */}
        {showSecondImage && (
          <div className="space-y-2">
            <Label>{isRTL ? 'الصورة الثانية *' : 'Second Image *'}</Label>
            <div 
              className={`relative border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
                uploadedImage2 ? 'border-primary bg-primary/5' : 'border-muted-foreground/25 hover:border-primary/50'
              }`}
            >
              {uploadedImage2 ? (
                <div className="space-y-3">
                  <img 
                    src={uploadedImage2} 
                    alt="Uploaded 2" 
                    className="max-h-48 mx-auto rounded-lg object-contain"
                  />
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => clearImage(true)}
                    className="gap-2"
                  >
                    <Trash2 className="h-4 w-4" />
                    {isRTL ? 'حذف' : 'Remove'}
                  </Button>
                </div>
              ) : (
                <div 
                  className="cursor-pointer"
                  onClick={() => fileInputRef2.current?.click()}
                >
                  <ImagePlus className="h-12 w-12 mx-auto mb-3 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    {isRTL ? 'اضغط لرفع الصورة الثانية' : 'Click to upload second image'}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    PNG, JPG, WEBP (max 5MB)
                  </p>
                </div>
              )}
              <input
                ref={fileInputRef2}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleImageUpload(e, true)}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const renderForm = () => {
    switch (activeService) {
      case 'image-prompt-generator':
        return renderImagePromptForm();
      case 'nano-banana':
        return renderNanoBananaForm();
      case 'image-to-prompt':
      case 'image-to-text':
        return renderImageUploadForm(false);
      case 'merge-images':
        return renderImageUploadForm(true);
      default:
        return renderImagePromptForm();
    }
  };

  const renderResult = () => {
    if (!result) return null;

    return (
      <div className="space-y-4 mt-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            {isRTL ? 'النتيجة' : 'Result'}
          </h3>
          <Button variant="outline" size="sm" onClick={handleCopy}>
            {copied ? <Check className="h-4 w-4 mr-2" /> : <Copy className="h-4 w-4 mr-2" />}
            {copied ? (isRTL ? 'تم!' : 'Copied!') : (isRTL ? 'نسخ' : 'Copy')}
          </Button>
        </div>

        <Card className="bg-muted/50">
          <CardContent className="p-4">
            <pre className="whitespace-pre-wrap text-sm font-mono leading-relaxed">
              {result.output}
            </pre>
          </CardContent>
        </Card>

        {activeService === 'image-prompt-generator' && (
          <div className="flex gap-2">
            <Badge variant="secondary">{imageModel}</Badge>
            <Badge variant="outline">{aspectRatio}</Badge>
            <Badge variant="outline">{imageStyles.find(s => s.id === imageStyle)?.label}</Badge>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-16 md:py-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-500/20 via-pink-500/10 to-orange-500/20" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-primary/10 backdrop-blur-sm border border-primary/20 text-primary px-6 py-2 rounded-full mb-6">
              <Image className="h-5 w-5" />
              <span className="font-medium">
                {isRTL ? 'أدوات الصور الذكية' : 'Smart Image Tools'}
              </span>
            </div>
            
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
              <span className="gradient-text">
                {isRTL ? 'أدوات الصور' : 'Image Tools'}
              </span>
            </h1>
            
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
              {isRTL 
                ? 'مجموعة أدوات متكاملة لتوليد أوامر الصور وتحويل الصور إلى نصوص وأوامر'
                : 'Complete toolkit for generating image prompts and converting images to text and prompts'}
            </p>

            <div className="flex flex-wrap justify-center gap-3">
              <Link to="/prompt-services">
                <Button variant="outline" size="lg" className="rounded-full">
                  <Wand2 className="h-5 w-5 mr-2" />
                  {isRTL ? 'هندسة الأوامر' : 'Prompt Engineering'}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="py-12 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {services.map((service) => {
              const Icon = service.icon;
              const isActive = activeService === service.id;
              return (
                <Card
                  key={service.id}
                  className={`cursor-pointer transition-all duration-300 hover:scale-105 ${
                    isActive ? 'ring-2 ring-primary shadow-lg' : 'hover:shadow-md'
                  }`}
                  onClick={() => {
                    setActiveService(service.id);
                    setResult(null);
                  }}
                >
                  <CardContent className="p-4 text-center">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${service.color} flex items-center justify-center mx-auto mb-3`}>
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                    <h3 className="font-semibold text-sm mb-1">{service.title}</h3>
                    <p className="text-xs text-muted-foreground line-clamp-2 hidden md:block">
                      {service.description}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Tool Section */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <Card className="shadow-xl border-2">
              <CardHeader className={`bg-gradient-to-r ${currentService?.color} text-white rounded-t-lg`}>
                <div className="flex items-center gap-3">
                  {currentService && <currentService.icon className="h-8 w-8" />}
                  <div>
                    <CardTitle className="text-xl">{currentService?.title}</CardTitle>
                    <CardDescription className="text-white/80">
                      {currentService?.description}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="p-6">
                {renderForm()}

                <Button 
                  onClick={handleProcess} 
                  disabled={loading}
                  className="w-full mt-6"
                  size="lg"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                      {isRTL ? 'جاري المعالجة...' : 'Processing...'}
                    </>
                  ) : (
                    <>
                      <Wand2 className="h-5 w-5 mr-2" />
                      {isRTL ? 'توليد الأمر' : 'Generate Prompt'}
                    </>
                  )}
                </Button>

                {renderResult()}
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Tips Section */}
      <section className="py-16 bg-gradient-to-r from-purple-500/5 via-pink-500/5 to-orange-500/5">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-12">
            {isRTL ? 'نصائح لأوامر صور أفضل' : 'Tips for Better Image Prompts'}
          </h2>
          
          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            <Card className="text-center p-6">
              <div className="w-12 h-12 rounded-full bg-purple-500/10 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🎨</span>
              </div>
              <h3 className="font-semibold mb-2">
                {isRTL ? 'كن محدداً' : 'Be Specific'}
              </h3>
              <p className="text-sm text-muted-foreground">
                {isRTL 
                  ? 'اذكر التفاصيل الدقيقة: الألوان، الإضاءة، الزاوية، الأسلوب'
                  : 'Mention specific details: colors, lighting, angle, style'}
              </p>
            </Card>
            
            <Card className="text-center p-6">
              <div className="w-12 h-12 rounded-full bg-pink-500/10 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">✨</span>
              </div>
              <h3 className="font-semibold mb-2">
                {isRTL ? 'استخدم الكلمات المفتاحية' : 'Use Keywords'}
              </h3>
              <p className="text-sm text-muted-foreground">
                {isRTL 
                  ? 'أضف كلمات مثل: 8K, cinematic, detailed, professional'
                  : 'Add words like: 8K, cinematic, detailed, professional'}
              </p>
            </Card>
            
            <Card className="text-center p-6">
              <div className="w-12 h-12 rounded-full bg-orange-500/10 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🖼️</span>
              </div>
              <h3 className="font-semibold mb-2">
                {isRTL ? 'حدد النمط' : 'Define Style'}
              </h3>
              <p className="text-sm text-muted-foreground">
                {isRTL 
                  ? 'اختر أسلوباً واضحاً: واقعي، أنمي، سينمائي، فني'
                  : 'Choose a clear style: realistic, anime, cinematic, artistic'}
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-purple-600 to-pink-600 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            {isRTL ? 'اكتشف المزيد من الأدوات' : 'Discover More Tools'}
          </h2>
          <p className="text-lg opacity-90 mb-8 max-w-2xl mx-auto">
            {isRTL 
              ? 'استكشف أدوات هندسة الأوامر المتقدمة لتحسين تجربتك مع الذكاء الاصطناعي'
              : 'Explore advanced prompt engineering tools to enhance your AI experience'}
          </p>
          <Link to="/prompt-services">
            <Button size="lg" variant="secondary" className="rounded-full px-8">
              {isRTL ? 'أدوات هندسة الأوامر' : 'Prompt Engineering Tools'}
              <ArrowRight className="h-5 w-5 ml-2 rtl:mr-2 rtl:ml-0" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
};

export default ImageTools;
