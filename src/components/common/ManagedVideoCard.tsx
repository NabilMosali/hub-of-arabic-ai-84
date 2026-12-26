import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Play, Clock, Video } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { ManagedVideo, youtubeId } from '@/lib/video';

export default function ManagedVideoCard({ video, onPlay }: { video: ManagedVideo; onPlay: (video: ManagedVideo) => void }) {
  const { isRTL } = useLanguage();
  const title = isRTL ? video.title_ar || video.title : video.title || video.title_ar;
  const id = youtubeId(video.youtube_url);
  const thumbnail = video.thumbnail || (id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : null);
  return <Card className="ai-card group overflow-hidden h-full">
    <button type="button" className="w-full h-full text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg" aria-label={`${isRTL ? 'تشغيل:' : 'Play:'} ${title}`} onClick={() => onPlay(video)}>
      <div className="relative aspect-video bg-muted overflow-hidden">
        {thumbnail ? <img src={thumbnail} alt={title} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform" /> : <div className="h-full flex items-center justify-center"><Video className="h-14 w-14 text-muted-foreground" /></div>}
        <div className="absolute inset-0 bg-black/30 flex items-center justify-center"><span className="rounded-full p-3 bg-primary text-primary-foreground"><Play className="h-6 w-6" fill="currentColor" /></span></div>
        {video.duration && <Badge className="absolute bottom-2 start-2 bg-black/80 text-white"><Clock className="h-3 w-3 me-1" />{video.duration}</Badge>}
      </div>
      <CardContent className="p-4 space-y-2"><Badge variant="secondary">{video.source === 'channel' ? (isRTL ? 'من القناة' : 'From the channel') : video.category}</Badge><h3 className="font-semibold line-clamp-2 group-hover:text-primary">{title}</h3><p className="text-sm text-muted-foreground line-clamp-2">{isRTL ? video.description_ar || video.description : video.description || video.description_ar}</p><p className="text-xs text-muted-foreground">{video.author}</p></CardContent>
    </button>
  </Card>;
}