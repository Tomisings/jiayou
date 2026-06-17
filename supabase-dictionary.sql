-- ============================================================
-- 加油 JiaYou — Dictionary Database Setup (run once in SQL Editor)
-- Creates: dictionary table, enables pg_trgm, and sets up GIN indexes.
-- ============================================================

-- 1) Enable the pg_trgm extension for high-performance fuzzy text searching
create extension if not exists pg_trgm;

-- 2) Create the dictionary table
create table if not exists public.dictionary (
  id bigserial primary key,
  simplified text not null,
  traditional text,
  pinyin text,
  english text
);

-- 3) Enable Row Level Security (RLS)
alter table public.dictionary enable row level security;

-- 4) Create read-only policy: allow anyone (even anonymous guest users) to read the dictionary
drop policy if exists "allow public read" on public.dictionary;
create policy "allow public read" on public.dictionary
  for select using (true);

-- 5) Create GIN Trigram indexes for lightning-fast wildcard searches (e.g. LIKE '%term%')
create index if not exists idx_dict_trgm_simplified on public.dictionary using gin (simplified gin_trgm_ops);
create index if not exists idx_dict_trgm_pinyin on public.dictionary using gin (pinyin gin_trgm_ops);
create index if not exists idx_dict_trgm_english on public.dictionary using gin (english gin_trgm_ops);
