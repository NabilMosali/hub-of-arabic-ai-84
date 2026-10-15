const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SYSTEM = `You are an expert web designer. Turn the user's description into ONE complete, self-contained, responsive HTML5 landing page.
Rules:
- Output ONLY raw HTML starting with <!DOCTYPE html>. No markdown fences, no explanations.
- All CSS inside a <style> tag. No external JS. Google Fonts link allowed.
- Use the requested language; for Arabic set <html dir="rtl" lang="ar"> and use an Arabic font (Cairo or Tajawal).
- Include: header/nav, hero with clear call to action, features/services, about, testimonials placeholder, contact section, footer.
- Use realistic but clearly placeholder contact details. Images: use https://picsum.photos/seed/<word>/800/500.
- Modern, distinctive design, good contrast, mobile-first.`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  try {
    const { description, style, language } = await req.json();
    if (!description || typeof description !== "string" || description.length < 10 || description.length > 3000) {
      return new Response(JSON.stringify({ error: "Description must be 10-3000 characters" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    const key = Deno.env.get("LOVABLE_API_KEY");
    if (!key) throw new Error("LOVABLE_API_KEY is not configured");

    const upstream = await fetch("https://ai.gateway.lovable.dev/v1/responses", {
      method: "POST",
      signal: req.signal,
      headers: { "Content-Type": "application/json", "Lovable-API-Key": key, Authorization: `Bearer ${key}`, "X-Lovable-AIG-SDK": "fetch" },
      body: JSON.stringify({
        model: "openai/gpt-6-astra",
        stream: true,
        store: false,
        reasoning: { effort: "low" },
        instructions: SYSTEM,
        input: `Language: ${language === "en" ? "English" : "Arabic"}\nStyle: ${style || "modern"}\nDescription:\n${description}`,
      }),
    });

    if (!upstream.ok || !upstream.body) {
      const t = await upstream.text();
      console.error("gateway", upstream.status, t);
      const msg = upstream.status === 429 ? "Rate limit, try again shortly" : upstream.status === 402 ? "AI credits exhausted" : "AI service error";
      return new Response(JSON.stringify({ error: msg }), { status: upstream.status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const decoder = new TextDecoder();
    const encoder = new TextEncoder();
    let buf = "";
    const stream = new ReadableStream({
      async start(controller) {
        const reader = upstream.body!.getReader();
        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            buf += decoder.decode(value, { stream: true });
            const lines = buf.split("\n");
            buf = lines.pop() || "";
            for (const line of lines) {
              if (!line.startsWith("data:")) continue;
              const d = line.slice(5).trim();
              if (!d || d === "[DONE]") continue;
              try {
                const ev = JSON.parse(d);
                if (ev.type === "response.output_text.delta" && ev.delta) controller.enqueue(encoder.encode(ev.delta));
              } catch { /* ignore */ }
            }
          }
        } catch (e) { console.error(e); }
        controller.close();
      },
    });
    const headers: Record<string, string> = { ...corsHeaders, "Content-Type": "text/plain; charset=utf-8" };
    const runId = upstream.headers.get("X-Lovable-AIG-Run-ID");
    if (runId) headers["X-Lovable-AIG-Run-ID"] = runId;
    return new Response(stream, { headers });
  } catch (e) {
    console.error(e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
