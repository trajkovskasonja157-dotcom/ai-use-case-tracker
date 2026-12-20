-- Migration 1 of 3: tables, relationships, validation rules, and RLS.
-- RLS is enabled without policies, so the app has no access until migration 2.

begin;

create table public.departments (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  constraint departments_name_not_blank check (name ~ '\S')
);

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  department_id uuid not null references public.departments (id) on delete restrict,
  role text not null default 'employee',
  created_at timestamptz not null default now(),
  constraint profiles_full_name_not_blank check (full_name ~ '\S'),
  constraint profiles_role_allowed check (role in ('employee', 'manager'))
);

create table public.use_cases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete restrict,
  title text not null,
  problem text not null,
  ai_tool text not null,
  -- Independent of the author's profile department (DEC-002).
  department_id uuid not null references public.departments (id) on delete restrict,
  hours_saved_per_week numeric not null,
  status text not null default 'Idea',
  manager_comment text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint use_cases_title_not_blank check (title ~ '\S'),
  constraint use_cases_problem_not_blank check (problem ~ '\S'),
  constraint use_cases_ai_tool_allowed
    check (ai_tool in ('ChatGPT', 'Claude', 'Copilot', 'Gemini', 'Other')),
  -- DEC-004: no upper limit. PostgreSQL sorts NaN above Infinity,
  -- so "< Infinity" rejects both of them.
  constraint use_cases_hours_valid
    check (hours_saved_per_week >= 0 and hours_saved_per_week < 'Infinity'::numeric),
  constraint use_cases_status_allowed
    check (status in ('Idea', 'Testing', 'In use', 'Rejected'))
);

create index profiles_department_id_idx on public.profiles (department_id);
create index use_cases_user_id_idx on public.use_cases (user_id);
create index use_cases_department_id_idx on public.use_cases (department_id);

alter table public.departments enable row level security;
alter table public.profiles enable row level security;
alter table public.use_cases enable row level security;

commit;
