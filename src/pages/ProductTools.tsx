import React, { useState, useRef } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  ShoppingBag, Wand2, Copy, Check, Loader2, ArrowRight, 
  Sparkles, FileText, Tag, Search, Upload, Trash2, Image
} from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { Link } from 'react-router-dom';

interface ServiceResult {
  output: string;
}

const ProductTools = () => {
  const { language } = useLanguage();
  const isRTL = language === 'ar';
  
  const [activeService, setActiveService] = useState('product-title-generator');
  const [result, setResult] = useState<ServiceResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  
  // Form state
  const [productName, setProductName] = useState('');
  const [category, setCategory] = useState('');
  const [features, setFeatures] = useState('');
  const [platform, setPlatform] = useState('general');
  const [audience, setAudience] = useState('');
  const [tone, setTone] = useState('professional');
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const services = [
    {
      id: 'product-title-generator',
      icon: Tag,
      title: isRTL ? 'مولّد عناوين المنتجات' : 'Product Title Generator',
      description: isRTL 
        ? 'عناوين SEO محسّنة للمنتجات'
        : 'SEO-optimized product titles',
      color: 'from-blue-500 to-cyan-600',
    },
    {
      id: 'product-description-generator',
      icon: FileText,
      title: isRTL ? 'مولّد وصف المنتجات' : 'Product Description',
      description: isRTL 
        ? 'أوصاف تسويقية جذابة'
        : 'Engaging marketing descriptions',
      color: 'from-green-500 to-emerald-600',
    },
    {
      id: 'product-features-generator',
      icon: Sparkles,
      title: isRTL ? 'مولّد مميزات المنتجات' : 'Product Features',
      description: isRTL 
        ? '10 مميزات وفوائد رئيسية'
        : '10 key features and benefits',
      color: 'from-purple-500 to-pink-600',
    },
    {
      id: 'product-seo-optimizer',
      icon: Search,
      title: isRTL ? 'محسّن SEO للمنتجات' : 'Product SEO Optimizer',
      description: isRTL 
        ? 'تحسين المحتوى لمحركات البحث'
        : 'Optimize content for search engines',
      color: 'from-orange-500 to-red-600',
    },
    {
      id: 'product-from-image',
      icon: Image,
      title: isRTL ? 'تحليل المنتج من الصورة' : 'Product from Image',
      description: isRTL 
        ? 'توليد محتوى من صورة المنتج'
        : 'Generate content from product image',
      color: 'from-indigo-500 to-violet-600',
    },
  ];

  const platforms = [
    { id: 'general', label: isRTL ? 'عام' : 'General' },
    { id: 'amazon', label: 'Amazon' },
    { id: 'shopify', label: 'Shopify' },
    { id: 'ebay', label: 'eBay' },
    { id: 'etsy', label: 'Etsy' },
    { id: 'woocommerce', label: 'WooCommerce' },
  ];

  const tones = [
    { id: 'professional', label: isRTL ? 'احترافي' : 'Professional' },
    { id: 'casual', label: isRTL ? 'غير رسمي' : 'Casual' },
    { id: 'luxury', label: isRTL ? 'فاخر' : 'Luxury' },
    { id: 'friendly', label: isRTL ? 'ودي' : 'Friendly' },
    { id: 'urgent', label: isRTL ? 'عاجل' : 'Urgent/Sale' },
  ];

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error(isRTL ? 'حجم الصورة يجب أن يكون أقل من 5MB' : 'Image size must be less than 5MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => setUploadedImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleProcess = async () => {
    if (activeService === 'product-from-image' && !uploadedImage) {
      toast.error(isRTL ? 'يرجى رفع صورة المنتج' : 'Please upload a product image');
      return;
    }
    
    if (activeService !== 'product-from-image' && !productName.trim()) {
      toast.error(isRTL ? 'يرجى إدخال اسم المنتج' : 'Please enter product name');
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const response = await supabase.functions.invoke('prompt-engineer', {
        body: {
          service: activeService,
          options: {
            productName,
            category,
            features,
            platform,
            audience,
            tone,
            title: productName,
            description: features,
            info: features,
            image: uploadedImage,
          },
          language: language,
        },
      });

      if (response.error) throw response.error;

      setResult(response.data);
      toast.success(isRTL ? 'تم بنجاح!' : 'Success!');
    } catch (error) {
      console.error('Error:', error);
      toast.error(isRTL ? 'حدث خطأ أثناء المعالجة' : 'An error occurred');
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

  const renderForm = () => {
    if (activeService === 'product-from-image') {
      return (
        <div className="space-y-4">
          <Label>{isRTL ? 'صورة المنتج *' : 'Product Image *'}</Label>
          <div 
            className={`relative border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
              uploadedImage ? 'border-primary bg-primary/5' : 'border-muted-foreground/25 hover:border-primary/50'
            }`}
          >
            {uploadedImage ? (
              <div className="space-y-3">
                <img src={uploadedImage} alt="Product" className="max-h-48 mx-auto rounded-lg object-contain" />
                <Button variant="outline" size="sm" onClick={() => { setUploadedImage(null); if (fileInputRef.current) fileInputRef.current.value = ''; }}>
                  <Trash2 className="h-4 w-4 mr-2" />
                  {isRTL ? 'حذف' : 'Remove'}
                </Button>
              </div>
            ) : (
              <div className="cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                <Upload className="h-12 w-12 mx-auto mb-3 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">{isRTL ? 'اضغط لرفع صورة المنتج' : 'Click to upload product image'}</p>
              </div>
            )}
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
          </div>
        </div>
      );
    }

    return (
      <div className="grid gap-4">
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>{isRTL ? 'اسم المنتج *' : 'Product Name *'}</Label>
            <Input
              placeholder={isRTL ? 'مثال: سماعات بلوتوث لاسلكية' : 'e.g., Wireless Bluetooth Headphones'}
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>{isRTL ? 'الفئة' : 'Category'}</Label>
            <Input
              placeholder={isRTL ? 'مثال: إلكترونيات' : 'e.g., Electronics'}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label>{isRTL ? 'المميزات والخصائص' : 'Features & Specifications'}</Label>
          <Textarea
            placeholder={isRTL 
              ? 'اذكر مميزات المنتج الرئيسية، المواصفات، الألوان، الأحجام...'
              : 'List key features, specifications, colors, sizes...'}
            value={features}
            onChange={(e) => setFeatures(e.target.value)}
            rows={4}
          />
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label>{isRTL ? 'المنصة' : 'Platform'}</Label>
            <Select value={platform} onValueChange={setPlatform}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {platforms.map((p) => (
                  <SelectItem key={p.id} value={p.id}>{p.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>{isRTL ? 'النبرة' : 'Tone'}</Label>
            <Select value={tone} onValueChange={setTone}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {tones.map((t) => (
                  <SelectItem key={t.id} value={t.id}>{t.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>{isRTL ? 'الجمهور المستهدف' : 'Target Audience'}</Label>
            <Input
              placeholder={isRTL ? 'مثال: الشباب، الرياضيين' : 'e.g., Young adults, Athletes'}
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
            />
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-16 md:py-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-green-500/20 via-blue-500/10 to-purple-500/20" />
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-primary/10 backdrop-blur-sm border border-primary/20 text-primary px-6 py-2 rounded-full mb-6">
              <ShoppingBag className="h-5 w-5" />
              <span className="font-medium">
                {isRTL ? 'أدوات المنتجات الذكية' : 'Smart Product Tools'}
              </span>
            </div>
            
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
              <span className="gradient-text">
                {isRTL ? 'أدوات المنتجات' : 'Product Tools'}
              </span>
            </h1>
            
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
              {isRTL 
                ? 'توليد عناوين وأوصاف ومميزات منتجات محسّنة لـ SEO'
                : 'Generate SEO-optimized product titles, descriptions, and features'}
            </p>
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
                  onClick={() => { setActiveService(service.id); setResult(null); }}
                >
                  <CardContent className="p-4 text-center">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${service.color} flex items-center justify-center mx-auto mb-3`}>
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                    <h3 className="font-semibold text-xs md:text-sm">{service.title}</h3>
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
                    <CardDescription className="text-white/80">{currentService?.description}</CardDescription>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="p-6">
                {renderForm()}

                <Button onClick={handleProcess} disabled={loading} className="w-full mt-6" size="lg">
                  {loading ? (
                    <>
                      <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                      {isRTL ? 'جاري التوليد...' : 'Generating...'}
                    </>
                  ) : (
                    <>
                      <Wand2 className="h-5 w-5 mr-2" />
                      {isRTL ? 'توليد المحتوى' : 'Generate Content'}
                    </>
                  )}
                </Button>

                {result && (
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
                        <pre className="whitespace-pre-wrap text-sm font-mono leading-relaxed">{result.output}</pre>
                      </CardContent>
                    </Card>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-green-600 to-blue-600 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            {isRTL ? 'اكتشف المزيد من الأدوات' : 'Discover More Tools'}
          </h2>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/image-tools">
              <Button size="lg" variant="secondary" className="rounded-full px-8">
                {isRTL ? 'أدوات الصور' : 'Image Tools'}
              </Button>
            </Link>
            <Link to="/text-tools">
              <Button size="lg" variant="secondary" className="rounded-full px-8">
                {isRTL ? 'أدوات النصوص' : 'Text Tools'}
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ProductTools;
