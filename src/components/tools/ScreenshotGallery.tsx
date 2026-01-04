import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Images, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';

interface Screenshot {
  id: string;
  image_url: string;
  caption: string | null;
  caption_ar: string | null;
  display_order: number;
}

interface ScreenshotGalleryProps {
  toolId: string;
  toolName: string;
}

export const ScreenshotGallery: React.FC<ScreenshotGalleryProps> = ({ toolId, toolName }) => {
  const { isRTL } = useLanguage();
  const [screenshots, setScreenshots] = useState<Screenshot[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  useEffect(() => {
    const fetchScreenshots = async () => {
      const { data, error } = await supabase
        .from('tool_screenshots')
        .select('*')
        .eq('tool_id', toolId)
        .order('display_order', { ascending: true });

      if (!error && data) {
        setScreenshots(data);
      }
      setLoading(false);
    };

    fetchScreenshots();
  }, [toolId]);

  if (loading) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-muted-foreground">
          {isRTL ? 'جارٍ التحميل...' : 'Loading...'}
        </CardContent>
      </Card>
    );
  }

  if (screenshots.length === 0) {
    return null; // Don't show section if no screenshots
  }

  const openLightbox = (index: number) => setSelectedIndex(index);
  const closeLightbox = () => setSelectedIndex(null);
  
  const goNext = () => {
    if (selectedIndex !== null) {
      setSelectedIndex((selectedIndex + 1) % screenshots.length);
    }
  };
  
  const goPrev = () => {
    if (selectedIndex !== null) {
      setSelectedIndex((selectedIndex - 1 + screenshots.length) % screenshots.length);
    }
  };

  return (
    <>
      <Card className="border-2">
        <CardHeader className="bg-gradient-to-r from-blue-500/10 to-cyan-500/10">
          <CardTitle className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center">
              <Images className="h-5 w-5 text-blue-500" />
            </div>
            <span>{isRTL ? 'لقطات الشاشة' : 'Screenshots'}</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {screenshots.map((screenshot, index) => (
              <button
                key={screenshot.id}
                onClick={() => openLightbox(index)}
                className="group relative aspect-video rounded-xl overflow-hidden border border-border hover:border-primary transition-colors"
              >
                <img
                  src={screenshot.image_url}
                  alt={isRTL ? screenshot.caption_ar || screenshot.caption || `${toolName} لقطة شاشة ${index + 1}` : screenshot.caption || `${toolName} screenshot ${index + 1}`}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                  <span className="opacity-0 group-hover:opacity-100 text-white text-sm font-medium">
                    {isRTL ? 'عرض' : 'View'}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Lightbox */}
      {selectedIndex !== null && (
        <div 
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center"
          onClick={closeLightbox}
        >
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-4 right-4 text-white hover:bg-white/20"
            onClick={closeLightbox}
          >
            <X className="h-6 w-6" />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="absolute left-4 top-1/2 -translate-y-1/2 text-white hover:bg-white/20"
            onClick={(e) => { e.stopPropagation(); goPrev(); }}
          >
            <ChevronLeft className="h-8 w-8" />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="absolute right-4 top-1/2 -translate-y-1/2 text-white hover:bg-white/20"
            onClick={(e) => { e.stopPropagation(); goNext(); }}
          >
            <ChevronRight className="h-8 w-8" />
          </Button>

          <div 
            className="max-w-5xl max-h-[80vh] mx-4"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={screenshots[selectedIndex].image_url}
              alt={isRTL ? screenshots[selectedIndex].caption_ar || '' : screenshots[selectedIndex].caption || ''}
              className="max-w-full max-h-[75vh] object-contain rounded-lg"
            />
            {(screenshots[selectedIndex].caption || screenshots[selectedIndex].caption_ar) && (
              <p className="text-white text-center mt-4">
                {isRTL ? screenshots[selectedIndex].caption_ar || screenshots[selectedIndex].caption : screenshots[selectedIndex].caption}
              </p>
            )}
            <p className="text-white/60 text-center mt-2 text-sm">
              {selectedIndex + 1} / {screenshots.length}
            </p>
          </div>
        </div>
      )}
    </>
  );
};
