-- Niches, mentor listing and match answers (29 November 2026).
-- Students choose from their top mentors, both people accept or decline, and every match keeps the
-- score it was made with, so the team can compare scores with session reviews later.

create function public.valid_niches(value text[])
returns boolean
language sql immutable
set search_path = ''
as $$
  select value is null or (cardinality(value) <= 6 and value <@ array[
    -- ICT
    'frontend', 'backend', 'fullstack', 'mobile', 'data-analysis', 'data-science', 'ai-ml',
    'cloud-devops', 'networking', 'it-support', 'cybersecurity', 'ux-design', 'qa-testing',
    -- Healthcare
    'nursing', 'elderly-care', 'disability-care', 'mental-health', 'pharmacy', 'lab-diagnostics',
    'medical-imaging', 'physiotherapy', 'nutrition-dietetics', 'healthcare-management', 'health-tech',
    -- Engineering
    'mechanical', 'industrial-design', 'electrical', 'automation-robotics', 'embedded', 'civil',
    'building-services', 'process-chemical', 'energy-sustainability', 'production-quality', 'maintenance-asset'
  ]);
$$;

alter table public.student_profiles
  add column niches text[] check (public.valid_niches(niches));

alter table public.mentor_profiles
  add column niches text[] check (public.valid_niches(niches)),
  -- Students looking for a mentor see listed mentors as suggestions (name, photo, introduction, sector, niches, topics).
  add column listed boolean not null default true;

alter table public.matches
  add column proposed_by text check (proposed_by in ('student', 'admin')),
  add column match_score int check (match_score between 0 and 100),
  add column match_reasons text[],
  add column student_accepted_at timestamptz,
  add column mentor_accepted_at timestamptz,
  add column declined_at timestamptz,
  add column declined_by_side text check (declined_by_side in ('student', 'mentor'));
