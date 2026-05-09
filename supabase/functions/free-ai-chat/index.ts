// Free AI Chat - streaming via Lovable AI Gateway
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Map UI model labels to gateway model ids
const MODEL_MAP: Record<string, string> = {
  chatgpt: 'openai/gpt-5-mini',
  gpt5: 'openai/gpt-5',
  gemini: 'google/gemini-2.5-flash',
  'gemini-pro': 'google/gemini-2.5-pro',
  deepseek: 'google/gemini-2.5-flash',
  claude: 'google/gemini-2.5-pro',
  grok: 'openai/gpt-5-mini',
  perplexity: 'google/gemini-2.5-flash',
  meta: 'google/gemini-2.5-flash',
  qwen: 'google/gemini-2.5-flash',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });

  try {
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) throw new Error('LOVABLE_API_KEY not configured');

    const { messages, model = 'chatgpt', system } = await req.json();
    if (!Array.isArray(messages) || messages.length === 0) {
      return new Response(JSON.stringify({ error: 'messages array is required' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const gatewayModel = MODEL_MAP[model] || MODEL_MAP.chatgpt;
    const sysMsg = system || 'You are a helpful, concise AI assistant. Reply in the user\'s language. If Arabic, reply in clear Modern Standard Arabic.';

    const upstream = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: gatewayModel,
        stream: true,
        messages: [{ role: 'system', content: sysMsg }, ...messages],
      }),
    });

    if (upstream.status === 429) {
      return new Response(JSON.stringify({ error: 'Rate limit. Try again shortly.' }), {
        status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    if (upstream.status === 402) {
      return new Response(JSON.stringify({ error: 'AI credits exhausted. Please add credits in Lovable Cloud.' }), {
        status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    if (!upstream.ok || !upstream.body) {
      const t = await upstream.text();
      return new Response(JSON.stringify({ error: `Upstream error: ${upstream.status} ${t}` }), {
        status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(upstream.body, {
      headers: {
        ...corsHeaders,
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
  } catch (e) {
    console.error('free-ai-chat error', e);
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
