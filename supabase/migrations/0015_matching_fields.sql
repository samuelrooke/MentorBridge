-- Matching fields (29 November 2026): structured answers the match score uses (server/src/matching.js).
-- All optional, so existing profiles keep working. The lists match the waiting list form where they overlap.

create function public.valid_sector(value text)
returns boolean
language sql immutable
set search_path = ''
as $$
  select value is null or value in (
    'ict', 'engineering', 'construction', 'logistics', 'healthcare', 'business', 'finance',
    'law', 'education', 'government', 'media', 'hospitality', 'other'
  );
$$;

create function public.valid_region(value text)
returns boolean
language sql immutable
set search_path = ''
as $$
  select value is null or value in (
    'groningen', 'friesland', 'drenthe', 'overijssel', 'flevoland', 'gelderland', 'utrecht',
    'noord-holland', 'zuid-holland', 'zeeland', 'noord-brabant', 'limburg-nl',
    'brussels', 'flanders', 'wallonia'
  );
$$;

alter table public.student_profiles
  add column sector text check (public.valid_sector(sector)),
  add column skills_help text check (skills_help in ('soft', 'hard', 'both')),
  add column availability_slots text[] check (availability_slots <@ array['weekdays', 'evenings', 'weekends']),
  add column meeting_format text check (meeting_format in ('online', 'in_person', 'either')),
  add column region text check (public.valid_region(region)),
  add column languages text[] check (languages <@ array['nl', 'en', 'fr', 'de']);

alter table public.mentor_profiles
  add column sector text check (public.valid_sector(sector)),
  add column skills_offer text check (skills_offer in ('soft', 'hard', 'both')),
  add column availability_slots text[] check (availability_slots <@ array['weekdays', 'evenings', 'weekends']),
  add column meeting_format text check (meeting_format in ('online', 'in_person', 'either')),
  add column region text check (public.valid_region(region)),
  add column languages text[] check (languages <@ array['nl', 'en', 'fr', 'de']),
  -- How many students at the same time. Empty means the default of 2 (DEFAULT_MAX_STUDENTS in matching.js).
  add column max_students int check (max_students between 1 and 10);
