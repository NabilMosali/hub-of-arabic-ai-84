import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction } from '@/components/ui/alert-dialog';
import { supabase } from '@/integrations/supabase/client';
import { useLanguage } from '@/contexts/LanguageContext';
import { useVideos } from '@/hooks/useVideos';
import { toast } from 'sonner';
import { Plus, Edit, Trash2, Video, Loader2, Play, Upload } from 'lucide-react';
import VideoPlayer from '@/components/common/VideoPlayer';
import { ManagedVideo, emptyVideoForm, videoFormSchema, validateVideoFile, MAX_THUMBNAIL_BYTES, VIDEO_TYPES, canPlayVideo } from '@/lib/video';

type Form = typeof emptyVideoForm;
const VideosManager = () => {
  const { isRTL } = useLanguage();
  const text = (ar: string, en: string) => isRTL ? ar : en;
  const queryClient = useQueryClient();
  const { videos, loading, error, refetch } = useVideos(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<ManagedVideo | null>(null);
  const [form, setForm] = useState<Form>({ ...emptyVideoForm });
  const [source, setSource] = useState<'upload' | 'youtube'>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [image, setImage] = useState<File | null>(null);
  const [formError, setFormError] = useState('');
  const [selected, setSelected] = useState<ManagedVideo | null>(null);
  const [deleting, setDeleting] = useState<ManagedVideo | null>(null);
  const field = (key: keyof Form, value: string | boolean) => setForm(current => ({ ...current, [key]: value }));
  const reset = (video?: ManagedVideo) => {
    setEditing(video || null); setFile(null); setImage(null); setFormError('');
    setSource(video?.youtube_url ? 'youtube' : 'upload');
    setForm(video ? { title: video.title, title_ar: video.title_ar, description: video.description, description_ar: video.description_ar, category: video.category, duration: video.duration, author: video.author, youtube_url: video.youtube_url || '', thumbnail: video.thumbnail || '', video_url: video.video_url || '', featured: video.featured, published: video.published } : { ...emptyVideoForm });
    setOpen(true);
  };
  const invalidate = async () => { await queryClient.invalidateQueries({ queryKey: ['videos'] }); await queryClient.invalidateQueries({ queryKey: ['video-playback'] }); };
  const save = useMutation({
    mutationFn: async () => {
      if (source === 'upload' && file) { const message = validateVideoFile(file); if (message) throw new Error(message); }
      if (image && (!['image/jpeg', 'image/png', 'image/webp'].includes(image.type) || image.size <= 0 || image.size > MAX_THUMBNAIL_BYTES)) throw new Error('اختر صورة JPG أو PNG أو WebP حتى 10 ميجابايت.');
      const path = file && source === 'upload' ? `${crypto.randomUUID()}.${VIDEO_TYPES[file.type]}` : null;
      const payload = videoFormSchema.parse({ ...form, video_url: source === 'upload' ? path ? `video-uploads/${path}` : form.video_url : '', youtube_url: source === 'youtube' ? form.youtube_url.trim() : '' });
      const uploaded: { bucket: string; path: string }[] = [];
      try {
        if (path && file) {
          const result = await supabase.storage.from('video-uploads').upload(path, file, { contentType: file.type, upsert: false });
          if (result.error) throw result.error;
          uploaded.push({ bucket: 'video-uploads', path });
        }
        if (image) {
          const extensions: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
          const imagePath = `videos/${crypto.randomUUID()}.${extensions[image.type]}`;
          const result = await supabase.storage.from('admin-uploads').upload(imagePath, image, { contentType: image.type, upsert: false });
          if (result.error) throw result.error;
          uploaded.push({ bucket: 'admin-uploads', path: imagePath });
          payload.thumbnail = supabase.storage.from('admin-uploads').getPublicUrl(imagePath).data.publicUrl;
        }
        const values = { ...payload, title: payload.title || payload.title_ar, description: payload.description || payload.description_ar, video_url: payload.video_url || null, youtube_url: payload.youtube_url || null, thumbnail: payload.thumbnail || null };
        const result = editing ? await supabase.from('videos').update(values).eq('id', editing.id).select('id').single() : await supabase.from('videos').insert(values).select('id').single();
        if (result.error) throw result.error;
      } catch (failure) {
        await Promise.all(uploaded.map(async item => { const result = await supabase.storage.from(item.bucket).remove([item.path]); if (result.error) console.error('Upload cleanup failed', result.error.message); }));
        throw failure;
      }
    },
    onSuccess: async () => { setOpen(false); setFile(null); setImage(null); toast.success(text('تم حفظ الفيديو بنجاح', 'Video saved')); await invalidate(); },
    onError: (failure: any) => { setFormError(failure.issues?.[0]?.message || failure.message || text('تعذر حفظ الفيديو.', 'Unable to save video.')); },
  });
  const remove = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from('videos').delete().eq('id', id).select('id').single(); if (error) throw error; },
    onSuccess: async () => { setDeleting(null); toast.success(text('تم حذف الفيديو من الموقع', 'Video removed from the site')); await invalidate(); },
    onError: () => toast.error(text('تعذر حذف الفيديو', 'Unable to delete video')),
  });
  return <Card dir={isRTL ? 'rtl' : 'ltr'}>
    <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3"><CardTitle className="flex items-center gap-2"><Video className="h-5 w-5" />{text('إدارة الفيديوهات', 'Manage videos')} ({videos.length})</CardTitle><Button onClick={() => reset()}><Plus className="h-4 w-4" />{text('إضافة فيديو', 'Add video')}</Button></CardHeader>
    <CardContent><p className="text-sm text-muted-foreground mb-5">{text('أضف ملف فيديو وصورته ووصفه. الفيديوهات المنشورة تظهر في الموقع، والمميزة تتقدم في الرئيسية. فيديوهات القناة تُحدَّث تلقائيًا وتُدار من يوتيوب.', 'Upload a video, thumbnail and description. Published videos appear on the site; featured videos get priority on home. Channel videos update automatically and are managed on YouTube.')}</p>
      {loading ? <Loader2 className="animate-spin mx-auto" aria-label={text('تحميل الفيديوهات', 'Loading videos')} /> : error ? <div role="alert"><p>{text('تعذر تحميل الفيديوهات.', 'Unable to load videos.')}</p><Button onClick={refetch}>{text('إعادة المحاولة', 'Retry')}</Button></div> : videos.length === 0 ? <p className="py-8 text-center text-muted-foreground">{text('لا توجد فيديوهات مضافة يدويًا.', 'No manually added videos.')}</p> : <div className="space-y-3">{videos.map(video => <div key={video.id} className="border rounded-xl p-4 flex flex-col sm:flex-row gap-4 items-start sm:items-center">
        {video.thumbnail && <img src={video.thumbnail} alt="" className="w-24 aspect-video object-cover rounded-lg" />}
        <div className="flex-1 min-w-0"><h3 className="font-semibold break-words">{isRTL ? video.title_ar : video.title}</h3><p className="text-sm text-muted-foreground line-clamp-2">{video.description_ar}</p><div className="flex flex-wrap gap-2 mt-2"><Badge variant={video.published ? 'default' : 'secondary'}>{video.published ? text('منشور', 'Published') : text('مخفي', 'Hidden')}</Badge>{video.featured && <Badge variant="outline">{text('مميز في الرئيسية', 'Featured on home')}</Badge>}{!canPlayVideo(video) && <Badge variant="destructive">{text('رابط غير صالح؛ عدّل الفيديو', 'Invalid source; edit video')}</Badge>}</div></div>
        <div className="flex gap-2"><Button size="icon" variant="outline" disabled={!canPlayVideo(video)} aria-label={text(`معاينة ${video.title_ar}`, `Preview ${video.title}`)} onClick={() => setSelected(video)}><Play className="h-4 w-4" /></Button><Button size="icon" variant="outline" aria-label={text(`تعديل ${video.title_ar}`, `Edit ${video.title}`)} onClick={() => reset(video)}><Edit className="h-4 w-4" /></Button><Button size="icon" variant="destructive" aria-label={text(`حذف ${video.title_ar}`, `Delete ${video.title}`)} onClick={() => setDeleting(video)}><Trash2 className="h-4 w-4" /></Button></div>
      </div>)}</div>}
    </CardContent>
    <Dialog open={open} onOpenChange={value => { if (!save.isPending) setOpen(value); }}><DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" dir={isRTL ? 'rtl' : 'ltr'}><DialogHeader><DialogTitle>{editing ? text('تعديل الفيديو', 'Edit video') : text('إضافة فيديو جديد', 'Add new video')}</DialogTitle><DialogDescription>{text('رفع MP4 أو WebM أو OGG حتى 50 ميجابايت. الصورة حتى 10 ميجابايت. يتولى الموقع التشغيل مباشرة.', 'Upload MP4, WebM or OGG up to 50 MB and a thumbnail up to 10 MB. Uploaded files play on the site.')}</DialogDescription></DialogHeader>
      <form className="space-y-4" onSubmit={event => { event.preventDefault(); setFormError(''); save.mutate(); }}>
        <fieldset disabled={save.isPending} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4"><div><Label htmlFor="video-title-ar">{text('العنوان (عربي)', 'Arabic title')}</Label><Input id="video-title-ar" value={form.title_ar} onChange={e => field('title_ar', e.target.value)} required /></div><div><Label htmlFor="video-title">{text('العنوان (إنجليزي، اختياري)', 'English title (optional)')}</Label><Input id="video-title" value={form.title} onChange={e => field('title', e.target.value)} /></div></div>
          <div><Label htmlFor="video-description-ar">{text('الوصف (عربي)', 'Arabic description')}</Label><Textarea id="video-description-ar" value={form.description_ar} onChange={e => field('description_ar', e.target.value)} required /></div>
          <div><Label htmlFor="video-description">{text('الوصف (إنجليزي، اختياري)', 'English description (optional)')}</Label><Textarea id="video-description" value={form.description} onChange={e => field('description', e.target.value)} /></div>
          <div className="grid sm:grid-cols-3 gap-4">{(['category', 'duration', 'author'] as const).map((key, i) => <div key={key}><Label htmlFor={`video-${key}`}>{[text('التصنيف', 'Category'), text('المدة (اختياري)', 'Duration (optional)'), text('الكاتب', 'Author')][i]}</Label><Input id={`video-${key}`} value={form[key]} onChange={e => field(key, e.target.value)} required={key === 'category'} /></div>)}</div>
          <div className="flex flex-wrap gap-2"><Button type="button" variant={source === 'upload' ? 'default' : 'outline'} onClick={() => setSource('upload')}><Upload className="h-4 w-4" />{text('رفع فيديو من الجهاز', 'Upload video')}</Button><Button type="button" variant={source === 'youtube' ? 'default' : 'outline'} onClick={() => setSource('youtube')}>{text('رابط يوتيوب يدوي', 'Manual YouTube link')}</Button></div>
          {source === 'upload' ? <div><Label htmlFor="video-file">{text('ملف الفيديو', 'Video file')}</Label><Input key={`${editing?.id || 'new'}-${open}`} id="video-file" type="file" accept="video/mp4,video/webm,video/ogg" onChange={e => setFile(e.target.files?.[0] || null)} />{file ? <p className="text-sm mt-2 break-all">{file.name}</p> : form.video_url && <p className="text-sm text-muted-foreground mt-2">{text('الملف الحالي محفوظ؛ اترك الحقل فارغًا للاحتفاظ به.', 'Current video is saved; leave empty to retain it.')}</p>}</div> : <div><Label htmlFor="video-youtube">{text('رابط فيديو يوتيوب', 'YouTube video URL')}</Label><Input id="video-youtube" dir="ltr" type="url" value={form.youtube_url} onChange={e => field('youtube_url', e.target.value)} required /></div>}
          <div><Label htmlFor="video-thumbnail-file">{text('رفع صورة الفيديو', 'Upload thumbnail')}</Label><Input id="video-thumbnail-file" type="file" accept="image/jpeg,image/png,image/webp" onChange={e => setImage(e.target.files?.[0] || null)} />{form.thumbnail && !image && <img src={form.thumbnail} alt={text('الصورة الحالية', 'Current thumbnail')} className="h-24 rounded object-cover mt-2" />}</div>
          <div><Label htmlFor="video-thumbnail">{text('أو رابط الصورة (اختياري)', 'Or thumbnail URL (optional)')}</Label><Input id="video-thumbnail" type="url" dir="ltr" value={form.thumbnail} onChange={e => field('thumbnail', e.target.value)} /></div>
          <div className="flex flex-wrap gap-6"><div className="flex items-center gap-2"><Switch id="video-published" checked={form.published} onCheckedChange={v => field('published', v)} /><Label htmlFor="video-published">{text('منشور في الموقع', 'Published on the site')}</Label></div><div className="flex items-center gap-2"><Switch id="video-featured" checked={form.featured} onCheckedChange={v => field('featured', v)} /><Label htmlFor="video-featured">{text('مميز في الرئيسية', 'Featured on home')}</Label></div></div>
          {formError && <p role="alert" className="text-sm text-destructive break-words">{formError}</p>}
          <div className="flex gap-2 justify-end"><Button type="button" variant="outline" onClick={() => setOpen(false)}>{text('إلغاء', 'Cancel')}</Button><Button type="submit">{save.isPending && <Loader2 className="h-4 w-4 animate-spin" />}{save.isPending ? text('جارٍ رفع الملفات والحفظ...', 'Uploading and saving...') : text('حفظ الفيديو', 'Save video')}</Button></div>
        </fieldset>
      </form>
    </DialogContent></Dialog>
    <AlertDialog open={!!deleting} onOpenChange={value => { if (!value && !remove.isPending) setDeleting(null); }}><AlertDialogContent dir={isRTL ? 'rtl' : 'ltr'}><AlertDialogHeader><AlertDialogTitle>{text('حذف الفيديو؟', 'Delete video?')}</AlertDialogTitle><AlertDialogDescription>{text('سيُحذف هذا الفيديو من صفحة الفيديوهات والرئيسية. لا تُحذف ملفاتك الأصلية أو فيديوهات قناتك.', 'This removes the video from the videos page and home, not original files or channel uploads.')} {deleting?.title_ar}</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel disabled={remove.isPending}>{text('إلغاء', 'Cancel')}</AlertDialogCancel><AlertDialogAction disabled={remove.isPending} onClick={event => { event.preventDefault(); if (deleting) remove.mutate(deleting.id); }}>{remove.isPending ? text('جارٍ الحذف...', 'Deleting...') : text('تأكيد الحذف', 'Confirm deletion')}</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
    <VideoPlayer video={selected} onClose={() => setSelected(null)} />
  </Card>;
};
export default VideosManager;
