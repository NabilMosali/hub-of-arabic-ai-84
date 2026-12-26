import { z } from 'zod';

export const MAX_VIDEO_BYTES = 50 * 1024 * 1024;
export const MAX_THUMBNAIL_BYTES = 10 * 1024 * 1024;
export const VIDEO_TYPES: Record<string, string> = { 'video/mp4': 'mp4', 'video/webm': 'webm', 'video/ogg': 'ogg' };
export const CHANNEL_URL = 'https://www.youtube.com/@NabilMosali4AI';
export const VIDEO_REFRESH_MS = 5 * 60 * 1000;

export interface ManagedVideo {
  id: string; title: string; title_ar: string; description: string; description_ar: string;
  duration: string; category: string; author: string; thumbnail: string | null;
  youtube_url: string | null; video_url?: string | null; featured: boolean; published: boolean;
  created_at: string; views: string | null; likes: string | null; source?: 'manual' | 'channel';
}

export function youtubeId(value: string | null | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:') return null;
    const host = url.hostname.toLowerCase();
    let id: string | null = null;
    if (host === 'youtu.be') id = url.pathname.split('/')[1];
    if (['youtube.com', 'www.youtube.com', 'm.youtube.com', 'www.youtube-nocookie.com'].includes(host)) {
      id = url.pathname === '/watch' ? url.searchParams.get('v') : /^\/(shorts|embed|live)\//.test(url.pathname) ? url.pathname.split('/')[2] : null;
    }
    return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
  } catch { return null; }
}

export const isUploadedVideo = (path: string | null | undefined) => !!path && /^video-uploads\/[0-9a-f-]{36}\.(mp4|webm|ogg)$/.test(path);
export const canPlayVideo = (video: Pick<ManagedVideo, 'video_url' | 'youtube_url'>) => isUploadedVideo(video.video_url) || !!youtubeId(video.youtube_url);
export function validateVideoFile(file: Pick<File, 'type' | 'size'>): string | null {
  if (!VIDEO_TYPES[file.type]) return 'اختر فيديو MP4 أو WebM أو OGG.';
  if (file.size <= 0 || file.size > MAX_VIDEO_BYTES) return 'حجم الفيديو يجب أن يكون بين 1 بايت و50 ميجابايت.';
  return null;
}
export function mergeVideos(manual: ManagedVideo[], channel: ManagedVideo[]): ManagedVideo[] {
  const manualIds = new Set(manual.map(v => youtubeId(v.youtube_url)).filter(Boolean));
  return [...manual.filter(v => v.published && canPlayVideo(v)).map(v => ({ ...v, source: 'manual' as const })),
    ...channel.filter(v => !manualIds.has(youtubeId(v.youtube_url)) && canPlayVideo(v)).map(v => ({ ...v, id: `channel-${v.id}`, published: true, source: 'channel' as const }))]
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export const videoFormSchema = z.object({
  title_ar: z.string().trim().min(2, 'أدخل عنوانًا عربيًا من حرفين على الأقل.').max(200),
  title: z.string().trim().max(200),
  description_ar: z.string().trim().min(1, 'أدخل وصف الفيديو.').max(5000),
  description: z.string().trim().max(5000),
  category: z.string().trim().min(1, 'أدخل تصنيف الفيديو.').max(100),
  duration: z.string().trim().max(30), author: z.string().trim().max(100),
  youtube_url: z.string().refine(v => !v || !!youtubeId(v), 'أدخل رابط فيديو يوتيوب صحيحًا، بما في ذلك Shorts.'),
  thumbnail: z.string().refine(v => !v || /^https:\/\/[^\s]+$/.test(v), 'أدخل رابط صورة آمنًا.'),
  video_url: z.string().refine(v => !v || isUploadedVideo(v), 'ملف الفيديو غير صالح.'),
  featured: z.boolean(), published: z.boolean(),
}).refine(v => !!v.video_url !== !!v.youtube_url, { message: 'اختر ملف فيديو أو رابط يوتيوب، وليس كليهما.', path: ['video_url'] });
export const emptyVideoForm = { title: '', title_ar: '', description: '', description_ar: '', duration: '', category: 'تعليمي', author: 'نبيل موصلي', youtube_url: '', thumbnail: '', video_url: '', featured: false, published: false };