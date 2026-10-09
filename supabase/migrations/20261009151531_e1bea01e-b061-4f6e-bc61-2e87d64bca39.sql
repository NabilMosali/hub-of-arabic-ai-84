create table public.ai_agent_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  session_key text check (session_key is null or char_length(session_key) between 8 and 64),
  msg_id text,
  role text not null check (role in ('user', 'assistant')),
  parts jsonb not null,
  created_at timestamptz not null default now()
);

create index idx_ai_agent_messages_user on public.ai_agent_messages (user_id, created_at);
create index idx_ai_agent_messages_session on public.ai_agent_messages (session_key, created_at);

grant select, insert, delete on public.ai_agent_messages to anon;
grant select, insert, delete on public.ai_agent_messages to authenticated;
grant all on public.ai_agent_messages to service_role;

alter table public.ai_agent_messages enable row level security;

create policy "Users can read own agent messages"
  on public.ai_agent_messages for select to anon, authenticated
  using (
    (user_id is not null and user_id = auth.uid())
    or
    (user_id is null and session_key = coalesce(current_setting('request.headers', true)::json ->> 'x-session-key', ''))
  );

create policy "Users can insert own agent messages"
  on public.ai_agent_messages for insert to anon, authenticated
  with check (
    (user_id is not null and user_id = auth.uid())
    or
    (user_id is null and session_key = coalesce(current_setting('request.headers', true)::json ->> 'x-session-key', ''))
  );

create policy "Users can delete own agent messages"
  on public.ai_agent_messages for delete to anon, authenticated
  using (
    (user_id is not null and user_id = auth.uid())
    or
    (user_id is null and session_key = coalesce(current_setting('request.headers', true)::json ->> 'x-session-key', ''))
  );