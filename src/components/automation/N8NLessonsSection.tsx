import React, { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { FileText, Download, Loader2, BookOpen } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface N8NLesson {
  id: string;
  title: string;
  description: string;
  file_url: string;
  image_url: string;
  category: string;
}

const N8NLessonsSection = () => {
  const [lessons, setLessons] = useState<N8NLesson[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const fetchLessons = async () => {
      try {
        const { data, error } = await supabase
          .from('n8n_lessons')
          .select('*')
          .order('display_order', { ascending: true });

        if (error) throw error;
        setLessons(data || []);
      } catch (error) {
        console.error('Error fetching lessons:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchLessons();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (lessons.length === 0) {
    return null;
  }

  return (
    <section id="lessons" className="py-16 bg-muted/30 scroll-mt-20">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center p-2 bg-primary/10 rounded-full mb-4">
            <BookOpen className="w-6 h-6 text-primary" />
          </div>
          <h2 className="text-3xl font-bold mb-4">دروس وشروحات</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            مجموعة من الدروس والملفات التعليمية لمساعدتك في احتراف الذكاء الاصطناعي والأتمتة
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {lessons.map((lesson) => (
            <Card key={lesson.id} className="overflow-hidden hover:shadow-lg transition-shadow duration-300">
              <div className="aspect-video relative overflow-hidden bg-muted">
                {lesson.image_url ? (
                  <img 
                    src={lesson.image_url} 
                    alt={lesson.title}
                    className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <BookOpen className="w-12 h-12 text-muted-foreground/30" />
                  </div>
                )}
              </div>
              <CardContent className="p-6">
                <h3 className="text-xl font-bold mb-2 line-clamp-1">{lesson.title}</h3>
                <p className="text-muted-foreground text-sm mb-4 line-clamp-3 min-h-[60px]">
                  {lesson.description || 'لا يوجد وصف متاح'}
                </p>
                
                {lesson.file_url && (
                  <Button 
                    className="w-full gap-2" 
                    onClick={() => window.open(lesson.file_url, '_blank')}
                  >
                    <Download className="w-4 h-4" />
                    تحميل الدرس
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default N8NLessonsSection;
