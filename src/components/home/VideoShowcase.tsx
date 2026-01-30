import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Play, Video, ArrowRight, Clock, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';

interface VideoItem {
  id: string;
  title: string;
  title_ar: string;
  description: string;
  description_ar: string;
  thumbnail: string | null;
  youtube_url: string | null;
  duration: string;
  views: string | null;
  category: string;
  featured: boolean;
}

const VideoShowcase = () => {
  const { isRTL } = useLanguage();
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [selectedVideo, setSelectedVideo] = useState<VideoItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchVideos = async () => {
      const { data, error } = await supabase
        .from('videos')
        .select('*')
        .eq('published', true)
        .eq('featured', true)
        .order('created_at', { ascending: false })
        .limit(4);

      if (!error && data) {
        setVideos(data);
      }
      setLoading(false);
    };

    fetchVideos();
  }, []);

  const getYoutubeId = (url: string | null) => {
    if (!url) return null;
    const match = url.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/);
    return match ? match[1] : null;
  };

  if (loading || videos.length === 0) return null;

  return (
    <section className="py-16">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Video className="w-8 h-8 text-primary" />
            <h2 className="heading-lg">
              {isRTL ? 'مركز الفيديو التعليمي' : 'Educational Video Hub'}
            </h2>
          </div>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            {isRTL 
              ? 'شاهد أحدث الفيديوهات التعليمية في مجال الذكاء الاصطناعي'
              : 'Watch the latest educational videos in the field of AI'
            }
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {videos.map((video) => {
            const youtubeId = getYoutubeId(video.youtube_url);
            const thumbnail = video.thumbnail || (youtubeId ? `https://img.youtube.com/vi/${youtubeId}/maxresdefault.jpg` : '/placeholder.svg');
            
            return (
              <Card 
                key={video.id} 
                className="ai-card group cursor-pointer overflow-hidden"
                onClick={() => setSelectedVideo(video)}
              >
                <div className="relative aspect-video overflow-hidden">
                  <img 
                    src={thumbnail}
                    alt={isRTL ? video.title_ar : video.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-black/40 group-hover:bg-black/60 transition-colors flex items-center justify-center">
                    <div className="w-14 h-14 rounded-full bg-primary/90 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Play className="w-6 h-6 text-white fill-white ml-1" />
                    </div>
                  </div>
                  <Badge className="absolute top-3 right-3 bg-black/70 text-white">
                    <Clock className="w-3 h-3 ml-1" />
                    {video.duration}
                  </Badge>
                </div>
                <CardContent className="p-4">
                  <h3 className="font-semibold mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                    {isRTL ? video.title_ar : video.title}
                  </h3>
                  <div className="flex items-center gap-3 text-sm text-muted-foreground">
                    {video.views && (
                      <span className="flex items-center gap-1">
                        <Eye className="w-3 h-3" />
                        {video.views}
                      </span>
                    )}
                    <Badge variant="outline" className="text-xs">{video.category}</Badge>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="text-center">
          <Link to="/videos">
            <Button className="ai-button-primary group">
              {isRTL ? 'مشاهدة جميع الفيديوهات' : 'View All Videos'}
              <ArrowRight className="h-4 w-4 ml-2 rtl:mr-2 rtl:ml-0 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform duration-200" />
            </Button>
          </Link>
        </div>

        {/* Video Player Dialog */}
        <Dialog open={!!selectedVideo} onOpenChange={() => setSelectedVideo(null)}>
          <DialogContent className="max-w-4xl p-0">
            <DialogHeader className="p-4 pb-0">
              <DialogTitle>
                {selectedVideo && (isRTL ? selectedVideo.title_ar : selectedVideo.title)}
              </DialogTitle>
            </DialogHeader>
            <div className="aspect-video w-full">
              {selectedVideo && getYoutubeId(selectedVideo.youtube_url) && (
                <iframe
                  width="100%"
                  height="100%"
                  src={`https://www.youtube.com/embed/${getYoutubeId(selectedVideo.youtube_url)}?autoplay=1`}
                  title={selectedVideo.title}
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="rounded-b-lg"
                />
              )}
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </section>
  );
};

export default VideoShowcase;
