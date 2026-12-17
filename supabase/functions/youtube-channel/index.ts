import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { CHANNEL_ID, CHANNEL_URL, parseChannelFeed } from './feed.ts';

let cached: ReturnType<typeof parseChannelFeed> | null = null;
let expires = 0;
let pending: Promise<ReturnType<typeof parseChannelFeed>> | null = null;

async function loadVideos() {
  if (cached && Date.now() < expires) return cached;
  if (!pending) pending = (async () => {
    const response = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`, { signal: AbortSignal.timeout(15000) });
    if (!response.ok) throw new Error(`YouTube returned ${response.status}`);
    cached = parseChannelFeed(await response.text());
    expires = Date.now() + 5 * 60 * 1000;
    return cached;
  })().finally(() => { pending = null; });
  return pending;
}

// Public, read-only endpoint for one fixed channel; no secrets or visitor data.
Deno.serve(async (req) => {
  const headers = { ...corsHeaders, 'Content-Type': 'application/json' };
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'GET' && req.method !== 'POST') return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405, headers });
  try {
    const videos = await loadVideos();
    return new Response(JSON.stringify({ videos, channel_url: CHANNEL_URL }), { headers });
  } catch (error) {
    console.error('YouTube channel feed unavailable:', error instanceof Error ? error.message : 'Unknown error');
    return new Response(JSON.stringify({ error: 'Channel videos are temporarily unavailable' }), { status: 502, headers });
  }
});