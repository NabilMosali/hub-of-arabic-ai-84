export type PlaybackDeps = {
  lookup: (id: string, authorization: string | null) => Promise<{ video_url: string | null } | null>;
  sign: (path: string) => Promise<string>;
};
export async function handlePlayback(req: Request, deps: PlaybackDeps, headers: Record<string, string>) {
  const reply = (status: number, data: unknown) => new Response(JSON.stringify(data), { status, headers });
  if (req.method !== 'POST') return reply(405, { error: 'Method not allowed' });
  let body: { videoId?: unknown };
  try { body = await req.json(); } catch { return reply(400, { error: 'Invalid body' }); }
  if (!body || typeof body.videoId !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(body.videoId)) return reply(400, { error: 'Invalid videoId' });
  try {
    const video = await deps.lookup(body.videoId, req.headers.get('Authorization'));
    if (!video || !video.video_url) return reply(404, { error: 'Video not available' });
    if (!/^video-uploads\/[0-9a-f-]{36}\.(mp4|webm|ogg)$/.test(video.video_url)) return reply(400, { error: 'Invalid video path' });
    return reply(200, { url: await deps.sign(video.video_url.slice('video-uploads/'.length)) });
  } catch { return reply(503, { error: 'Playback temporarily unavailable' }); }
}