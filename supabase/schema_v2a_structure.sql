-- AlgoMentor schema migration v2, part A: structure only.
-- Run this AFTER schema.sql, in Supabase SQL Editor -> New query -> Run.
-- Run schema_v2b_seed.sql after this succeeds.

-- 1. Give each concept a short intro and one external resource link, shown
-- to a learner who hasn't started that concept yet (or is still weak in it).
alter table public.concepts add column if not exists intro_text text;
alter table public.concepts add column if not exists resource_url text;

-- 2. Curated problems per concept. Hand-picked list, not a full problem bank.
create table if not exists public.problems (
  id uuid primary key default gen_random_uuid(),
  concept_id uuid not null references public.concepts (id) on delete cascade,
  name text not null,
  difficulty text not null check (difficulty in ('easy', 'medium', 'hard')),
  source text not null check (source in ('leetcode', 'gfg')),
  external_url text not null,
  sort_order int not null default 0
);

create index if not exists problems_concept_id_idx on public.problems (concept_id);

alter table public.problems enable row level security;

drop policy if exists "problems are readable by anyone" on public.problems;

create policy "problems are readable by anyone"
  on public.problems for select
  using (true);

-- 3. Link a log entry to the curated problem it came from (nullable).
alter table public.problems_logged
  add column if not exists problem_id uuid references public.problems (id) on delete set null;

create index if not exists problems_logged_problem_id_idx on public.problems_logged (problem_id);
