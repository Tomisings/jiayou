-- ============================================================
-- 加油 JiaYou — Dictionary Database Setup (run once in SQL Editor)
-- Creates: dictionary table + common_words boost table, enables pg_trgm,
-- GIN indexes, and the ranked search_dictionary() RPC.
--
-- After running this:
--   1) seed the dictionary:  npm run seed-dict            (loads CC-CEDICT, ~124k rows)
--   2) seed the common words: run scripts/common-words-seed.sql in the SQL Editor
--      (308 HSK 1-2 words from js/data.js — used to rank taught words first)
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

-- 4) Read-only policy: allow anyone (even anonymous guests) to read the dictionary
drop policy if exists "allow public read" on public.dictionary;
create policy "allow public read" on public.dictionary
  for select using (true);

-- 5) GIN Trigram indexes for fast wildcard searches (e.g. LIKE '%term%')
create index if not exists idx_dict_trgm_simplified on public.dictionary using gin (simplified gin_trgm_ops);
create index if not exists idx_dict_trgm_pinyin on public.dictionary using gin (pinyin_clean gin_trgm_ops);
create index if not exists idx_dict_trgm_english on public.dictionary using gin (english gin_trgm_ops);

-- 6) Common-words boost table — the vocabulary the app actually teaches (HSK 1-2).
--    search_dictionary() uses this to float taught words to the top. Seed it with
--    scripts/common-words-seed.sql (generated from js/data.js).
create table if not exists public.common_words (
  simplified text primary key,
  rank smallint not null default 1   -- 2 = HSK level 1 (most common), 1 = HSK level 2
);
alter table public.common_words enable row level security;
drop policy if exists "allow public read" on public.common_words;
create policy "allow public read" on public.common_words
  for select using (true);

-- 7) Ranked search RPC. Matches Chinese / pinyin (toneless) / English, and orders by:
--    relevance tier  ->  taught-word boost  ->  conciseness.
--    A taught (HSK) word that is a SOLID match (tier <= 8) is lifted above incidental
--    cross-script noise (e.g. English "buy" vs the pinyin prefix of "bu yi hui").
CREATE OR REPLACE FUNCTION public.search_dictionary(query_text text, max_results integer DEFAULT 30)
 RETURNS TABLE(id bigint, simplified text, traditional text, pinyin text, english text)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = public
AS $function$
declare
  q text;
  clean_query text;
  q_word text;
begin
  q := lower(trim(query_text));
  clean_query := regexp_replace(q, '[0-9\s]', '', 'g');
  q_word := regexp_replace(q, '([.^$*+?()\[\]{}|\\-])', '\\\1', 'g');

  return query
  select t.id, t.simplified, t.traditional, t.pinyin, t.english
  from (
    select d.id, d.simplified, d.traditional, d.pinyin, d.english,
      coalesce(c.rank, 0) as crank,
      least(
        -- Chinese (hanzi) match quality
        case when d.simplified = query_text then 1
             when d.simplified ilike query_text || '%' then 4
             when d.simplified ilike '%' || query_text || '%' then 12
             else 999 end,
        -- Pinyin match quality (toneless)
        case when d.pinyin_clean = clean_query then 2
             when d.pinyin_clean ilike clean_query || '%' then 6
             when d.pinyin_clean ilike '%' || clean_query || '%' then 14
             else 999 end,
        -- English match quality: exact/standalone gloss > whole word > prefix > substring
        case when lower(d.english) = q
               or lower(d.english) ~ ('(^|[;/])\s*' || q_word || '\s*([;/]|$)') then 5
             when lower(d.english) ~ ('(^|[^a-z])' || q_word || '([^a-z]|$)') then 8
             when lower(d.english) ilike q || '%' then 16
             when lower(d.english) ilike '%' || q || '%' then 20
             else 999 end
      ) as base_tier
    from public.dictionary d
    left join public.common_words c on c.simplified = d.simplified
    where d.simplified ilike '%' || query_text || '%'
       or d.pinyin_clean ilike '%' || clean_query || '%'
       or d.english ilike '%' || query_text || '%'
  ) t
  order by
    (t.base_tier - case when t.crank > 0 and t.base_tier <= 8 then 100 else 0 end) asc,
    t.crank desc,
    char_length(t.english) asc,
    char_length(t.simplified) asc,
    t.id asc
  limit max_results;
end;
$function$;
