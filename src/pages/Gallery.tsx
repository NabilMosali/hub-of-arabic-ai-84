import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Camera, Palette, Sparkles } from 'lucide-react';

const Gallery = () => {
  const images = [
    {
      id: 1,
      title: 'منظر طبيعي بالذكاء الاصطناعي',
      description: 'صورة مولدة بالذكاء الاصطناعي لمنظر طبيعي خلاب',
      url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop',
      category: 'طبيعة'
    },
    {
      id: 2,
      title: 'تصميم رقمي متقدم',
      description: 'عمل فني رقمي باستخدام تقنيات الذكاء الاصطناعي',
      url: 'https://images.unsplash.com/photo-1535223289827-42f1e9919769?w=400&h=300&fit=crop',
      category: 'فن رقمي'
    },
    {
      id: 3,
      title: 'مشهد مستقبلي',
      description: 'تصور للمستقبل من خلال تقنيات التصوير الحديثة',
      url: 'https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=400&h=300&fit=crop',
      category: 'خيال علمي'
    },
    {
      id: 4,
      title: 'بورتريه فني',
      description: 'لوحة شخصية مُحسنة بالذكاء الاصطناعي',
      url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=300&fit=crop',
      category: 'بورتريه'
    },
    {
      id: 5,
      title: 'تجريد معاصر',
      description: 'عمل تجريدي حديث باستخدام الذكاء الاصطناعي',
      url: 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=400&h=300&fit=crop',
      category: 'تجريد'
    },
    {
      id: 6,
      title: 'مناظر حضرية',
      description: 'تصوير المدن الحديثة بنظرة فنية متقدمة',
      url: 'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1f?w=400&h=300&fit=crop',
      category: 'حضري'
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <div className="bg-gradient-ai rounded-full p-4">
              <Camera className="h-8 w-8 text-white" />
            </div>
          </div>
          <h1 className="text-4xl font-bold gradient-text mb-4">
            معرض الصور
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            استكشف مجموعة متنوعة من الصور المولدة والمحسنة بالذكاء الاصطناعي
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {images.map((image, index) => (
            <Card key={image.id} className="ai-card hover:scale-105 transition-all duration-300 overflow-hidden animate-fade-in" style={{ animationDelay: `${index * 0.1}s` }}>
              <div className="relative h-48 overflow-hidden">
                <img 
                  src={image.url} 
                  alt={image.title}
                  className="w-full h-full object-cover hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute top-2 right-2 bg-black/70 text-white px-2 py-1 rounded-lg text-xs">
                  {image.category}
                </div>
              </div>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Palette className="h-5 w-5 text-primary" />
                  {image.title}
                </CardTitle>
                <CardDescription>
                  {image.description}
                </CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>

        <div className="text-center mt-12">
          <Card className="ai-card max-w-2xl mx-auto">
            <CardContent className="p-8">
              <div className="flex justify-center mb-4">
                <Sparkles className="h-12 w-12 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">هل تريد إنشاء صور مخصصة؟</h3>
              <p className="text-muted-foreground mb-4">
                يمكنك استخدام أدوات الذكاء الاصطناعي المتاحة في منصتنا لإنشاء صور مذهلة ومخصصة
              </p>
              <a href="/tools" className="inline-block">
                <button className="ai-button-primary">
                  استكشف أدوات الصور
                </button>
              </a>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Gallery;