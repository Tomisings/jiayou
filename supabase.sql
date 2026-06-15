-- ============================================================
-- 加油 JiaYou — Supabase setup (run once in SQL Editor)
-- Creates: profiles + progress tables, owner-only security,
-- and auto-profile creation on signup.
-- ============================================================

-- 1) Profiles (one row per user)
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url   text,
  hsk_level    text default '12',
  created_at   timestamptz default now()
);

-- 2) Progress (whole app state as JSON, one row per user)
create table if not exists public.progress (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz default now()
);

-- 3) Row Level Security — users can only touch their own rows
alter table public.profiles enable row level security;
alter table public.progress enable row level security;

drop policy if exists "own profile" on public.profiles;
create policy "own profile" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "own progress" on public.progress;
create policy "own progress" on public.progress
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 4) Auto-create a profile row when someone signs up
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (new.id,
          coalesce(new.raw_user_meta_data->>'full_name', new.email),
          new.raw_user_meta_data->>'avatar_url')
  on conflict (id) do nothing;
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Done! Next steps (in the Supabase dashboard):
--   A) Authentication -> URL Configuration -> add your app URL to "Redirect URLs"
--   B) (optional) Authentication -> Providers -> Google -> enable
--      (Email "magic link" sign-in works with ZERO extra setup)
--   C) Project Settings -> API -> copy "Project URL" + "anon public" key
--      -> paste both into JiaYou: Profile -> Cloud sync -> Connect
