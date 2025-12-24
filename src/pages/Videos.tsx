import React, { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Play, Clock, Eye, ThumbsUp, User, Loader2, X, Video, Filter } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface VideoItem {
  id: string;
  title: string;
  title_ar: string;
  description: string;
  description_ar: string;
  duration: string;
  views: string | null;
  likes: string | null;
  author: string;
  created_at: string;
  category: string;
  thumbnail: string | null;
  youtube_url: string | null;
  featured: boolean;
}

const Videos = () => {
  const { isRTL } = useLanguage();
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedVideo, setSelectedVideo] = useState<VideoItem | null>(null);

  useEffect(() => {
    fetchVideos();
  }, []);

  const fetchVideos = async () => {
    try {
      const { data, error } = await supabase
        .from('videos')
        .select('*')
        .eq('published', true)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setVideos(data || []);
    } catch (error) {
      console.error('Error fetching videos:', error);
    } finally {
      setLoading(false);
    }
  };

  // Extract YouTube video ID from URL
  const getYouTubeId = (url: string | null): string | null => {
    if (!url) return null;
    const match = url.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/);
    return match ? match[1] : null;
  };

  // Mock videos for demo
  const mockVideos: VideoItem[] = [
    {
      id: '1',
      title: 'Complete ChatGPT Guide for Beginners',
      title_ar: 'شرح شامل لـ ChatGPT للمبتدئين',
      description: 'Learn how to use ChatGPT from scratch to professional level.',
      description_ar: 'تعلم كيفية استخدام ChatGPT من الصفر حتى الاحتراف مع أمثلة عملية.',
      duration: '25:30',
      views: '15.2K',
      likes: '1.2K',
      author: 'نبيل موصلي',
      created_at: '2024-01-20',
      category: 'تعليمي',
      thumbnail: null,
      youtube_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      featured: true
    },
    {
      id: '2',
      title: 'AI Models Comparison',
      title_ar: 'مقارنة بين نماذج الذكاء الاصطناعي',
      description: 'Detailed comparison between GPT-4, Claude, and Gemini.',
      description_ar: 'مقارنة تفصيلية بين GPT-4، Claude، Gemini وأهم نماذج الذكاء الاصطناعي.',
      duration: '18:45',
      views: '8.7K',
      likes: '654',
      author: 'نبيل موصلي',
      created_at: '2024-01-18',
      category: 'مقارنات',
      thumbnail: null,
      youtube_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      featured: false
    },
    {
      id: '3',
      title: 'Building Smart Apps with AI',
      title_ar: 'كيفية إنشاء تطبيق ذكي باستخدام الذكاء الاصطناعي',
      description: 'Practical steps to build a smart application from scratch.',
      description_ar: 'خطوات عملية لبناء تطبيق ذكي من الصفر باستخدام أدوات الذكاء الاصطناعي الحديثة.',
      duration: '42:15',
      views: '12.3K',
      likes: '985',
      author: 'نبيل موصلي',
      created_at: '2024-01-15',
      category: 'تطوير',
      thumbnail: null,
      youtube_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      featured: true
    },
    {
      id: '4',
      title: 'Best AI Tools 2024',
      title_ar: 'أفضل أدوات الذكاء الاصطناعي لعام 2024',
      description: 'Comprehensive review of the best AI tools in 2024.',
      description_ar: 'استعراض شامل لأفضل أدوات الذكاء الاصطناعي المتاحة في 2024.',
      duration: '32:20',
      views: '20.1K',
      likes: '1.8K',
      author: 'نبيل موصلي',
      created_at: '2024-01-12',
      category: 'مراجعات',
      thumbnail: null,
      youtube_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      featured: false
    },
    {
      id: '5',
      title: 'Future of AI',
      title_ar: 'مستقبل الذكاء الاصطناعي والتحديات المقبلة',
      description: 'Deep look at the future of AI technologies.',
      description_ar: 'نظرة عميقة على مستقبل تقنيات الذكاء الاصطناعي والتحديات التي نواجهها.',
      duration: '28:55',
      views: '9.4K',
      likes: '723',
      author: 'نبيل موصلي',
      created_at: '2024-01-10',
      category: 'تحليلات',
      thumbnail: null,
      youtube_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      featured: false
    },
    {
      id: '6',
      title: 'AI in Business',
      title_ar: 'استخدام الذكاء الاصطناعي في الأعمال التجارية',
      description: 'How to apply AI technologies in business.',
      description_ar: 'كيفية تطبيق تقنيات الذكاء الاصطناعي في الأعمال التجارية لزيادة الكفاءة.',
      duration: '35:10',
      views: '11.8K',
      likes: '891',
      author: 'نبيل موصلي',
      created_at: '2024-01-08',
      category: 'أعمال',
      thumbnail: null,
      youtube_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      featured: false
    }
  ];

  const displayVideos = videos.length > 0 ? videos : mockVideos;
  const featuredVideos = displayVideos.filter(video => video.featured);
  
  const categories = [
    { id: 'all', ar: 'جميع الفيديوهات', en: 'All Videos' },
    { id: 'تعليمي', ar: 'تعليمي', en: 'Educational' },
    { id: 'مقارنات', ar: 'مقارنات', en: 'Comparisons' },
    { id: 'تطوير', ar: 'تطوير', en: 'Development' },
    { id: 'مراجعات', ar: 'مراجعات', en: 'Reviews' },
    { id: 'تحليلات', ar: 'تحليلات', en: 'Analysis' },
    { id: 'أعمال', ar: 'أعمال', en: 'Business' }
  ];

  const filteredVideos = selectedCategory === 'all' 
    ? displayVideos 
    : displayVideos.filter(v => v.category === selectedCategory);

  const VideoCard = ({ video, isFeatured = false }: { video: VideoItem; isFeatured?: boolean }) => {
    const youtubeId = getYouTubeId(video.youtube_url);
    const thumbnailUrl = video.thumbnail || (youtubeId ? `https://img.youtube.com/vi/${youtubeId}/maxresdefault.jpg` : null);

    return (
      <Card 
        className={`ai-card group cursor-pointer overflow-hidden transition-all duration-300 hover:shadow-xl hover:scale-[1.02] ${isFeatured ? 'border-primary/30' : ''}`}
        onClick={() => setSelectedVideo(video)}
      >
        <div className="relative">
          <div className={`${isFeatured ? 'aspect-video' : 'aspect-video'} bg-gradient-to-br from-primary/20 via-primary/10 to-secondary/20 overflow-hidden`}>
            {thumbnailUrl ? (
              <img 
                src={thumbnailUrl} 
                alt={isRTL ? video.title_ar : video.title}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Video className="h-16 w-16 text-primary/40" />
              </div>
            )}
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
              <div className="bg-primary rounded-full p-4 transform scale-0 group-hover:scale-100 transition-transform duration-300">
                <Play className="h-8 w-8 text-primary-foreground" fill="currentColor" />
              </div>
            </div>
          </div>
          {video.featured && (
            <div className="absolute top-3 right-3">
              <Badge className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white border-0">
                {isRTL ? 'مميز' : 'Featured'}
              </Badge>
            </div>
          )}
          <div className="absolute bottom-3 left-3 bg-black/80 backdrop-blur-sm text-white px-2 py-1 rounded-md text-sm font-medium flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {video.duration}
          </div>
        </div>
        <CardHeader className="p-4 pb-2">
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="secondary" className="text-xs">
              {video.category}
            </Badge>
          </div>
          <CardTitle className={`${isFeatured ? 'text-lg' : 'text-base'} group-hover:text-primary transition-colors line-clamp-2`}>
            {isRTL ? video.title_ar : video.title}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-0">
          {isFeatured && (
            <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
              {isRTL ? video.description_ar : video.description}
            </p>
          )}
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1">
                <User className="h-3 w-3" />
                <span>{video.author}</span>
              </div>
              <div className="flex items-center gap-1">
                <Eye className="h-3 w-3" />
                <span>{video.views || '0'}</span>
              </div>
              {video.likes && (
                <div className="flex items-center gap-1">
                  <ThumbsUp className="h-3 w-3" />
                  <span>{video.likes}</span>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-muted-foreground text-lg">{isRTL ? 'جاري تحميل الفيديوهات...' : 'Loading videos...'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative py-20 md:py-28 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-red-500/20 via-orange-500/10 to-yellow-500/20" />
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-full px-4 py-2 mb-6">
              <Video className="h-5 w-5 text-primary" />
              <span className="text-sm font-medium text-primary">
                {isRTL ? 'مركز الفيديوهات' : 'Video Hub'}
              </span>
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
              <span className="gradient-text">{isRTL ? 'مركز فيديوهات' : 'AI Video'}</span>
              <br />
              <span className="text-foreground">{isRTL ? 'الذكاء الاصطناعي' : 'Learning Center'}</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
              {isRTL 
                ? 'تعلم الذكاء الاصطناعي من خلال فيديوهات تعليمية احترافية باللغة العربية'
                : 'Learn AI through professional educational videos in Arabic'
              }
            </p>
          </div>
        </div>
      </section>

      {/* Categories Filter */}
      <section className="py-8 border-b border-border/50 sticky top-16 bg-background/95 backdrop-blur-sm z-40">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-3 mb-4">
            <Filter className="h-5 w-5 text-muted-foreground" />
            <span className="text-sm font-medium text-muted-foreground">
              {isRTL ? 'فلترة حسب:' : 'Filter by:'}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <Button
                key={category.id}
                variant={selectedCategory === category.id ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(category.id)}
                className={selectedCategory === category.id ? 'ai-button-primary' : ''}
              >
                {isRTL ? category.ar : category.en}
              </Button>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Videos */}
      {selectedCategory === 'all' && featuredVideos.length > 0 && (
        <section className="py-12">
          <div className="container mx-auto px-4">
            <div className="flex items-center gap-3 mb-8">
              <div className="h-8 w-1 bg-gradient-to-b from-primary to-primary/50 rounded-full" />
              <h2 className="text-2xl md:text-3xl font-bold">
                {isRTL ? 'الفيديوهات المميزة' : 'Featured Videos'}
              </h2>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {featuredVideos.map((video) => (
                <VideoCard key={video.id} video={video} isFeatured />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* All Videos */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="h-8 w-1 bg-gradient-to-b from-secondary to-secondary/50 rounded-full" />
              <h2 className="text-2xl md:text-3xl font-bold">
                {selectedCategory === 'all' 
                  ? (isRTL ? 'جميع الفيديوهات' : 'All Videos')
                  : categories.find(c => c.id === selectedCategory)?.[isRTL ? 'ar' : 'en']
                }
              </h2>
            </div>
            <Badge variant="secondary" className="text-sm">
              {filteredVideos.length} {isRTL ? 'فيديو' : 'videos'}
            </Badge>
          </div>
          
          {filteredVideos.length === 0 ? (
            <div className="text-center py-16">
              <Video className="h-16 w-16 text-muted-foreground/50 mx-auto mb-4" />
              <p className="text-lg text-muted-foreground">
                {isRTL ? 'لا توجد فيديوهات في هذا القسم' : 'No videos in this category'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredVideos.map((video) => (
                <VideoCard key={video.id} video={video} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Video Player Modal */}
      <Dialog open={!!selectedVideo} onOpenChange={() => setSelectedVideo(null)}>
        <DialogContent className="max-w-4xl p-0 overflow-hidden">
          <DialogHeader className="p-4 pb-0">
            <DialogTitle className="text-lg pr-8">
              {selectedVideo && (isRTL ? selectedVideo.title_ar : selectedVideo.title)}
            </DialogTitle>
          </DialogHeader>
          <div className="aspect-video w-full bg-black">
            {selectedVideo && getYouTubeId(selectedVideo.youtube_url) ? (
              <iframe
                src={`https://www.youtube.com/embed/${getYouTubeId(selectedVideo.youtube_url)}?autoplay=1`}
                title={isRTL ? selectedVideo.title_ar : selectedVideo.title}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <div className="text-center text-white">
                  <Video className="h-16 w-16 mx-auto mb-4 opacity-50" />
                  <p>{isRTL ? 'الفيديو غير متوفر' : 'Video not available'}</p>
                </div>
              </div>
            )}
          </div>
          {selectedVideo && (
            <div className="p-4">
              <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                <div className="flex items-center gap-1">
                  <User className="h-4 w-4" />
                  <span>{selectedVideo.author}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Eye className="h-4 w-4" />
                  <span>{selectedVideo.views || '0'}</span>
                </div>
                {selectedVideo.likes && (
                  <div className="flex items-center gap-1">
                    <ThumbsUp className="h-4 w-4" />
                    <span>{selectedVideo.likes}</span>
                  </div>
                )}
                <Badge variant="secondary">{selectedVideo.category}</Badge>
              </div>
              <p className="text-muted-foreground">
                {isRTL ? selectedVideo.description_ar : selectedVideo.description}
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Videos;
