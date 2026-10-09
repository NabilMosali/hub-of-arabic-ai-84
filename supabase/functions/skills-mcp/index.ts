// Read-only proxy to the public skills-catalog MCP server (JSON-RPC over Streamable HTTP)
const MCP_URL = "https://skillium.online/mcp";
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const ALLOWED = new Set(["tools/list", "search_skills", "get_skill", "list_categories"]);

function parse(raw: string) {
  const out: any[] = [];
  for (const l of raw.split("\n")) {
    const t = l.trim();
    if (!t.startsWith("data:")) continue;
    try { out.push(JSON.parse(t.slice(5).trim())); } catch { /* skip */ }
  }
  if (!out.length) { try { out.push(JSON.parse(raw)); } catch { /* skip */ } }
  return out;
}

async function rpc(method: string, params?: unknown) {
  const h: Record<string, string> = { "Content-Type": "application/json", Accept: "application/json, text/event-stream" };
  const init = await fetch(MCP_URL, {
    method: "POST", headers: h, signal: AbortSignal.timeout(20000),
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-03-26", capabilities: {}, clientInfo: { name: "aihub-skills-page", version: "1.0" } } }),
  });
  if (!init.ok) throw new Error(`initialize failed (${init.status})`);
  await init.text();
  const sid = init.headers.get("mcp-session-id");
  if (sid) { h["mcp-session-id"] = sid; h["MCP-Protocol-Version"] = "2025-03-26"; }
  const r = await fetch(MCP_URL, {
    method: "POST", headers: h, signal: AbortSignal.timeout(30000),
    body: JSON.stringify({ jsonrpc: "2.0", id: 2, method, ...(params ? { params } : {}) }),
  });
  const msgs = parse(await r.text());
  const ok = msgs.find((m) => m.result);
  if (!ok) throw new Error(JSON.stringify(msgs.find((m) => m.error)?.error ?? "no result").slice(0, 300));
  return ok.result;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
  try {
    const { action, args } = await req.json().catch(() => ({}));
    if (!ALLOWED.has(action)) return json({ error: "Unsupported action" }, 400);
    const a = args && typeof args === "object" ? args : {};
    const result = action === "tools/list" ? await rpc("tools/list") : await rpc("tools/call", { name: action, arguments: a });
    const text = (result.content ?? []).map((c: any) => c.text ?? "").join("\n");
    let data: unknown = null;
    try { data = JSON.parse(text); } catch { /* plain text */ }
    return json({ result, text, data });
  } catch (e) {
    return json({ error: (e as Error).message }, 502);
  }
});
