import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { useVideos } from '@/hooks/useVideos';
import { Button } from '@/components/ui/button';
import { ArrowRight, Video, Loader2 } from 'lucide-react';
import ManagedVideoCard from '@/components/common/ManagedVideoCard';
import VideoPlayer from '@/components/common/VideoPlayer';
import { ManagedVideo } from '@/lib/video';

export default function VideoShowcase() {
  const { isRTL } = useLanguage();
  const { videos, loading, error, refetch } = useVideos();
  const [selected, setSelected] = useState<ManagedVideo | null>(null);
  const featured = [...videos].sort((a, b) => Number(b.featured) - Number(a.featured)).slice(0, 4);
  return <section className="py-16 border-y border-border/50 bg-muted/20" aria-label={isRTL ? 'فيديوهاتنا في الرئيسية' : 'Home videos'}><div className="container mx-auto px-4"><div className="text-center mb-8"><div className="flex items-center justify-center gap-3 mb-4"><Video className="h-8 w-8 text-primary" /><h2 className="heading-lg">{isRTL ? 'شاهد وتعلّم معنا' : 'Watch and learn with us'}</h2></div><p className="text-muted-foreground">{isRTL ? 'فيديوهات تعليمية من الموقع وقناتنا على يوتيوب، تُحدَّث تلقائيًا.' : 'Educational videos from the site and our YouTube channel, automatically updated.'}</p></div>
    {loading && !featured.length ? <Loader2 className="animate-spin mx-auto mb-6" aria-label={isRTL ? 'تحميل الفيديوهات' : 'Loading videos'} /> : featured.length ? <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">{featured.map(video => <ManagedVideoCard key={video.id} video={video} onPlay={setSelected} />)}</div> : <p className="text-center text-muted-foreground mb-6">{isRTL ? 'الفيديوهات المنشورة ستظهر هنا.' : 'Published videos will appear here.'}</p>}
    {error && <div className="text-center mb-5"><Button variant="outline" onClick={refetch}>{isRTL ? 'إعادة تحميل الفيديوهات' : 'Reload videos'}</Button></div>}<div className="text-center"><Button asChild><Link to="/videos">{isRTL ? 'مشاهدة جميع الفيديوهات' : 'View all videos'}<ArrowRight className="h-4 w-4 rtl:rotate-180" /></Link></Button></div><VideoPlayer video={selected} onClose={() => setSelected(null)} /></div></section>;
}
