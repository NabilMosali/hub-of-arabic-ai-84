import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Loader2, ExternalLink } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import { ManagedVideo, youtubeId, isUploadedVideo } from '@/lib/video';

function UploadedPlayer({ video }: { video: ManagedVideo }) {
  const { isRTL } = useLanguage();
  const [failed, setFailed] = useState(false);
  const query = useQuery({
    queryKey: ['video-playback', video.id, video.video_url],
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke('video-playback', { body: { videoId: video.id } });
      if (error || !data?.url) throw error || new Error('Playback unavailable');
      return data.url as string;
    }, staleTime: 45 * 60 * 1000, retry: 1,
  });
  if (query.isPending) return <div className="aspect-video flex items-center justify-center"><Loader2 className="animate-spin" aria-label={isRTL ? 'تحميل المشغل' : 'Loading player'} /></div>;
  if (query.isError || failed) return <div className="p-8 text-center" role="alert"><p className="mb-4">{isRTL ? 'تعذر تشغيل الفيديو. جرّب مجددًا أو تحقق من صيغة الملف.' : 'Unable to play the video. Retry or check the file format.'}</p><Button onClick={() => { setFailed(false); void query.refetch(); }}>{isRTL ? 'إعادة المحاولة' : 'Retry'}</Button></div>;
  return <video key={query.data} src={query.data} poster={video.thumbnail || undefined} controls playsInline preload="metadata" className="w-full max-h-[65vh] bg-black aspect-video" aria-label={isRTL ? 'مشغل الفيديو' : 'Video player'} onError={() => setFailed(true)} />;
}

export default function VideoPlayer({ video, onClose }: { video: ManagedVideo | null; onClose: () => void }) {
  const { isRTL } = useLanguage();
  const id = youtubeId(video?.youtube_url);
  return <Dialog open={!!video} onOpenChange={open => { if (!open) onClose(); }}>
    <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto p-0">
      <DialogHeader className="p-5 pb-2"><DialogTitle className="pe-6">{video && (isRTL ? video.title_ar || video.title : video.title || video.title_ar)}</DialogTitle><DialogDescription>{isRTL ? 'مشاهدة الفيديو داخل الموقع' : 'Watch the video on this site'}</DialogDescription></DialogHeader>
      {video && (isUploadedVideo(video.video_url) ? <UploadedPlayer key={video.id} video={video} /> : id ? <iframe className="w-full aspect-video bg-black" title={video.title_ar || video.title} src={`https://www.youtube-nocookie.com/embed/${id}?playsinline=1&rel=0&origin=${encodeURIComponent(window.location.origin)}`} referrerPolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen /> : <p className="p-6" role="alert">{isRTL ? 'رابط هذا الفيديو غير صالح. حدّثه من لوحة التحكم.' : 'This video link is invalid. Update it in the dashboard.'}</p>)}
      {video && <div className="p-5 pt-2 space-y-3"><p className="whitespace-pre-line break-words text-muted-foreground">{isRTL ? video.description_ar || video.description : video.description || video.description_ar}</p>{id && <><p className="text-xs text-muted-foreground">{isRTL ? 'إذا منع يوتيوب التشغيل داخل الموقع، افتح الفيديو على يوتيوب.' : 'If YouTube blocks embedded playback, watch on YouTube.'}</p><Button variant="outline" onClick={() => window.open(`https://www.youtube.com/watch?v=${id}`, '_blank', 'noopener,noreferrer')}><ExternalLink className="h-4 w-4" />{isRTL ? 'فتح على يوتيوب' : 'Open on YouTube'}</Button></>}</div>}
    </DialogContent>
  </Dialog>;
}