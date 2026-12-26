# Technical Rules

- Videos combine staff-managed public.videos with the fixed official channel RSS via youtube-channel; refresh both through shared useVideos queries and never invent metadata. User-requested in-site playback uses native video for uploads and official YouTube embeds (the only external-iframe exception), with window.open fallback. Private video-uploads paths are signed only after caller-scoped RLS lookup by video-playback; drafts remain staff-only.

- Keep the Claude learning guide client-only with styles scoped to its wrapper and dialog portals; retain the existing shared layout so adding its route does not restructure other pages.

- AdminWorkspace owns grouped staff navigation and the overview presentation; Admin retains existing editors and data operations so redesigns do not alter server permissions.

- The AI Agent service (`/services/ai-agent`) must stream through the `ai-agent` Supabase Edge Function using `openai/gpt-6-astra` on `/v1/responses` with AI SDK v7 (`createUIMessageStream` + `createUIMessageStreamResponse`); never build the SSE response from a raw `new Response(uiStream, ...)` — chunk objects are not bytes and the body renders empty.
- Agent transcripts persist in `public.ai_agent_messages` written only server-side by the edge function (user message on request, assistant message on stream finish), keyed by `user_id` for signed-in users and `session_key` for anonymous visitors; do not persist user messages from the browser.
- `writer.merge()` in this AI SDK version consumes `UIMessageChunk` objects, not SSE text.
- External popups use `window.open` (no iframes); Edge Functions use `Deno.serve` (no `std/http`).
- The in-site WhatsApp contact form sends through the `send-whatsapp` Edge Function to the WhatsApp Business gateway (template `contact_inquiry`, owner number 967770336665); on any failure it falls back to opening a prefilled wa.me chat so the visitor is never blocked. WhatsApp routing lives only in edge functions — never call the gateway from browser code.
- Skills Store data lives in `public.skills` (unique `external_id`), imported only via the `import-skills` Edge Function from the public skillmds.dev search API; anonymous calls are allowed only while the catalog has <2000 rows (bootstrap), admin-only after.
- Contact social cards preserve the Facebook timeline; Instagram uses a profile link until authorized feed access exists, never simulated posts or a profile iframe presented as a full feed.
- About team and the staff team editor share public.team_members; public reads only published rows, admin/moderator CRUD is enforced by RLS, and schema validation is mirrored by a database trigger so hidden or deleted members never reappear from hardcoded fallbacks.
- Dashboard user deletion invokes the delete-user Edge Function, which verifies the caller with Supabase Auth and checks public.has_role for admin before using ADMIN_SUPABASE_SERVICE_ROLE_KEY; require confirmed=true and reject self-deletion so browser credentials never perform privileged deletion. Role-assignment attribution uses ON DELETE SET NULL to avoid blocking deletion of former administrators.
