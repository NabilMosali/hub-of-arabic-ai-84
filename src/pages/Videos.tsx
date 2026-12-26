import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { useVideos } from '@/hooks/useVideos';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Video, Filter, ExternalLink, Loader2, RefreshCw } from 'lucide-react';
import { ManagedVideo, CHANNEL_URL } from '@/lib/video';
import ManagedVideoCard from '@/components/common/ManagedVideoCard';
import VideoPlayer from '@/components/common/VideoPlayer';

export default function Videos() {
  const { isRTL } = useLanguage();
  const { videos, loading, error, refetch } = useVideos();
  const [params, setParams] = useSearchParams();
  const category = params.get('category') || 'all';
  const [selected, setSelected] = useState<ManagedVideo | null>(null);
  const categories = [{ id: 'all', label: isRTL ? 'جميع الفيديوهات' : 'All videos' }, { id: 'channel', label: isRTL ? 'من القناة' : 'From the channel' }, { id: 'manual', label: isRTL ? 'فيديوهات الموقع' : 'Site videos' }];
  const filtered = videos.filter(video => category === 'all' || video.source === category);
  return <div className="min-h-screen bg-background">
    <section className="relative py-20 md:py-28 overflow-hidden"><div className="absolute inset-0 bg-gradient-to-br from-red-500/20 via-orange-500/10 to-yellow-500/20" /><div className="container mx-auto px-4 relative z-10"><div className="text-center max-w-4xl mx-auto"><div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-full px-4 py-2 mb-6"><Video className="h-5 w-5 text-primary" /><span>{isRTL ? 'مركز الفيديوهات' : 'Video Hub'}</span></div><h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6"><span className="gradient-text">{isRTL ? 'مركز فيديوهات' : 'AI Video'}</span><br />{isRTL ? 'الذكاء الاصطناعي' : 'Learning Center'}</h1><p className="text-lg text-muted-foreground">{isRTL ? 'فيديوهاتنا التعليمية وأحدث منشورات القناة، مع المشاهدة داخل الموقع.' : 'Our educational videos and the latest channel uploads, with in-site playback.'}</p><Button asChild className="mt-6"><a href={CHANNEL_URL} target="_blank" rel="noopener noreferrer"><ExternalLink className="h-4 w-4" />{isRTL ? 'زيارة قناتي على يوتيوب' : 'Visit my YouTube channel'}</a></Button></div></div></section>
    <section className="py-6 border-b border-border/50 sticky top-16 bg-background/95 backdrop-blur-sm z-40"><div className="container mx-auto px-4"><div className="flex items-center gap-2 mb-3"><Filter className="h-5 w-5" />{isRTL ? 'فلترة حسب:' : 'Filter by:'}</div><div className="flex flex-wrap gap-2">{categories.map(item => <Button key={item.id} variant={category === item.id ? 'default' : 'outline'} size="sm" onClick={() => setParams(current => { const next = new URLSearchParams(current); if (item.id === 'all') next.delete('category'); else next.set('category', item.id); return next; })}>{item.label}</Button>)}</div></div></section>
    <section className="py-12"><div className="container mx-auto px-4"><div className="flex items-center justify-between gap-4 mb-5"><h2 className="text-2xl md:text-3xl font-bold">{isRTL ? 'أحدث الفيديوهات' : 'Latest videos'}</h2><Badge variant="secondary">{filtered.length} {isRTL ? 'فيديو' : 'videos'}</Badge></div><p className="text-sm text-muted-foreground mb-6">{isRTL ? 'تُجلب أحدث فيديوهات القناة تلقائيًا ويُفحص التحديث كل 5 دقائق أثناء فتح الصفحة. الأرشيف الكامل متاح على يوتيوب.' : 'Latest channel uploads load automatically and refresh every 5 minutes while the page is open. The full archive is available on YouTube.'}</p>
      {error && <div role="alert" className="border rounded-lg p-4 mb-6 flex flex-wrap gap-3 items-center"><p className="text-sm flex-1">{isRTL ? 'تعذر تحميل أحد مصادر الفيديوهات؛ نعرض ما هو متاح.' : 'One video source is unavailable; showing available videos.'}</p><Button variant="outline" onClick={refetch}><RefreshCw className="h-4 w-4" />{isRTL ? 'إعادة المحاولة' : 'Retry'}</Button></div>}
      {loading && videos.length === 0 ? <div className="py-12 text-center"><Loader2 className="h-8 w-8 mx-auto animate-spin mb-3" /><p>{isRTL ? 'جاري تحميل الفيديوهات...' : 'Loading videos...'}</p></div> : filtered.length ? <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">{filtered.map(video => <ManagedVideoCard key={video.id} video={video} onPlay={setSelected} />)}</div> : <p className="text-center text-muted-foreground py-16">{isRTL ? 'لا توجد فيديوهات منشورة في هذا القسم.' : 'No published videos in this section.'}</p>}
    </div></section><VideoPlayer video={selected} onClose={() => setSelected(null)} />
  </div>;
}
