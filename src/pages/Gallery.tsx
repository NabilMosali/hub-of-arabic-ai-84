import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Camera, Palette, Sparkles } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useLanguage } from '@/contexts/LanguageContext';
import { Badge } from '@/components/ui/badge';

const Gallery = () => {
  const { isRTL } = useLanguage();
  const [images, setImages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');

  useEffect(() => {
    const fetchGalleryImages = async () => {
      try {
        const { data, error } = await supabase
          .from('gallery')
          .select('*')
          .eq('published', true)
          .order('display_order', { ascending: true });

        if (error) throw error;
        setImages(data || []);
      } catch (error) {
        console.error('Error fetching gallery images:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchGalleryImages();
  }, []);

  const categories = [
    { id: 'all', name: isRTL ? 'الكل' : 'All' },
    { id: 'training', name: isRTL ? 'دورات تدريبية' : 'Training' },
    { id: 'certificates', name: isRTL ? 'شهادات' : 'Certificates' },
    { id: 'instructors', name: isRTL ? 'مدربون' : 'Instructors' }
  ];

  const filteredImages = selectedCategory === 'all' 
    ? images 
    : images.filter(img => img.category === selectedCategory);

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
            {isRTL ? 'معرض الصور' : 'Photo Gallery'}
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            {isRTL 
              ? 'استكشف لحظات مميزة من دوراتنا التدريبية وإنجازات متدربينا' 
              : 'Explore special moments from our training courses and achievements of our trainees'
            }
          </p>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {categories.map((category) => (
            <Badge
              key={category.id}
              variant={selectedCategory === category.id ? "default" : "outline"}
              className="cursor-pointer hover:scale-105 transition-transform"
              onClick={() => setSelectedCategory(category.id)}
            >
              {category.name}
            </Badge>
          ))}
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">{isRTL ? 'جاري التحميل...' : 'Loading...'}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredImages.map((image, index) => (
              <Card key={image.id} className="ai-card hover:scale-105 transition-all duration-300 overflow-hidden animate-fade-in" style={{ animationDelay: `${index * 0.1}s` }}>
                <div className="relative h-48 overflow-hidden">
                  <img 
                    src={image.image_url} 
                    alt={isRTL ? image.title_ar : image.title}
                    className="w-full h-full object-cover hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute top-2 right-2 bg-black/70 text-white px-2 py-1 rounded-lg text-xs">
                    {categories.find(c => c.id === image.category)?.name || image.category}
                  </div>
                </div>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Palette className="h-5 w-5 text-primary" />
                    {isRTL ? image.title_ar : image.title}
                  </CardTitle>
                  <CardDescription>
                    {isRTL ? image.description_ar : image.description}
                  </CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        )}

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