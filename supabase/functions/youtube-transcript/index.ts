const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

function extractVideoId(url: string): string | null {
  const m = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/|youtube\.com\/embed\/)([\w-]{11})/);
  return m ? m[1] : (url.length === 11 ? url : null);
}

async function fetchTranscript(videoId: string, lang = 'ar'): Promise<string> {
  // Try the legacy timedtext endpoint with multiple languages
  const langs = [lang, 'en', 'ar'];
  for (const l of langs) {
    const url = `https://www.youtube.com/api/timedtext?lang=${l}&v=${videoId}`;
    const r = await fetch(url);
    const xml = await r.text();
    if (xml && xml.includes('<text')) {
      const matches = [...xml.matchAll(/<text[^>]*>([^<]*)<\/text>/g)];
      if (matches.length) {
        return matches.map(m => m[1]
          .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
          .replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/\n/g, ' ')
        ).join(' ');
      }
    }
  }
  // Fallback: scrape watch page for captionTracks
  const watch = await fetch(`https://www.youtube.com/watch?v=${videoId}`, {
    headers: { 'User-Agent': 'Mozilla/5.0', 'Accept-Language': 'en' }
  });
  const html = await watch.text();
  const tracksMatch = html.match(/"captionTracks":(\[[^\]]+\])/);
  if (tracksMatch) {
    try {
      const tracks = JSON.parse(tracksMatch[1].replace(/\\u0026/g, '&'));
      const track = tracks.find((t: any) => t.languageCode === lang) || tracks[0];
      if (track?.baseUrl) {
        const r = await fetch(track.baseUrl);
        const xml = await r.text();
        const matches = [...xml.matchAll(/<text[^>]*>([^<]*)<\/text>/g)];
        return matches.map(m => m[1]
          .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
          .replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/\n/g, ' ')
        ).join(' ');
      }
    } catch { /* ignore */ }
  }
  throw new Error('No transcript available for this video');
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  try {
    const { url, action = 'transcript', language = 'ar' } = await req.json();
    const videoId = extractVideoId(url || '');
    if (!videoId) throw new Error('Invalid YouTube URL');

    const transcript = await fetchTranscript(videoId, language);

    let summary = '';
    if (action === 'summary' || action === 'translate') {
      const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
      if (!LOVABLE_API_KEY) throw new Error('LOVABLE_API_KEY missing');
      const prompt = action === 'translate'
        ? `Translate the following transcript to ${language === 'ar' ? 'Arabic' : 'English'}. Keep meaning intact.\n\n${transcript.slice(0, 12000)}`
        : `${language === 'ar' ? 'لخّص النص التالي بالعربية في نقاط واضحة مع أهم الأفكار:' : 'Summarize the following in clear bullet points with key insights:'}\n\n${transcript.slice(0, 12000)}`;
      const r = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${LOVABLE_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'google/gemini-2.5-flash',
          messages: [{ role: 'user', content: prompt }],
        }),
      });
      const j = await r.json();
      summary = j.choices?.[0]?.message?.content || '';
    }

    return new Response(JSON.stringify({ transcript, summary, videoId }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Unknown error';
    return new Response(JSON.stringify({ error: msg }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
