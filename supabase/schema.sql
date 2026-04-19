-- FutureYou Supabase schema (Auth + profile/chat persistence)
-- Run in Supabase SQL Editor.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  age text not null,
  nickname text,
  job text not null,
  goals text not null,
  stuck_point text not null default '',
  win_looks_like text not null default '',
  core_value text not null default '',
  scenario text not null check (scenario in ('current', 'career', 'business')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Additive columns for existing deployments. Safe to re-run.
alter table public.profiles add column if not exists nickname text;
alter table public.profiles add column if not exists stuck_point text not null default '';
alter table public.profiles add column if not exists win_looks_like text not null default '';
alter table public.profiles add column if not exists core_value text not null default '';

create table if not exists public.chat_sessions (
  id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  scenario text not null check (scenario in ('current', 'career', 'business')),
  persona jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_activity_at timestamptz not null default now()
);

create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  session_id text not null references public.chat_sessions (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  model text,
  created_at timestamptz not null default now()
);

create index if not exists idx_chat_sessions_user_id
  on public.chat_sessions (user_id, last_activity_at desc);

create index if not exists idx_chat_messages_session_id
  on public.chat_messages (session_id, created_at asc);

create index if not exists idx_chat_messages_user_id
  on public.chat_messages (user_id, created_at desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
before update on public.profiles
for each row
execute function public.set_updated_at();

drop trigger if exists trg_chat_sessions_updated_at on public.chat_sessions;
create trigger trg_chat_sessions_updated_at
before update on public.chat_sessions
for each row
execute function public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.chat_sessions enable row level security;
alter table public.chat_messages enable row level security;

drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_own
  on public.profiles
  for select
  using (auth.uid() = id);

drop policy if exists profiles_insert_own on public.profiles;
create policy profiles_insert_own
  on public.profiles
  for insert
  with check (auth.uid() = id);

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own
  on public.profiles
  for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists chat_sessions_select_own on public.chat_sessions;
create policy chat_sessions_select_own
  on public.chat_sessions
  for select
  using (auth.uid() = user_id);

drop policy if exists chat_sessions_insert_own on public.chat_sessions;
create policy chat_sessions_insert_own
  on public.chat_sessions
  for insert
  with check (auth.uid() = user_id);

drop policy if exists chat_sessions_update_own on public.chat_sessions;
create policy chat_sessions_update_own
  on public.chat_sessions
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists chat_sessions_delete_own on public.chat_sessions;
create policy chat_sessions_delete_own
  on public.chat_sessions
  for delete
  using (auth.uid() = user_id);

drop policy if exists chat_messages_select_own on public.chat_messages;
create policy chat_messages_select_own
  on public.chat_messages
  for select
  using (auth.uid() = user_id);

drop policy if exists chat_messages_insert_own on public.chat_messages;
create policy chat_messages_insert_own
  on public.chat_messages
  for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1
      from public.chat_sessions sessions
      where sessions.id = session_id
        and sessions.user_id = auth.uid()
    )
  );

drop policy if exists chat_messages_delete_own on public.chat_messages;
create policy chat_messages_delete_own
  on public.chat_messages
  for delete
  using (auth.uid() = user_id);

grant usage on schema public to authenticated;
grant select, insert, update, delete on public.profiles to authenticated;
grant select, insert, update, delete on public.chat_sessions to authenticated;
grant select, insert, update, delete on public.chat_messages to authenticated;
