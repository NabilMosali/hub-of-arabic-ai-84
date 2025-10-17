import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Camera, Palette, Sparkles } from 'lucide-react';

const Gallery = () => {
  const images = [
    {
      id: 1,
      title: 'دورة تدريبية في الذكاء الاصطناعي',
      description: 'مجموعة من المتدربين في حفل تخرج دورة الذكاء الاصطناعي',
      url: '/training/training-group-1.jpg',
      category: 'دورات تدريبية'
    },
    {
      id: 2,
      title: 'محاضر خبير في الذكاء الاصطناعي',
      description: 'مدرب متخصص يقدم دورات في الذكاء الاصطناعي وتطبيقاته',
      url: '/training/training-instructor.jpg',
      category: 'مدربون'
    },
    {
      id: 3,
      title: 'تخرج دفعة الذكاء الاصطناعي',
      description: 'المتدربون يحصلون على شهادات إتمام دورة الذكاء الاصطناعي',
      url: '/training/training-certificates-1.jpg',
      category: 'شهادات'
    },
    {
      id: 4,
      title: 'جلسة تدريبية تفاعلية',
      description: 'متدربون في قاعة التدريب يتعلمون تطبيقات الذكاء الاصطناعي',
      url: '/training/training-class.jpg',
      category: 'قاعات التدريب'
    },
    {
      id: 5,
      title: 'حفل توزيع الشهادات',
      description: 'احتفال بتخرج دفعة جديدة من دورات الذكاء الاصطناعي',
      url: '/training/training-certificates-2.jpg',
      category: 'شهادات'
    },
    {
      id: 6,
      title: 'فريق التدريب المتخصص',
      description: 'المدربون المعتمدون في مجال الذكاء الاصطناعي',
      url: '/training/training-duo.jpg',
      category: 'مدربون'
    },
    {
      id: 7,
      title: 'محاضرة تفاعلية',
      description: 'جلسة تدريبية عملية في تطبيقات الذكاء الاصطناعي',
      url: '/training/training-lecture-1.jpg',
      category: 'دورات تدريبية'
    },
    {
      id: 8,
      title: 'تدريب عملي متقدم',
      description: 'ورشة عمل متقدمة في تقنيات الذكاء الاصطناعي الحديثة',
      url: '/training/training-lecture-2.jpg',
      category: 'دورات تدريبية'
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