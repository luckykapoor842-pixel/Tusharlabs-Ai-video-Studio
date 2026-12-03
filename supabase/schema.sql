-- Run this in Supabase SQL Editor (Free Tier PostgreSQL)

create table if not exists public.user_api_keys (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  provider text not null check (provider in ('claude', 'openai', 'gemini')),
  encrypted_key text not null,
  created_at timestamptz default now(),
  unique(user_id, provider)
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  title text not null,
  mode text not null default 'commercial',
  prompt text not null,
  voiceover_script text,
  html_artifact text,
  created_at timestamptz default now()
);

alter table public.user_api_keys enable row level security;
alter table public.projects enable row level security;

create policy "Users manage own API keys" on public.user_api_keys
  for all using (auth.uid() = user_id);

create policy "Users manage own projects" on public.projects
  for all using (auth.uid() = user_id);
