import React, { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Play, Clock, Eye, ThumbsUp, User, Loader2, ExternalLink, RefreshCw, Video, Filter } from 'lucide-react';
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

const CHANNEL_URL = 'https://www.youtube.com/@NabilMosali4AI';

const Videos = () => {
  const { isRTL } = useLanguage();
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [fetchError, setFetchError] = useState(false);

  useEffect(() => {
    fetchVideos();
  }, []);

  const fetchVideos = async () => {
    setLoading(true);
    setFetchError(false);
    try {
      const { data, error } = await supabase.functions.invoke('youtube-channel');
      if (error || !Array.isArray(data?.videos)) throw error || new Error('Invalid channel response');
      setVideos(data.videos);
    } catch (error) {
      console.error('Error fetching channel videos:', error);
      setFetchError(true);
      setVideos([]);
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

  const displayVideos = videos;
  const featuredVideos: VideoItem[] = [];
  const categories = [
    { id: 'all', ar: 'جميع الفيديوهات', en: 'All Videos' },
    { id: 'video', ar: 'فيديوهات', en: 'Videos' },
    { id: 'shorts', ar: 'فيديوهات قصيرة', en: 'Shorts' },
  ];
  const categoryLabel = (category: string) => categories.find(c => c.id === category)?.[isRTL ? 'ar' : 'en'] || category;

  const filteredVideos = selectedCategory === 'all' 
    ? displayVideos 
    : displayVideos.filter(v => v.category === selectedCategory);

  const VideoCard = ({ video, isFeatured = false }: { video: VideoItem; isFeatured?: boolean }) => {
    const youtubeId = getYouTubeId(video.youtube_url);
    const thumbnailUrl = video.thumbnail || (youtubeId ? `https://img.youtube.com/vi/${youtubeId}/maxresdefault.jpg` : null);

    return (
      <Card 
        className={`ai-card group cursor-pointer overflow-hidden transition-all duration-300 hover:shadow-xl hover:scale-[1.02] ${isFeatured ? 'border-primary/30' : ''}`}
        role="link"
        tabIndex={0}
        aria-label={`${isRTL ? 'شاهد على يوتيوب:' : 'Watch on YouTube:'} ${video.title}`}
        onClick={() => window.open(video.youtube_url || CHANNEL_URL, '_blank', 'noopener,noreferrer')}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            window.open(video.youtube_url || CHANNEL_URL, '_blank', 'noopener,noreferrer');
          }
        }}
      >
        <div className="relative">
          <div className={`${isFeatured ? 'aspect-video' : 'aspect-video'} bg-gradient-to-br from-primary/20 via-primary/10 to-secondary/20 overflow-hidden`}>
            {thumbnailUrl ? (
              <img 
                src={thumbnailUrl} 
                alt={isRTL ? video.title_ar : video.title}
                loading="lazy"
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
          {video.duration && <div className="absolute bottom-3 left-3 bg-black/80 backdrop-blur-sm text-white px-2 py-1 rounded-md text-sm font-medium flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {video.duration}
          </div>}
        </div>
        <CardHeader className="p-4 pb-2">
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="secondary" className="text-xs">
              {categoryLabel(video.category)}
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
              {video.views && <div className="flex items-center gap-1">
                <Eye className="h-3 w-3" />
                <span>{Number(video.views).toLocaleString(isRTL ? 'ar' : 'en')}</span>
              </div>}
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
            <p className="text-muted-foreground mt-4" dir="ltr">Nabil Mosali · @NabilMosali4AI</p>
            <Button asChild className="mt-6">
              <a href={CHANNEL_URL} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="h-4 w-4" />
                {isRTL ? 'زيارة قناتي على يوتيوب' : 'Visit my YouTube channel'}
              </a>
            </Button>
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
                  ? (isRTL ? 'أحدث فيديوهات القناة' : 'Latest channel videos')
                  : categories.find(c => c.id === selectedCategory)?.[isRTL ? 'ar' : 'en']
                }
              </h2>
            </div>
            <Badge variant="secondary" className="text-sm">
              {filteredVideos.length} {isRTL ? 'فيديو' : 'videos'}
            </Badge>
          </div>
          
          <p className="text-sm text-muted-foreground mb-6">
            {isRTL ? 'أحدث المنشورات من القناة؛ شاهد الأرشيف الكامل على يوتيوب.' : 'Latest uploads from the channel; visit YouTube for the full archive.'}
          </p>
          {fetchError ? (
            <div className="text-center py-16" role="alert">
              <p className="text-lg text-muted-foreground mb-4">{isRTL ? 'تعذر تحميل فيديوهات القناة حالياً.' : 'Unable to load channel videos right now.'}</p>
              <Button variant="outline" onClick={fetchVideos}><RefreshCw className="h-4 w-4" />{isRTL ? 'إعادة المحاولة' : 'Retry'}</Button>
              <Button asChild variant="link"><a href={CHANNEL_URL} target="_blank" rel="noopener noreferrer">{isRTL ? 'فتح القناة' : 'Open channel'}</a></Button>
            </div>
          ) : filteredVideos.length === 0 ? (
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


    </div>
  );
};

export default Videos;
