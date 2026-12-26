import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { handlePlayback } from './handler.ts';

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  const headers = { ...corsHeaders, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
  const url = Deno.env.get('SUPABASE_URL');
  const anon = Deno.env.get('SUPABASE_ANON_KEY');
  const key = Deno.env.get('ADMIN_SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !anon || !key) return new Response(JSON.stringify({ error: 'Playback unavailable' }), { status: 503, headers });
  return handlePlayback(req, {
    lookup: async (id, authorization) => {
      // Caller-scoped RLS permits public published videos and staff-only drafts.
      const client = createClient(url, anon, { global: { headers: authorization ? { Authorization: authorization } : {} }, auth: { persistSession: false, autoRefreshToken: false } });
      const { data, error } = await client.from('videos').select('video_url').eq('id', id).maybeSingle();
      if (error) return null;
      return data;
    },
    sign: async path => {
      const admin = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
      const { data, error } = await admin.storage.from('video-uploads').createSignedUrl(path, 3600);
      if (error || !data?.signedUrl) throw new Error('Unable to sign video');
      return data.signedUrl;
    },
  }, headers);
});