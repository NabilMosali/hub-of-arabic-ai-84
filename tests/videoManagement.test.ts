import { describe, expect, test } from 'bun:test';
import { youtubeId, validateVideoFile, MAX_VIDEO_BYTES, mergeVideos, videoFormSchema, emptyVideoForm, ManagedVideo, VIDEO_REFRESH_MS } from '../src/lib/video';
import { handlePlayback } from '../supabase/functions/video-playback/handler';

const id = '33333333-3333-4333-8333-333333333333';
const video: ManagedVideo = { ...emptyVideoForm, id, title_ar: 'فيديو تعليمي', title: 'Lesson', description_ar: 'وصف محفوظ', description: 'Saved description', published: true, video_url: `video-uploads/${id}.mp4`, thumbnail: null, youtube_url: null, created_at: '2026-12-17', views: null, likes: null };
describe('Video management and automatic feed', () => {
  test('supports Shorts links for in-site YouTube playback', () => expect(youtubeId('https://www.youtube.com/shorts/VelHZiIF8ss')).toBe('VelHZiIF8ss'));
  test('rejects placeholder and deceptive YouTube URLs', () => { expect(youtubeId('https://youtube.com/watch?v=example1')).toBeNull(); expect(youtubeId('https://youtube.com.evil.test/watch?v=VelHZiIF8ss')).toBeNull(); });
  test('allows uploaded video with Arabic description and optional English fields', () => expect(videoFormSchema.safeParse({ ...emptyVideoForm, title_ar: 'درس جديد', description_ar: 'وصف الفيديو', video_url: video.video_url }).success).toBe(true));
  test('requires a playable source', () => expect(videoFormSchema.safeParse({ ...emptyVideoForm, title_ar: 'درس جديد', description_ar: 'وصف' }).success).toBe(false));
  test('rejects ambiguous upload plus YouTube source', () => expect(videoFormSchema.safeParse({ ...video, youtube_url: 'https://www.youtube.com/watch?v=VelHZiIF8ss' }).success).toBe(false));
  test('keeps hidden manual videos off public lists', () => expect(mergeVideos([{ ...video, published: false }], [])).toEqual([]));
  test('combines new channel uploads with manual videos without duplication', () => {
    const linked = { ...video, video_url: null, youtube_url: 'https://www.youtube.com/watch?v=VelHZiIF8ss' };
    expect(mergeVideos([linked], [{ ...linked, id: 'VelHZiIF8ss' }])).toHaveLength(1);
    expect(mergeVideos([video], [{ ...linked, id: 'VelHZiIF8ss', created_at: '2026-12-26' }]).map(v => v.source)).toEqual(['channel', 'manual']);
  });
  test('refreshes channel videos every five minutes while open', () => expect(VIDEO_REFRESH_MS).toBe(300000));
  test('rejects unsupported or oversized uploads', () => { expect(validateVideoFile({ type: 'text/html', size: 10 })).not.toBeNull(); expect(validateVideoFile({ type: 'video/mp4', size: MAX_VIDEO_BYTES + 1 })).not.toBeNull(); expect(validateVideoFile({ type: 'video/mp4', size: 1000 })).toBeNull(); });
});

const request = (body: unknown, token?: string) => new Request('https://local.test/video-playback', { method: 'POST', headers: token ? { Authorization: token } : {}, body: JSON.stringify(body) });
describe('Private video playback authorization', () => {
  test('signs only a video visible through caller-scoped lookup', async () => {
    let signed = '';
    const response = await handlePlayback(request({ videoId: id }), { lookup: async () => ({ video_url: video.video_url! }), sign: async path => { signed = path; return 'https://storage.test/signed'; } }, {});
    expect(response.status).toBe(200); expect(signed).toBe(`${id}.mp4`);
  });
  test('never signs hidden or missing rows denied by RLS', async () => {
    let signed = false;
    const response = await handlePlayback(request({ videoId: id }), { lookup: async () => null, sign: async () => { signed = true; return ''; } }, {});
    expect(response.status).toBe(404); expect(signed).toBe(false);
  });
  test('passes caller authentication to the authorized lookup for staff draft previews', async () => {
    let caller: string | null = null;
    const response = await handlePlayback(request({ videoId: id }, 'Bearer test-token'), { lookup: async (_, token) => { caller = token; return { video_url: video.video_url! }; }, sign: async () => 'https://storage.test/signed' }, {});
    expect(caller).toBe('Bearer test-token'); expect(response.status).toBe(200);
  });
  test('rejects arbitrary storage paths even if a row is malformed', async () => {
    let signed = false;
    const response = await handlePlayback(request({ videoId: id }), { lookup: async () => ({ video_url: 'private-documents/secret.pdf' }), sign: async () => { signed = true; return ''; } }, {});
    expect(response.status).toBe(400); expect(signed).toBe(false);
  });
  test('rejects client-supplied paths without a valid row ID', async () => expect((await handlePlayback(request({ path: 'video-uploads/secret.mp4' }), { lookup: async () => null, sign: async () => '' }, {})).status).toBe(400));
  test('reports signing errors without returning private data', async () => expect((await handlePlayback(request({ videoId: id }), { lookup: async () => ({ video_url: video.video_url! }), sign: async () => { throw new Error('secret'); } }, {})).status).toBe(503));
});