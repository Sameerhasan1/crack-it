-- ============================================================
-- crack_it — Supabase Schema
-- Run in: supabase.com → SQL Editor → New Query
-- ============================================================

create table if not exists sessions (
  id          uuid default gen_random_uuid() primary key,
  created_at  timestamp with time zone default now(),
  title       text default 'New Session',
  mode        text default 'general' check (mode in ('general', 'interview', 'domain')),
  resume_text text,
  jd_text     text,
  user_id     uuid references auth.users(id) on delete cascade
);

create table if not exists messages (
  id          uuid default gen_random_uuid() primary key,
  session_id  uuid references sessions(id) on delete cascade,
  role        text not null check (role in ('user', 'assistant')),
  content     text not null,
  is_question boolean default false,
  created_at  timestamp with time zone default now()
);

create index if not exists messages_session_id_idx on messages(session_id);
create index if not exists messages_created_at_idx  on messages(created_at);

alter table sessions enable row level security;
alter table messages  enable row level security;

drop policy if exists "Allow all sessions" on sessions;
drop policy if exists "Allow all messages" on messages;
drop policy if exists "Users own sessions" on sessions;
drop policy if exists "Users own messages" on messages;

create policy "Users own sessions" on sessions
  for all using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users own messages" on messages
  for all using (
    exists (select 1 from sessions where sessions.id = messages.session_id and sessions.user_id = auth.uid())
  )
  with check (
    exists (select 1 from sessions where sessions.id = messages.session_id and sessions.user_id = auth.uid())
  );

-- MIGRATION (if upgrading from an older schema without these columns):
alter table sessions add column if not exists mode text default 'general' check (mode in ('general', 'interview', 'domain'));
alter table sessions add column if not exists user_id uuid references auth.users(id) on delete cascade;
