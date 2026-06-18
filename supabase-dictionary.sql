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
  english text,
  pinyin_clean text GENERATED ALWAYS AS (regexp_replace(lower(pinyin), '[0-9\s]', '', 'g')) STORED
);

-- 3) Enable Row Level Security (RLS)
alter table public.dictionary enable row level security;

-- 4) Create read-only policy: allow anyone (even anonymous guest users) to read the dictionary
drop policy if exists "allow public read" on public.dictionary;
create policy "allow public read" on public.dictionary
  for select using (true);

-- 5) Create GIN Trigram indexes for lightning-fast wildcard searches (e.g. LIKE '%term%')
create index if not exists idx_dict_trgm_simplified on public.dictionary using gin (simplified gin_trgm_ops);
create index if not exists idx_dict_trgm_pinyin on public.dictionary using gin (pinyin_clean gin_trgm_ops);
create index if not exists idx_dict_trgm_english on public.dictionary using gin (english gin_trgm_ops);

-- 6) Create the search_dictionary RPC function
CREATE OR REPLACE FUNCTION public.search_dictionary(query_text text, max_results integer DEFAULT 30)
 RETURNS TABLE(id bigint, simplified text, traditional text, pinyin text, english text)
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
declare
  clean_query text;
begin
  clean_query := regexp_replace(lower(query_text), '[0-9\s]', '', 'g');

  return query
  select d.id, d.simplified, d.traditional, d.pinyin, d.english
  from public.dictionary d
  where d.simplified ilike '%' || query_text || '%'
     or d.pinyin_clean ilike '%' || clean_query || '%'
     or d.english ilike '%' || query_text || '%'
  order by
    case
      when d.simplified = query_text then 1
      when d.simplified ilike query_text || '%' then 2
      when d.pinyin = query_text then 3
      when d.pinyin_clean = clean_query then 4
      when d.pinyin_clean ilike clean_query || '%' then 5
      when d.english ilike query_text || '%' then 6
      else 7
    end,
    length(d.simplified) asc
  limit max_results;
end;
$function$;
