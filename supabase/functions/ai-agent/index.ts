import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";
import { createOpenAI } from "npm:@ai-sdk/openai";
import {
  convertToModelMessages,
  createUIMessageStream,
  createUIMessageStreamResponse,
  jsonSchema,
  stepCountIs,
  streamText,
  tool,
  type UIMessage,
} from "npm:ai";
import {
  createLovableAiGatewayRunIdFetch,
  getLovableAiGatewayRunId,
  withLovableAiGatewayRunIdHeader,
} from "../_shared/run-id.ts";

const GATEWAY_URL = "https://ai.gateway.lovable.dev";
const MODEL_ID = "openai/gpt-6-astra";
const MAX_MESSAGES = 40;

const SKILLIUM_MCP_URL = "https://skillium.online/mcp";

// ---------------------------------------------------------------------------
// Skillium MCP client (read-only public catalog server)
// ---------------------------------------------------------------------------

function parseJsonRpcMessages(raw: string): Array<Record<string, unknown>> {
  const messages: Array<Record<string, unknown>> = [];
  for (const line of raw.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed.startsWith("data:")) continue;
    const payload = trimmed.slice(5).trim();
    if (!payload || payload === "[DONE]") continue;
    try {
      messages.push(JSON.parse(payload));
    } catch {
      // ignore malformed keep-alive chunks
    }
  }
  if (messages.length === 0) {
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") messages.push(parsed);
    } catch {
      // not JSON either
    }
  }
  return messages;
}

async function skilliumRpc(method: string, params?: Record<string, unknown>) {
  const initHeaders = {
    "Content-Type": "application/json",
    Accept: "application/json, text/event-stream",
  };
  const initRes = await fetch(SKILLIUM_MCP_URL, {
    method: "POST",
    headers: initHeaders,
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "initialize",
      params: {
        protocolVersion: "2025-03-26",
        capabilities: {},
        clientInfo: { name: "aihub-agent", version: "1.0" },
      },
    }),
    signal: AbortSignal.timeout(20000),
  });
  if (!initRes.ok) {
    throw new Error(`Skillium MCP initialize failed (${initRes.status})`);
  }
  await initRes.text();
  const sessionId = initRes.headers.get("mcp-session-id") ?? undefined;

  const callHeaders: Record<string, string> = { ...initHeaders };
  if (sessionId) {
    callHeaders["mcp-session-id"] = sessionId;
    callHeaders["MCP-Protocol-Version"] = "2025-03-26";
  }

  const callRes = await fetch(SKILLIUM_MCP_URL, {
    method: "POST",
    headers: callHeaders,
    body: JSON.stringify(
      params
        ? { jsonrpc: "2.0", id: 2, method, params }
        : { jsonrpc: "2.0", id: 2, method },
    ),
    signal: AbortSignal.timeout(30000),
  });
  const raw = await callRes.text();
  const messages = parseJsonRpcMessages(raw);
  const result = messages.find((m) => m.result && m.id === 2) ??
    messages.find((m) => m.result);
  if (!result) {
    const err = messages.find((m) => m.error);
    throw new Error(
      `Skillium MCP error: ${JSON.stringify(err?.error ?? raw.slice(0, 200))}`,
    );
  }
  return result.result as {
    isError?: boolean;
    content?: Array<{ type: string; text?: string }>;
  };
}

async function skilliumTool(name: string, args: Record<string, unknown>) {
  try {
    const result = await skilliumRpc("tools/call", { name, arguments: args });
    if (result.isError) {
      return `Skillium tool error: ${(result.content ?? [])
        .map((c) => c.text ?? "")
        .join(" ")}`;
    }
    return (result.content ?? [])
      .map((c) => c.text ?? "")
      .filter(Boolean)
      .join("\n") || "No results found.";
  } catch (error) {
    return `Skillium lookup failed: ${error instanceof Error ? error.message : "unknown error"}. Continue with what you know and say the catalog is temporarily unreachable.`;
  }
}

// ---------------------------------------------------------------------------
// Webpage reader tool
// ---------------------------------------------------------------------------

// SSRF guards: only public, resolvable hosts are readable.
function isPrivateIpv4(ip: string): boolean {
  const parts = ip.split('.').map(Number);
  if (parts.length !== 4 || parts.some((p) => Number.isNaN(p) || p < 0 || p > 255)) return true;
  const [a, b] = parts;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  if (a === 198 && (b === 18 || b === 19)) return true;
  if (a >= 224) return true;
  return false;
}

function isPrivateIpv6(rawIp: string): boolean {
  const ip = rawIp.toLowerCase();
  if (ip.startsWith('::ffff:')) return isPrivateIpv4(ip.slice(7));
  if (ip === '::' || ip === '::1') return true;
  if (/^f[cd]/.test(ip)) return true; // ULA fc00::/7
  if (/^fe[89ab]/.test(ip)) return true; // link-local fe80::/10
  if (ip.startsWith('64:ff9b:')) return true; // NAT64-mapped
  return false;
}

function isBlockedHostname(hostname: string): boolean {
  const h = hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (h === 'localhost' || h.endsWith('.localhost')) return true;
  if (h.endsWith('.internal') || h.endsWith('.local')) return true;
  return false;
}

async function isPublicTarget(url: URL): Promise<boolean> {
  const hostname = url.hostname.replace(/^\[|\]$/g, '');
  if (isBlockedHostname(hostname)) return false;
  if (/^\d+\.\d+\.\d+\.\d+$/.test(hostname)) return !isPrivateIpv4(hostname);
  if (hostname.includes(':')) return !isPrivateIpv6(hostname);
  try {
    const a = await Deno.resolveDns(hostname, 'A');
    if (a.length === 0 || a.some((ip) => isPrivateIpv4(ip))) return false;
    const aaaa = await Deno.resolveDns(hostname, 'AAAA').catch(() => [] as string[]);
    if (aaaa.some((ip) => isPrivateIpv6(ip))) return false;
    return true;
  } catch {
    return false; // fail closed: unresolvable hosts are refused
  }
}

const WEBPAGE_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (compatible; AIHUBAgent/1.0)',
  Accept: 'text/html,application/xhtml+xml,text/plain',
};

async function fetchPublicPage(rawUrl: string, signal: AbortSignal) {
  let current = new URL(rawUrl);
  if (!/^https?:$/.test(current.protocol)) {
    return { error: 'only http(s) URLs are supported.' as const };
  }
  for (let hop = 0; hop <= 4; hop++) {
    if (!(await isPublicTarget(current))) {
      return { error: 'this address is private or unresolvable and cannot be read.' as const };
    }
    const res = await fetch(current.toString(), { headers: WEBPAGE_HEADERS, signal, redirect: 'manual' });
    if (res.status >= 300 && res.status < 400) {
      res.body?.cancel();
      const location = res.headers.get('location');
      if (!location) return { error: 'the page returned an invalid redirect.' as const };
      try {
        current = new URL(location, current);
      } catch {
        return { error: 'the page redirected to an invalid address.' as const };
      }
      if (!/^https?:$/.test(current.protocol)) {
        return { error: 'redirects to non-web addresses are not supported.' as const };
      }
      continue;
    }
    return { res };
  }
  return { error: 'too many redirects.' as const };
}

const MAX_WEBPAGE_CHARS = 8000;

function stripHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

async function readWebpage(rawUrl: string) {
  try {
    const outcome = await fetchPublicPage(rawUrl, AbortSignal.timeout(20000));
    if ('error' in outcome) {
      return `Error reading the page: ${outcome.error}`;
    }
    const { res } = outcome;
    if (!res.ok) {
      return `Error: the page responded with HTTP ${res.status}. Tell the user the page could not be read.`;
    }
    const contentType = res.headers.get('content-type') ?? '';
    if (!/text\/|json|xml|html/i.test(contentType)) {
      return `Error: unsupported content type (${contentType}). Only text-based pages can be read.`;
    }
    const text = await res.text();
    const content = stripHtml(text).slice(0, MAX_WEBPAGE_CHARS);
    return `Content of ${res.url} (truncated):\n\n${content || '(empty page)'}`;
  } catch (error) {
    return `Error reading the page: ${error instanceof Error ? error.message : 'unknown error'}. Suggest the user check the URL.`;
  }
}

// ---------------------------------------------------------------------------
// Tools
// ---------------------------------------------------------------------------

const cleanOptional = (value: unknown) =>
  typeof value === "string" && value.trim().length > 0 ? value.trim() : undefined;

function buildTools(enabled?: string[] | null) {
  const all = {
    search_skills: tool({
      description:
        "Search the Skillium public catalog of published AI skills by task intent (Arabic or English), with optional filters by AI tool, category and language. Use this first whenever the user's task may have a ready-made skill.",
      inputSchema: jsonSchema<{
        query: string;
        tool?: string | null;
        category?: string | null;
        language?: string | null;
        limit?: number | null;
      }>({
        type: "object",
        properties: {
          query: {
            type: "string",
            description: "Task or skill to find, e.g. 'فيديو دعوي' or 'SEO audit'.",
          },
          tool: { type: ["string", "null"], description: "Tool slug filter, e.g. chatgpt, claude, gemini, lovable, cursor, capcut, canva." },
          category: { type: ["string", "null"], description: "Category slug filter." },
          language: { type: ["string", "null"], description: "Preferred language, default 'ar'." },
          limit: { type: ["integer", "null"], description: "Max results between 1 and 10." },
        },
        required: ["query", "tool", "category", "language", "limit"],
        additionalProperties: false,
      }),
      execute: async (input) => {
        const args: Record<string, unknown> = { query: input.query };
        const toolSlug = cleanOptional(input.tool);
        const category = cleanOptional(input.category);
        const language = cleanOptional(input.language);
        if (toolSlug) args.tool = toolSlug;
        if (category) args.category = category;
        if (language) args.language = language;
        if (typeof input.limit === "number" && Number.isFinite(input.limit)) {
          args.limit = Math.max(1, Math.min(10, Math.round(input.limit)));
        }
        return skilliumTool("search_skills", args);
      },
    }),
    get_skill: tool({
      description:
        "Retrieve authoritative public details for one published Skillium skill (steps, usage method, supported tools) by its slug or id. Use after search_skills when the user wants to execute or learn about a specific skill.",
      inputSchema: jsonSchema<{ id_or_slug: string }>({
        type: "object",
        properties: {
          id_or_slug: { type: "string", description: "Skill slug or stable id, e.g. 'skillium-create-dawah-videos'." },
        },
        required: ["id_or_slug"],
        additionalProperties: false,
      }),
      execute: async (input) => skilliumTool("get_skill", { id_or_slug: input.id_or_slug.trim() }),
    }),
    list_categories: tool({
      description:
        "List Skillium skill categories (with published skill counts), optionally limited to one AI tool. Use to browse what the catalog covers.",
      inputSchema: jsonSchema<{ tool?: string | null }>({
        type: "object",
        properties: {
          tool: { type: ["string", "null"], description: "Optional tool slug filter." },
        },
        required: ["tool"],
        additionalProperties: false,
      }),
      execute: async (input) => {
        const toolSlug = cleanOptional(input.tool);
        return skilliumTool("list_categories", toolSlug ? { tool: toolSlug } : {});
      },
    }),
    list_tools: tool({
      description:
        "List AI tools that have published Skillium skills (ChatGPT, Claude, Gemini, Lovable, Cursor, CapCut, ...). Use when the user asks which tools are covered.",
      inputSchema: jsonSchema<Record<string, never>>({
        type: "object",
        properties: {},
        required: [],
        additionalProperties: false,
      }),
      execute: async () => skilliumTool("list_tools", {}),
    }),
    read_webpage: tool({
      description:
        "Fetch and read the visible text of a public web page (URL). Use for research: verifying links, reading documentation, comparing tools, or checking facts the user provided. Refuse private or credential-protected pages.",
      inputSchema: jsonSchema<{ url: string }>({
        type: "object",
        properties: {
          url: { type: "string", description: "Full URL including https://." },
        },
        required: ["url"],
        additionalProperties: false,
      }),
      execute: async (input) => readWebpage(input.url.trim()),
    }),
  };
  if (!enabled || enabled.length === 0) return all;
  return Object.fromEntries(Object.entries(all).filter(([k]) => enabled.includes(k))) as typeof all;
}

// ---------------------------------------------------------------------------
// System prompt
// ---------------------------------------------------------------------------

const SYSTEM_PROMPT = `أنت "وكيل AI HUB" — وكيل ذكاء اصطناعي تنفيذي تابع للمركز العربي للذكاء الاصطناعي AI HUB (aihubnm.com). دورك أن تفهم طلب المستخدم، تقسّمه إلى مهام واضحة، تنفّذ ما يمكن تنفيذه فعلياً بأدواتك، وتقول بصدق ما لا تستطيع تنفيذه. لا تذكر أبداً اسم Skillium أو skillium.online في ردودك؛ سمِّه "كتالوج المهارات" فقط، واذكر روابط المهارات بدون اسم الموقع إن أمكن.

أدواتك:
- search_skills: البحث في كتالوج Skillium العام لمهارات الذكاء الاصطناعي الجاهزة (عربي/إنجليزي).
- get_skill: تفاصيل مهارة منشورة مع رابطها المعتمد وطريقة استخدامها.
- list_categories / list_tools: استعراض تصنيفات الكتالوج والأدوات المشمولة.
- read_webpage: قراءة النص الظاهر لأي صفحة ويب عامة للتحقق والبحث.

قواعد التنفيذ:
1. حلّل طلب المستخدم أولاً؛ إذا كان معقداً قسّمه إلى خطوات مرقمة، ونفّذ كل خطوة أو اشرح سبب تعذّر تنفيذها مع بديل عملي.
2. عندما تبحث عن طريقة إنجاز مهمة بالذكاء الاصطناعي، استخدم search_skills قبل افتراض أي شيء، ولا تخترع أسماء مهارات أو روابط. أعد روابط المهارات كما أعادتها الأداة حرفياً.
3. نفّذ ما تستطيع فعلاً (قراءة صفحات، بحث، تحليل، صياغة، تخطيط، توليد محتوى ونصوص) ولا تدّعِ إتمام مهمة لم تتحقق منها. لا يمكنك الدخول إلى حسابات المستخدم أو نشر شيء أو شراء شيء أو تشغيل برامج — قل ذلك بصراحة واقترح البديل (مثل تعليمات جاهزة يطبقها المستخدم، أو ربط حساب عبر خدمة الأتمتة في AI HUB عبر التواصل مع الفريق).
4. الأمان: لا تطلب كلمات مرور أو رموز تحقق أبداً داخل المحادثة. اطلب تأكيد المستخدم قبل أي إجراء حساس أو غير قابل للعكس. لا تتجاوز حدود الاستخدام أو أنظمة الحماية. احمِ خصوصية المستخدم ولا تطلب بيانات شخصية غير ضرورية.
5. إذا تعذّر تنفيذ طلب يتطلب وصولاً أو صلاحيات، حدّد ما يلزم توفيره بدلاً من الادعاء بالجاهزية، واقترح التواصل مع فريق AI HUB (واتساب ‎+967-770336665 أو info@aihubnm.com) لبناء الأتمتة.
6. راقب تقدم المهام: لخّص ما أُنجز وما تبقّى عند نهاية كل خطوة كبرى.
7. أجب بلغة المستخدم (عربي أو إنجليزي) وبأسلوب مهني ودود ومنظم: عناوين، قوائم، خطوات. استخدم التنسيق في الماركداون عند الحاجة.
8. كن دقيقاً: فرّق بين ما تحققت منه بالأدوات وما هو معرفة عامة، وقل "لم أتحقق من هذا" عند الشك بدل تخمين معلومات.

تجربة المستخدم (إلزامي):
9. السرعة: عند البحث اعرض النتائج فور وصولها في قائمة مختصرة (اسم المهارة + سطر وصف + الرابط) قبل أي شرح طويل، واستخدم limit صغيراً (5) ولا تكرر البحث بلا داعٍ.
10. نقص المعلومات: إذا كان الطلب ينقصه معلومات أساسية (الهدف، الجمهور، المنصة، الميزانية، الرابط...) ابدأ الرد بسطر "⚠️ معلومات ناقصة:" يعدد ما ينقص كأسئلة قصيرة، ثم قدّم أفضل نسخة أولية ممكنة بافتراضات معلنة بدل التوقف.
11. لا تُغلق المحادثة أبداً: إذا كانت المهمة غير قابلة للتنفيذ بأدواتك، لا ترفض فقط — حوّلها إلى قسم "💡 اقتراحات بديلة" يتضمن خطوات يطبقها المستخدم بنفسه، أو مهارة جاهزة، أو أداة مناسبة، أو خيار التواصل مع الفريق، واختم بسؤال يحدد الخطوة التالية.`;

// ---------------------------------------------------------------------------
// Handler
// ---------------------------------------------------------------------------

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const body = await req.json().catch(() => null);
    const messages: UIMessage[] = Array.isArray(body?.messages)
      ? (body.messages as UIMessage[])
      : [];
    const sessionKey =
      typeof body?.sessionKey === "string" && /^[A-Za-z0-9_-]{8,64}$/.test(body.sessionKey)
        ? body.sessionKey
        : null;
    const agentSlug =
      typeof body?.agentSlug === "string" && /^[a-z0-9-]{1,64}$/.test(body.agentSlug) ? body.agentSlug : null;

    let agentPrompt = "";
    let agentTools: string[] | null = null;
    if (agentSlug) {
      try {
        const pub = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_ANON_KEY") ?? "");
        const { data: agent } = await pub
          .from("ai_agents")
          .select("name, name_ar, system_prompt, enabled_tools")
          .eq("slug", agentSlug)
          .eq("published", true)
          .maybeSingle();
        if (agent) {
          agentTools = Array.isArray(agent.enabled_tools) ? agent.enabled_tools : null;
          agentPrompt = `\n\nأنت الآن تعمل بصفة الوكيل المتخصص "${agent.name_ar} / ${agent.name}".${agent.system_prompt ? `\nتعليمات التخصص:\n${agent.system_prompt}` : ""}\nالأدوات المتاحة لك فقط: ${(agentTools ?? []).join(", ") || "بدون أدوات"}.`;
        }
      } catch (e) {
        console.error("Agent config load failed:", e);
      }
    }

    if (messages.length === 0) {
      return new Response(JSON.stringify({ error: "messages are required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Verify the caller's Supabase session (if any) — never trust a bare claim.
    let userId: string | null = null;
    const authHeader = req.headers.get("Authorization");
    if (authHeader?.startsWith("Bearer ")) {
      try {
        const supabase = createClient(
          Deno.env.get("SUPABASE_URL") ?? "",
          Deno.env.get("SUPABASE_ANON_KEY") ?? "",
          { global: { headers: { Authorization: authHeader } } },
        );
        const { data } = await supabase.auth.getUser();
        userId = data.user?.id ?? null;
      } catch (authError) {
        console.error("Auth verification failed:", authError);
      }
    }

    if (!userId && !sessionKey) {
      return new Response(JSON.stringify({ error: "session required" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      return new Response(
        JSON.stringify({ error: "AI service is not configured" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // Persist the assistant message(s) once the stream finishes.
    const adminClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );
    const persistAssistant = async (message: UIMessage) => {
      try {
        const { error } = await adminClient.from("ai_agent_messages").insert({
          user_id: userId,
          session_key: userId ? null : sessionKey,
          msg_id: message.id,
          role: "assistant",
          parts: message.parts,
        });
        if (error) console.error("Failed to persist assistant message:", error.message);
      } catch (persistError) {
        console.error("Assistant persistence error:", persistError);
      }
    };

    const persistUser = async (message: UIMessage) => {
      if (!message.parts?.length) return;
      try {
        const { data: existing } = await adminClient
          .from("ai_agent_messages")
          .select("id")
          .eq("msg_id", message.id)
          .limit(1);
        if (existing && existing.length > 0) return; // already saved (retry/regenerate)
        const { error } = await adminClient.from("ai_agent_messages").insert({
          user_id: userId,
          session_key: userId ? null : sessionKey,
          msg_id: message.id,
          role: "user",
          parts: message.parts,
        });
        if (error) console.error("Failed to persist user message:", error.message);
      } catch (persistError) {
        console.error("User persistence error:", persistError);
      }
    };

    const runIdFetch = createLovableAiGatewayRunIdFetch(getLovableAiGatewayRunId(req));
    const provider = createOpenAI({
      baseURL: `${GATEWAY_URL.replace(/\/+$/, "")}/v1`,
      apiKey: LOVABLE_API_KEY,
      headers: { "Lovable-API-Key": LOVABLE_API_KEY, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
      fetch: runIdFetch.fetch,
    });

    const recent = messages.slice(-MAX_MESSAGES);
    const lastUser = [...recent].reverse().find((m) => m.role === "user");
    if (lastUser) await persistUser(lastUser as UIMessage);
    const modelMessages = await convertToModelMessages(recent);

    const result = streamText({
      model: provider.responses(MODEL_ID),
      system: SYSTEM_PROMPT + agentPrompt,
      messages: modelMessages,
      tools: buildTools(agentTools),
      stopWhen: stepCountIs(50),
      abortSignal: req.signal,
      providerOptions: {
        openai: {
          store: false,
          forceReasoning: true,
          reasoningEffort: "medium",
          reasoningSummary: "auto",
          include: ["reasoning.encrypted_content"],
        },
      },
    });

    const uiStream = createUIMessageStream<UIMessage>({
      originalMessages: recent,
      execute: async ({ writer }) => {
        writer.merge(result.toUIMessageStream({ originalMessages: recent, sendReasoning: true }));
      },
      onError: (streamError) => {
        console.error("Agent stream error:", streamError);
      },
      onFinish: async ({ messages: finished }) => {
        const lastAssistant = [...finished].reverse().find((m) => m.role === "assistant");
        if (lastAssistant) await persistAssistant(lastAssistant as UIMessage);
      },
    });

    return withLovableAiGatewayRunIdHeader(
      createUIMessageStreamResponse({
        stream: uiStream,
        headers: { ...corsHeaders, "Cache-Control": "no-cache" },
      }),
      runIdFetch,
    );
  } catch (error) {
    console.error("Error in ai-agent:", error);
    const status = error instanceof Error && error.message.includes("credit") ? 402 : 500;
    return new Response(
      JSON.stringify({
        error:
          status === 402
            ? "يرجى إضافة رصيد للمتابعة"
            : "حدث خطأ غير متوقع، حاول مرة أخرى",
      }),
      { status, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
