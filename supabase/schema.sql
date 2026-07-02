-- AlgoMentor schema
-- Run this in Supabase Dashboard -> SQL Editor -> New query -> Run

-- 1. Concepts: the topic tree. v1 = 8 core topics, flat (no prerequisites yet).
create table if not exists public.concepts (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  sort_order int not null default 0
);

insert into public.concepts (slug, name, sort_order) values
  ('arrays', 'Arrays', 1),
  ('strings', 'Strings', 2),
  ('binary-search', 'Binary Search', 3),
  ('recursion', 'Recursion', 4),
  ('sliding-window', 'Sliding Window', 5),
  ('trees', 'Trees', 6),
  ('graphs', 'Graphs', 7),
  ('dynamic-programming', 'Dynamic Programming', 8)
on conflict (slug) do nothing;

-- 2. Problems logged by a user. This is the core event table —
-- every mastery calculation reads from here. No global problem bank in v1:
-- the user logs whatever they solved, wherever they solved it (LeetCode, GFG, etc).
create table if not exists public.problems_logged (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  concept_id uuid not null references public.concepts (id) on delete restrict,
  problem_name text not null,
  source_url text,
  difficulty text not null check (difficulty in ('easy', 'medium', 'hard')),
  status text not null check (status in ('solved', 'attempted', 'failed')),
  time_taken_minutes int check (time_taken_minutes >= 0),
  solved_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists problems_logged_user_id_idx on public.problems_logged (user_id);
create index if not exists problems_logged_concept_id_idx on public.problems_logged (concept_id);
create index if not exists problems_logged_solved_at_idx on public.problems_logged (solved_at);

-- 3. Row Level Security: every user can only ever see/edit their own logs.
-- Concepts are public reference data — everyone can read, nobody but you (via
-- the dashboard) can write.
alter table public.concepts enable row level security;
alter table public.problems_logged enable row level security;

create policy "concepts are readable by anyone"
  on public.concepts for select
  using (true);

create policy "users can view their own logs"
  on public.problems_logged for select
  using (auth.uid() = user_id);

create policy "users can insert their own logs"
  on public.problems_logged for insert
  with check (auth.uid() = user_id);

create policy "users can update their own logs"
  on public.problems_logged for update
  using (auth.uid() = user_id);

create policy "users can delete their own logs"
  on public.problems_logged for delete
  using (auth.uid() = user_id);
