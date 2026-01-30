import React, { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Star, Zap, Brain, Code, MessageSquare, Image, Music, ExternalLink, Play, Video, Sparkles } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const Models = () => {
  const { t, isRTL } = useLanguage();
  const { toast } = useToast();
  const [selectedModel, setSelectedModel] = useState<any>(null);

  const handleTryModel = (model: any) => {
    // Open in new window to avoid iframe blocking
    const newWindow = window.open(model.demoUrl, '_blank', 'noopener,noreferrer');
    if (!newWindow) {
      toast({
        title: isRTL ? 'تم حظر النافذة المنبثقة' : 'Popup Blocked',
        description: isRTL 
          ? 'يرجى السماح بالنوافذ المنبثقة لفتح موقع النموذج، أو انسخ الرابط: ' + model.demoUrl
          : 'Please allow popups to open the model site, or copy this link: ' + model.demoUrl,
        variant: 'destructive'
      });
    }
  };

  const models = [
    {
      id: 1,
      name: 'GPT-5',
      company: 'OpenAI',
      description: {
        ar: 'أحدث وأقوى نموذج من OpenAI مع قدرات استدلال متقدمة وفهم عميق للسياق، يدعم المحادثات الطويلة والمهام المعقدة.',
        en: 'Latest and most powerful model from OpenAI with advanced reasoning capabilities and deep context understanding.'
      },
      capabilities: ['نص', 'كود', 'تحليل', 'ترجمة', 'رؤية'],
      rating: 4.9,
      speed: 92,
      accuracy: 99,
      cost: 'عالي',
      category: 'نماذج اللغة',
      status: 'متاح',
      featured: true,
      demoUrl: 'https://chat.openai.com',
      website: 'https://openai.com'
    },
    {
      id: 2,
      name: 'Claude 3.5 Sonnet',
      company: 'Anthropic',
      description: {
        ar: 'نموذج متقدم من Anthropic يتميز بالأمان والدقة العالية، مع قدرات فائقة في البرمجة والتحليل.',
        en: 'Advanced model from Anthropic featuring safety and high accuracy, with superior coding and analysis capabilities.'
      },
      capabilities: ['نص', 'تحليل', 'كود', 'كتابة', 'رؤية'],
      rating: 4.9,
      speed: 95,
      accuracy: 97,
      cost: 'متوسط',
      category: 'نماذج اللغة',
      status: 'متاح',
      featured: true,
      demoUrl: 'https://claude.ai',
      website: 'https://anthropic.com'
    },
    {
      id: 3,
      name: 'Gemini 2.5 Pro',
      company: 'Google',
      description: {
        ar: 'أحدث نموذج من Google مع نافذة سياق ضخمة تصل لمليون توكن، ودعم متقدم للوسائط المتعددة.',
        en: 'Latest model from Google with a massive context window of up to 1 million tokens and advanced multimodal support.'
      },
      capabilities: ['نص', 'صور', 'صوت', 'فيديو', 'كود'],
      rating: 4.8,
      speed: 90,
      accuracy: 96,
      cost: 'متوسط',
      category: 'متعدد الوسائط',
      status: 'متاح',
      featured: true,
      demoUrl: 'https://gemini.google.com',
      website: 'https://deepmind.google/technologies/gemini/'
    },
    {
      id: 4,
      name: 'Llama 3.3',
      company: 'Meta',
      description: {
        ar: 'نموذج مفتوح المصدر قوي من Meta، يمكن تشغيله محلياً مع أداء منافس للنماذج التجارية.',
        en: 'Powerful open-source model from Meta that can run locally with performance competitive with commercial models.'
      },
      capabilities: ['نص', 'كود', 'تحليل', 'ترجمة'],
      rating: 4.7,
      speed: 88,
      accuracy: 94,
      cost: 'مجاني',
      category: 'نماذج اللغة',
      status: 'متاح',
      featured: true,
      demoUrl: 'https://llama.meta.com',
      website: 'https://ai.meta.com/llama/'
    },
    {
      id: 5,
      name: 'Midjourney V7',
      company: 'Midjourney',
      description: {
        ar: 'أحدث إصدار من Midjourney لتوليد الصور الفنية والإبداعية، مع تحسينات كبيرة في الواقعية والتفاصيل.',
        en: 'Latest version of Midjourney for generating artistic and creative images, with significant improvements in realism and detail.'
      },
      capabilities: ['فن رقمي', 'إبداع', 'واقعية', 'تصميم'],
      rating: 4.9,
      speed: 85,
      accuracy: 96,
      cost: 'متوسط',
      category: 'توليد الصور',
      status: 'متاح',
      featured: false,
      demoUrl: 'https://midjourney.com',
      website: 'https://midjourney.com'
    },
    {
      id: 6,
      name: 'DALL-E 3',
      company: 'OpenAI',
      description: {
        ar: 'نموذج متقدم لتوليد الصور من النص، يتميز بفهم دقيق للأوصاف المعقدة وإنتاج صور عالية الجودة.',
        en: 'Advanced model for generating images from text, featuring precise understanding of complex descriptions.'
      },
      capabilities: ['توليد صور', 'فن رقمي', 'تصميم', 'إبداع'],
      rating: 4.7,
      speed: 88,
      accuracy: 93,
      cost: 'متوسط',
      category: 'توليد الصور',
      status: 'متاح',
      featured: false,
      demoUrl: 'https://openai.com/dall-e-3',
      website: 'https://openai.com/dall-e-3'
    },
    {
      id: 7,
      name: 'Sora',
      company: 'OpenAI',
      description: {
        ar: 'نموذج ثوري لتوليد الفيديوهات من النص، قادر على إنشاء مقاطع فيديو واقعية تصل لدقيقة كاملة.',
        en: 'Revolutionary model for generating videos from text, capable of creating realistic video clips up to one minute long.'
      },
      capabilities: ['توليد فيديو', 'حركة واقعية', 'مشاهد معقدة', 'سيناريوهات'],
      rating: 4.9,
      speed: 60,
      accuracy: 92,
      cost: 'عالي',
      category: 'توليد الفيديو',
      status: 'متاح',
      featured: true,
      demoUrl: 'https://openai.com/sora',
      website: 'https://openai.com/sora'
    },
    {
      id: 8,
      name: 'Runway Gen-3',
      company: 'Runway',
      description: {
        ar: 'نموذج متطور لتوليد وتحرير الفيديوهات بالذكاء الاصطناعي، مع أدوات احترافية للمبدعين.',
        en: 'Advanced model for AI video generation and editing, with professional tools for creators.'
      },
      capabilities: ['توليد فيديو', 'تحرير', 'تأثيرات', 'حركة'],
      rating: 4.6,
      speed: 75,
      accuracy: 89,
      cost: 'متوسط',
      category: 'توليد الفيديو',
      status: 'متاح',
      featured: false,
      demoUrl: 'https://runwayml.com',
      website: 'https://runwayml.com'
    },
    {
      id: 9,
      name: 'ElevenLabs',
      company: 'ElevenLabs',
      description: {
        ar: 'أفضل نموذج لتوليد الصوت والنطق الطبيعي، مع دعم للغة العربية واللهجات المختلفة.',
        en: 'Best model for voice and natural speech generation, with support for Arabic and various dialects.'
      },
      capabilities: ['توليد صوت', 'استنساخ صوت', 'لغات متعددة', 'عواطف'],
      rating: 4.8,
      speed: 95,
      accuracy: 95,
      cost: 'متوسط',
      category: 'توليد الصوت',
      status: 'متاح',
      featured: false,
      demoUrl: 'https://elevenlabs.io',
      website: 'https://elevenlabs.io'
    },
    {
      id: 10,
      name: 'Stable Diffusion 3.5',
      company: 'Stability AI',
      description: {
        ar: 'نموذج مفتوح المصدر لتوليد الصور، يمكن تشغيله محلياً مع إمكانيات تخصيص واسعة.',
        en: 'Open-source image generation model that can run locally with extensive customization capabilities.'
      },
      capabilities: ['توليد صور', 'مفتوح المصدر', 'تخصيص', 'تشغيل محلي'],
      rating: 4.5,
      speed: 90,
      accuracy: 88,
      cost: 'مجاني',
      category: 'توليد الصور',
      status: 'متاح',
      featured: false,
      demoUrl: 'https://stability.ai',
      website: 'https://stability.ai'
    },
    {
      id: 11,
      name: 'Grok-2',
      company: 'xAI',
      description: {
        ar: 'نموذج من xAI مع إمكانية الوصول للمعلومات في الوقت الفعلي من منصة X، ويتميز بأسلوب حواري فريد.',
        en: 'Model from xAI with real-time access to information from platform X, featuring a unique conversational style.'
      },
      capabilities: ['نص', 'بحث حي', 'تحليل', 'محادثة'],
      rating: 4.5,
      speed: 88,
      accuracy: 91,
      cost: 'متوسط',
      category: 'نماذج اللغة',
      status: 'متاح',
      featured: false,
      demoUrl: 'https://grok.x.ai',
      website: 'https://x.ai'
    },
    {
      id: 12,
      name: 'DeepSeek-V3',
      company: 'DeepSeek',
      description: {
        ar: 'نموذج صيني قوي مفتوح المصدر ينافس النماذج التجارية بتكلفة أقل بكثير.',
        en: 'Powerful Chinese open-source model competing with commercial models at much lower cost.'
      },
      capabilities: ['نص', 'كود', 'رياضيات', 'تحليل'],
      rating: 4.6,
      speed: 92,
      accuracy: 93,
      cost: 'منخفض',
      category: 'نماذج اللغة',
      status: 'متاح',
      featured: false,
      demoUrl: 'https://chat.deepseek.com',
      website: 'https://deepseek.com'
    }
  ];

  const categories = [
    { ar: 'جميع النماذج', en: 'All Models', value: 'all' },
    { ar: 'نماذج اللغة', en: 'Language Models', value: 'نماذج اللغة' },
    { ar: 'متعدد الوسائط', en: 'Multimodal', value: 'متعدد الوسائط' },
    { ar: 'توليد الصور', en: 'Image Generation', value: 'توليد الصور' },
    { ar: 'توليد الفيديو', en: 'Video Generation', value: 'توليد الفيديو' },
    { ar: 'توليد الصوت', en: 'Audio Generation', value: 'توليد الصوت' }
  ];

  const [activeCategory, setActiveCategory] = useState('all');

  const filteredModels = activeCategory === 'all' 
    ? models 
    : models.filter(m => m.category === activeCategory);

  const getIcon = (category: string) => {
    switch (category) {
      case 'نماذج اللغة':
        return <MessageSquare className="h-5 w-5" />;
      case 'متعدد الوسائط':
        return <Brain className="h-5 w-5" />;
      case 'توليد الصور':
        return <Image className="h-5 w-5" />;
      case 'توليد الفيديو':
        return <Video className="h-5 w-5" />;
      case 'توليد الصوت':
        return <Music className="h-5 w-5" />;
      default:
        return <Code className="h-5 w-5" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'متاح':
        return 'bg-green-500';
      case 'قريباً':
        return 'bg-yellow-500';
      case 'تطوير':
        return 'bg-blue-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getCostColor = (cost: string) => {
    switch (cost) {
      case 'مجاني':
        return 'text-green-600';
      case 'منخفض':
        return 'text-blue-600';
      case 'متوسط':
        return 'text-yellow-600';
      case 'عالي':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  const handleViewDetails = (model: any) => {
    setSelectedModel(model);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="py-24 bg-gradient-to-br from-purple-500/20 to-pink-500/20">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-4xl mx-auto">
            <Badge className="mb-4 text-sm px-4 py-2">
              <Sparkles className="w-4 h-4 ml-2" />
              {isRTL ? 'محدث 2025' : 'Updated 2025'}
            </Badge>
            <h1 className="text-4xl md:text-6xl font-bold gradient-text mb-6">
              {isRTL ? 'مركز نماذج الذكاء الاصطناعي' : 'AI Models Hub'}
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-8">
              {isRTL 
                ? 'اكتشف وقارن بين أحدث نماذج الذكاء الاصطناعي لعام 2025 مع تجارب تفاعلية ومراجعات شاملة'
                : 'Discover and compare the latest AI models of 2025 with interactive demos and comprehensive reviews'
              }
            </p>
          </div>
        </div>
      </section>

      {/* Categories Filter */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap gap-2 justify-center mb-12">
            {categories.map((category, index) => (
              <Button
                key={index}
                variant={activeCategory === category.value ? "default" : "outline"}
                onClick={() => setActiveCategory(category.value)}
                className={activeCategory === category.value ? "ai-button-primary" : ""}
              >
                {isRTL ? category.ar : category.en}
              </Button>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Models */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold mb-8 text-center">
            {isRTL ? 'النماذج المميزة' : 'Featured Models'}
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-16">
            {filteredModels.filter(model => model.featured).slice(0, 4).map((model) => (
              <Card key={model.id} className="ai-card group">
                <CardHeader>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-gradient-ai rounded-xl flex items-center justify-center">
                        {getIcon(model.category)}
                      </div>
                      <div>
                        <CardTitle className="group-hover:text-primary transition-colors">
                          {model.name}
                        </CardTitle>
                        <p className="text-sm text-muted-foreground">{model.company}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className="bg-yellow-500 text-white">{isRTL ? 'مميز' : 'Featured'}</Badge>
                      <Badge variant="secondary" className={getStatusColor(model.status)}>
                        {model.status}
                      </Badge>
                    </div>
                  </div>
                  <CardDescription className="text-base">
                    {isRTL ? model.description.ar : model.description.en}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {/* Capabilities */}
                    <div>
                      <p className="text-sm font-medium mb-2">{isRTL ? 'القدرات:' : 'Capabilities:'}</p>
                      <div className="flex flex-wrap gap-1">
                        {model.capabilities.map((capability, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {capability}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    {/* Performance Metrics */}
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm">{isRTL ? 'السرعة' : 'Speed'}</span>
                          <span className="text-sm font-medium">{model.speed}%</span>
                        </div>
                        <Progress value={model.speed} className="h-2" />
                      </div>
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm">{isRTL ? 'الدقة' : 'Accuracy'}</span>
                          <span className="text-sm font-medium">{model.accuracy}%</span>
                        </div>
                        <Progress value={model.accuracy} className="h-2" />
                      </div>
                    </div>

                    {/* Rating and Cost */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        <span className="font-medium">{model.rating}</span>
                      </div>
                      <div>
                        <span className="text-sm text-muted-foreground">{isRTL ? 'التكلفة:' : 'Cost:'} </span>
                        <span className={`font-medium ${getCostColor(model.cost)}`}>
                          {model.cost}
                        </span>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2 pt-2">
                      <Button 
                        className="flex-1 ai-button-primary"
                        onClick={() => handleTryModel(model)}
                      >
                        <Play className="h-4 w-4 ml-2" />
                        {isRTL ? 'جرب النموذج' : 'Try Model'}
                      </Button>
                      <Button 
                        variant="outline" 
                        onClick={() => handleViewDetails(model)}
                      >
                        {isRTL ? 'التفاصيل' : 'Details'}
                      </Button>
                      <Button 
                        variant="outline" 
                        size="icon"
                        onClick={() => window.open(model.website, '_blank')}
                      >
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* All Models */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold mb-8 text-center">
            {isRTL ? 'جميع النماذج' : 'All Models'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredModels.map((model) => (
              <Card key={model.id} className="ai-card group">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-10 h-10 bg-gradient-ai rounded-lg flex items-center justify-center">
                        {getIcon(model.category)}
                      </div>
                      <div>
                        <CardTitle className="text-lg group-hover:text-primary transition-colors">
                          {model.name}
                        </CardTitle>
                        <p className="text-xs text-muted-foreground">{model.company}</p>
                      </div>
                    </div>
                    <Badge variant="secondary" className={getStatusColor(model.status)}>
                      {model.status}
                    </Badge>
                  </div>
                  <CardDescription className="text-sm line-clamp-2">
                    {isRTL ? model.description.ar : model.description.en}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {/* Capabilities */}
                    <div className="flex flex-wrap gap-1">
                      {model.capabilities.slice(0, 3).map((capability, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {capability}
                        </Badge>
                      ))}
                      {model.capabilities.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{model.capabilities.length - 3}
                        </Badge>
                      )}
                    </div>

                    {/* Rating and Cost */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                        <span className="text-sm font-medium">{model.rating}</span>
                      </div>
                      <span className={`text-sm font-medium ${getCostColor(model.cost)}`}>
                        {model.cost}
                      </span>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2">
                      <Button 
                        className="flex-1 ai-button-primary" 
                        size="sm"
                        onClick={() => handleTryModel(model)}
                      >
                        <Play className="h-3 w-3 ml-1" />
                        {isRTL ? 'تجربة' : 'Try'}
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleViewDetails(model)}
                      >
                        {isRTL ? 'التفاصيل' : 'Details'}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Model Details Dialog */}
      <Dialog open={!!selectedModel} onOpenChange={() => setSelectedModel(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          {selectedModel && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-16 h-16 bg-gradient-ai rounded-xl flex items-center justify-center">
                    {getIcon(selectedModel.category)}
                  </div>
                  <div>
                    <DialogTitle className="text-2xl">{selectedModel.name}</DialogTitle>
                    <p className="text-muted-foreground">{selectedModel.company}</p>
                  </div>
                </div>
              </DialogHeader>
              
              <div className="space-y-6">
                {/* Description */}
                <div>
                  <h4 className="font-semibold mb-2">{isRTL ? 'الوصف' : 'Description'}</h4>
                  <p className="text-muted-foreground">
                    {isRTL ? selectedModel.description.ar : selectedModel.description.en}
                  </p>
                </div>

                {/* Capabilities */}
                <div>
                  <h4 className="font-semibold mb-2">{isRTL ? 'القدرات' : 'Capabilities'}</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedModel.capabilities.map((cap: string, i: number) => (
                      <Badge key={i} variant="secondary">{cap}</Badge>
                    ))}
                  </div>
                </div>

                {/* Performance */}
                <div>
                  <h4 className="font-semibold mb-3">{isRTL ? 'الأداء' : 'Performance'}</h4>
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-sm">{isRTL ? 'السرعة' : 'Speed'}</span>
                        <span className="text-sm font-medium">{selectedModel.speed}%</span>
                      </div>
                      <Progress value={selectedModel.speed} className="h-2" />
                    </div>
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-sm">{isRTL ? 'الدقة' : 'Accuracy'}</span>
                        <span className="text-sm font-medium">{selectedModel.accuracy}%</span>
                      </div>
                      <Progress value={selectedModel.accuracy} className="h-2" />
                    </div>
                  </div>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-muted/50 p-4 rounded-lg">
                    <p className="text-sm text-muted-foreground">{isRTL ? 'التقييم' : 'Rating'}</p>
                    <div className="flex items-center gap-1 mt-1">
                      <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                      <span className="text-xl font-bold">{selectedModel.rating}</span>
                    </div>
                  </div>
                  <div className="bg-muted/50 p-4 rounded-lg">
                    <p className="text-sm text-muted-foreground">{isRTL ? 'التكلفة' : 'Cost'}</p>
                    <p className={`text-xl font-bold mt-1 ${getCostColor(selectedModel.cost)}`}>
                      {selectedModel.cost}
                    </p>
                  </div>
                  <div className="bg-muted/50 p-4 rounded-lg">
                    <p className="text-sm text-muted-foreground">{isRTL ? 'الفئة' : 'Category'}</p>
                    <p className="text-lg font-semibold mt-1">{selectedModel.category}</p>
                  </div>
                  <div className="bg-muted/50 p-4 rounded-lg">
                    <p className="text-sm text-muted-foreground">{isRTL ? 'الحالة' : 'Status'}</p>
                    <Badge className={`mt-1 ${getStatusColor(selectedModel.status)}`}>
                      {selectedModel.status}
                    </Badge>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4">
                  <Button 
                    className="flex-1 ai-button-primary"
                    onClick={() => handleTryModel(selectedModel)}
                  >
                    <Play className="h-4 w-4 ml-2" />
                    {isRTL ? 'جرب النموذج الآن' : 'Try Model Now'}
                  </Button>
                  <Button 
                    variant="outline"
                    onClick={() => window.open(selectedModel.website, '_blank')}
                  >
                    <ExternalLink className="h-4 w-4 ml-2" />
                    {isRTL ? 'الموقع الرسمي' : 'Official Website'}
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Models;