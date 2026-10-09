# Technical Rules

- The AI Agent service (`/services/ai-agent`) must stream through the `ai-agent` Supabase Edge Function using `openai/gpt-6-astra` on `/v1/responses` with AI SDK v7 (`createUIMessageStream` + `createUIMessageStreamResponse`); never build the SSE response from a raw `new Response(uiStream, ...)` — chunk objects are not bytes and the body renders empty.
- Agent transcripts persist in `public.ai_agent_messages` written only server-side by the edge function (user message on request, assistant message on stream finish), keyed by `user_id` for signed-in users and `session_key` for anonymous visitors; do not persist user messages from the browser.
- `writer.merge()` in this AI SDK version consumes `UIMessageChunk` objects, not SSE text.
- External popups use `window.open` (no iframes); Edge Functions use `Deno.serve` (no `std/http`).
