const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  try {
    const { text, target = 'ar', source = 'auto' } = await req.json();
    if (!text || typeof text !== 'string') throw new Error('text is required');
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) throw new Error('LOVABLE_API_KEY missing');

    // Chunk by ~6k chars to fit context comfortably
    const chunks: string[] = [];
    const max = 6000;
    let i = 0;
    while (i < text.length) {
      let end = Math.min(i + max, text.length);
      if (end < text.length) {
        const sp = text.lastIndexOf('\n', end);
        if (sp > i + 1000) end = sp;
      }
      chunks.push(text.slice(i, end));
      i = end;
    }

    const targetName = target === 'ar' ? 'Arabic' : target === 'en' ? 'English' : target;
    const out: string[] = [];
    for (const c of chunks) {
      const r = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${LOVABLE_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'google/gemini-2.5-flash',
          messages: [
            { role: 'system', content: `You are a professional translator. Translate the user's text to ${targetName}. Preserve formatting, line breaks, and meaning exactly. Output ONLY the translation, no commentary.` },
            { role: 'user', content: c },
          ],
        }),
      });
      const j = await r.json();
      out.push(j.choices?.[0]?.message?.content || '');
    }

    return new Response(JSON.stringify({ translation: out.join('\n\n'), chunks: chunks.length }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Unknown error';
    return new Response(JSON.stringify({ error: msg }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
