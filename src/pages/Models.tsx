import React from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Star, Zap, Brain, Code, MessageSquare, Image, Music, ExternalLink } from 'lucide-react';

const Models = () => {
  const { t } = useLanguage();

  const models = [
    {
      id: 1,
      name: 'GPT-4 Turbo',
      company: 'OpenAI',
      description: {
        ar: 'أحدث نموذج من OpenAI مع قدرات محسنة في الفهم والإنتاج النصي، يدعم نصوص أطول ويتميز بسرعة عالية.',
        en: 'Latest model from OpenAI with enhanced text understanding and generation capabilities, supports longer texts and features high speed.'
      },
      capabilities: ['نص', 'كود', 'تحليل', 'ترجمة'],
      rating: 4.9,
      speed: 95,
      accuracy: 98,
      cost: 'متوسط',
      category: 'نماذج اللغة',
      status: 'متاح',
      featured: true,
      demoUrl: '#'
    },
    {
      id: 2,
      name: 'Claude 3 Opus',
      company: 'Anthropic',
      description: {
        ar: 'نموذج متقدم يتميز بالأمان والدقة العالية، مصمم للمهام المعقدة والتحليل العميق مع التركيز على السلامة.',
        en: 'Advanced model featuring safety and high accuracy, designed for complex tasks and deep analysis with focus on safety.'
      },
      capabilities: ['نص', 'تحليل', 'منطق', 'كتابة'],
      rating: 4.8,
      speed: 88,
      accuracy: 96,
      cost: 'عالي',
      category: 'نماذج اللغة',
      status: 'متاح',
      featured: true,
      demoUrl: '#'
    },
    {
      id: 3,
      name: 'Gemini Ultra',
      company: 'Google',
      description: {
        ar: 'نموذج متعدد الوسائط من Google يدعم النص والصور والصوت، مع قدرات متقدمة في الفهم والتحليل.',
        en: 'Multimodal model from Google supporting text, images, and audio, with advanced understanding and analysis capabilities.'
      },
      capabilities: ['نص', 'صور', 'صوت', 'فيديو'],
      rating: 4.7,
      speed: 92,
      accuracy: 94,
      cost: 'متوسط',
      category: 'متعدد الوسائط',
      status: 'متاح',
      featured: true,
      demoUrl: '#'
    },
    {
      id: 4,
      name: 'DALL-E 3',
      company: 'OpenAI',
      description: {
        ar: 'نموذج متقدم لتوليد الصور من النص، يتميز بجودة عالية وفهم دقيق للأوصاف المعقدة.',
        en: 'Advanced model for generating images from text, featuring high quality and precise understanding of complex descriptions.'
      },
      capabilities: ['توليد صور', 'فن رقمي', 'تصميم', 'إبداع'],
      rating: 4.6,
      speed: 85,
      accuracy: 91,
      cost: 'متوسط',
      category: 'توليد الصور',
      status: 'متاح',
      featured: false,
      demoUrl: '#'
    },
    {
      id: 5,
      name: 'Midjourney V6',
      company: 'Midjourney',
      description: {
        ar: 'نموذج رائد في توليد الصور الفنية والإبداعية، يتميز بأساليب فنية متنوعة وجودة استثنائية.',
        en: 'Leading model in generating artistic and creative images, featuring diverse artistic styles and exceptional quality.'
      },
      capabilities: ['فن رقمي', 'إبداع', 'أساليب متنوعة', 'جودة عالية'],
      rating: 4.8,
      speed: 78,
      accuracy: 93,
      cost: 'متوسط',
      category: 'توليد الصور',
      status: 'متاح',
      featured: false,
      demoUrl: '#'
    },
    {
      id: 6,
      name: 'Sora',
      company: 'OpenAI',
      description: {
        ar: 'نموذج ثوري لتوليد الفيديوهات من النص، قادر على إنشاء مقاطع فيديو واقعية ومعقدة بجودة عالية.',
        en: 'Revolutionary model for generating videos from text, capable of creating realistic and complex video clips with high quality.'
      },
      capabilities: ['توليد فيديو', 'حركة واقعية', 'مشاهد معقدة', 'جودة عالية'],
      rating: 4.9,
      speed: 65,
      accuracy: 89,
      cost: 'عالي',
      category: 'توليد الفيديو',
      status: 'قريباً',
      featured: true,
      demoUrl: '#'
    }
  ];

  const categories = [
    { ar: 'جميع النماذج', en: 'All Models' },
    { ar: 'نماذج اللغة', en: 'Language Models' },
    { ar: 'متعدد الوسائط', en: 'Multimodal' },
    { ar: 'توليد الصور', en: 'Image Generation' },
    { ar: 'توليد الفيديو', en: 'Video Generation' },
    { ar: 'توليد الصوت', en: 'Audio Generation' }
  ];

  const getIcon = (category: string) => {
    switch (category) {
      case 'نماذج اللغة':
        return <MessageSquare className="h-5 w-5" />;
      case 'متعدد الوسائط':
        return <Brain className="h-5 w-5" />;
      case 'توليد الصور':
        return <Image className="h-5 w-5" />;
      case 'توليد الفيديو':
        return <Zap className="h-5 w-5" />;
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

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="py-24 bg-gradient-to-br from-purple-500/20 to-pink-500/20">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-4xl md:text-6xl font-bold gradient-text mb-6">
              مركز نماذج الذكاء الاصطناعي
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-8">
              اكتشف وقارن بين أحدث نماذج الذكاء الاصطناعي مع تجارب تفاعلية ومراجعات شاملة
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
                variant={index === 0 ? "default" : "outline"}
                className="ai-button-secondary"
              >
                {category.ar}
              </Button>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Models */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold mb-8 text-center">النماذج المميزة</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-16">
            {models.filter(model => model.featured).slice(0, 2).map((model) => (
              <Card key={model.id} className="ai-card group cursor-pointer">
                <CardHeader>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      {getIcon(model.category)}
                      <div>
                        <CardTitle className="group-hover:text-primary transition-colors">
                          {model.name}
                        </CardTitle>
                        <p className="text-sm text-muted-foreground">{model.company}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className="bg-yellow-500 text-white">مميز</Badge>
                      <Badge variant="secondary" className={getStatusColor(model.status)}>
                        {model.status}
                      </Badge>
                    </div>
                  </div>
                  <CardDescription className="text-base">
                    {model.description.ar}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {/* Capabilities */}
                    <div>
                      <p className="text-sm font-medium mb-2">القدرات:</p>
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
                          <span className="text-sm">السرعة</span>
                          <span className="text-sm font-medium">{model.speed}%</span>
                        </div>
                        <Progress value={model.speed} className="h-2" />
                      </div>
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm">الدقة</span>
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
                        <span className="text-sm text-muted-foreground">التكلفة: </span>
                        <span className={`font-medium ${getCostColor(model.cost)}`}>
                          {model.cost}
                        </span>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2 pt-2">
                      <Button className="flex-1 ai-button-primary">
                        جرب النموذج
                      </Button>
                      <Button variant="outline" size="icon">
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
          <h2 className="text-3xl font-bold mb-8 text-center">جميع النماذج</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {models.map((model) => (
              <Card key={model.id} className="ai-card group cursor-pointer">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      {getIcon(model.category)}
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
                    {model.description.ar}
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

                    {/* Action Button */}
                    <Button className="w-full ai-button-primary" size="sm">
                      عرض التفاصيل
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Models;