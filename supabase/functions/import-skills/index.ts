import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const SOURCE = "https://skillmds.dev/api/search";
const LIMIT = 50;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const json = (b: unknown, s = 200) =>
    new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

  // Admin only — except a one-time bootstrap while the catalog is still small
  const BOOTSTRAP_LIMIT = 2000;
  const { count: existing } = await admin.from("skills").select("id", { count: "exact", head: true });
  if ((existing ?? 0) >= BOOTSTRAP_LIMIT) {
    const token = req.headers.get("Authorization")?.replace("Bearer ", "");
    const { data: u } = await admin.auth.getUser(token ?? "");
    if (!u?.user) return json({ error: "Unauthorized" }, 401);
    const { data: isAdmin } = await admin.rpc("has_role", { _user_id: u.user.id, _role: "admin" });
    if (!isAdmin) return json({ error: "Forbidden" }, 403);
  }

  const body = await req.json().catch(() => ({}));
  const mapRow = (s: any) => ({
    external_id: String(s.id), source: "skillmds.dev", name: String(s.name).slice(0, 200),
    description: s.description ? String(s.description).slice(0, 2000) : null,
    author: s.author ?? null, author_avatar: s.authorAvatar ?? null, occupation: s.occupation ?? null,
    github_url: s.githubUrl ?? null, branch: s.branch ?? null, path: s.path ?? null,
    stars: Number(s.stars) || 0, forks: Number(s.forks) || 0, installs: Number(s.installs) || 0,
    source_updated_at: s.updatedAt ? new Date(Number(s.updatedAt) * 1000).toISOString() : null,
  });
  // Bootstrap: accept a pre-fetched page of the public source payload
  if (Array.isArray(body.skills)) {
    const rows = body.skills.filter((s: any) => s?.id && s?.name && String(s.githubUrl ?? "").startsWith("https://github.com/")).slice(0, 100).map(mapRow);
    const { error } = await admin.from("skills").upsert(rows, { onConflict: "external_id" });
    if (error) return json({ error: error.message }, 500);
    await admin.from("skill_import_logs").insert({ start_page: body.page ?? null, end_page: body.page ?? null, fetched: rows.length, upserted: rows.length, status: "success" });
    return json({ upserted: rows.length });
  }
  const pages = Math.min(Math.max(Number(body.pages) || 3, 1), 6);
  let start = Number(body.startPage) || 0;
  if (!start) {
    const { data: last } = await admin.from("skill_import_logs").select("end_page")
      .eq("status", "success").order("created_at", { ascending: false }).limit(1).maybeSingle();
    start = (last?.end_page ?? 0) + 1;
  }

  let fetched = 0, upserted = 0, end = start - 1, total = 0;
  const errors: string[] = [];
  for (let p = start; p < start + pages; p++) {
    try {
      const r = await fetch(`${SOURCE}?limit=${LIMIT}&page=${p}`, {
        headers: { "User-Agent": "AIHUB-SkillsStore/1.0", Accept: "application/json" },
        signal: AbortSignal.timeout(100000),
      });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const d = await r.json();
      total = d.pagination?.total ?? total;
      const rows = (d.skills ?? []).filter((s: any) => s.id && s.name).map((s: any) => ({
        external_id: String(s.id),
        source: "skillmds.dev",
        name: String(s.name).slice(0, 200),
        description: s.description ? String(s.description).slice(0, 2000) : null,
        author: s.author ?? null,
        author_avatar: s.authorAvatar ?? null,
        occupation: s.occupation ?? null,
        github_url: s.githubUrl ?? null,
        branch: s.branch ?? null,
        path: s.path ?? null,
        stars: Number(s.stars) || 0,
        forks: Number(s.forks) || 0,
        installs: Number(s.installs) || 0,
        source_updated_at: s.updatedAt ? new Date(Number(s.updatedAt) * 1000).toISOString() : null,
      }));
      fetched += rows.length;
      if (rows.length) {
        const { error } = await admin.from("skills").upsert(rows, { onConflict: "external_id" });
        if (error) throw new Error(error.message);
        upserted += rows.length;
      }
      end = p;
      if (!rows.length) break;
    } catch (e) {
      errors.push(`page ${p}: ${(e as Error).message}`);
      break;
    }
  }

  await admin.from("skill_import_logs").insert({
    start_page: start, end_page: end, fetched, upserted,
    status: errors.length && end < start ? "failed" : errors.length ? "partial" : "success",
    errors: errors.join("\n") || null,
  });
  const { count } = await admin.from("skills").select("id", { count: "exact", head: true });
  return json({ start, end, fetched, upserted, errors, sourceTotal: total, stored: count });
});
