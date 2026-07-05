-- Rithish OS — Supabase schema
-- Run this whole file once in the Supabase SQL editor (Project > SQL Editor > New query).
-- Every table is scoped to auth.uid() via Row Level Security, so this is safe even
-- though the publishable key is used from the browser.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- profiles — one row per user, created automatically on signup
-- ---------------------------------------------------------------------------
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default 'Rithish',
  currency text not null default 'INR',
  theme text not null default 'dark',
  avatar_url text,
  accent_color text not null default '#818cf8',
  sound_enabled boolean not null default false,
  created_at timestamptz not null default now()
);

alter table profiles enable row level security;

drop policy if exists "profiles: read own" on profiles;
create policy "profiles: read own" on profiles for select using (auth.uid() = id);
drop policy if exists "profiles: update own" on profiles;
create policy "profiles: update own" on profiles for update using (auth.uid() = id);
drop policy if exists "profiles: insert own" on profiles;
create policy "profiles: insert own" on profiles for insert with check (auth.uid() = id);

-- auto-create a profile row when someone signs up
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, name) values (new.id, coalesce(new.raw_user_meta_data->>'name', 'Rithish'));
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();

-- ---------------------------------------------------------------------------
-- leads — Lead CRM kanban
-- ---------------------------------------------------------------------------
create table if not exists leads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  business text not null,
  industry text,
  city text,
  owner text,
  instagram text,
  website text,
  phone text,
  email text,
  notes text,
  value numeric not null default 0,
  stage text not null default 'New Leads'
    check (stage in ('New Leads','Contacted','Replied','Follow Up','Meeting Scheduled','Client','Completed')),
  priority text not null default 'Medium' check (priority in ('High','Medium','Low')),
  follow_up_date date,
  last_contact_date date,
  created_at timestamptz not null default now()
);

alter table leads enable row level security;
create index if not exists leads_user_idx on leads(user_id);

drop policy if exists "leads: crud own" on leads;
create policy "leads: crud own" on leads for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- clients — Client CRM
-- ---------------------------------------------------------------------------
create table if not exists clients (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  business text,
  project text,
  service_type text,
  price numeric not null default 0,
  advance numeric not null default 0,
  deadline date,
  status text not null default 'In Progress' check (status in ('In Progress','Review','Delivered')),
  live_url text,
  github_url text,
  figma_url text,
  drive_url text,
  invoice_url text,
  meeting_notes text,
  created_at timestamptz not null default now()
);

alter table clients enable row level security;
create index if not exists clients_user_idx on clients(user_id);

drop policy if exists "clients: crud own" on clients;
create policy "clients: crud own" on clients for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- portfolio_items
-- ---------------------------------------------------------------------------
create table if not exists portfolio_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  category text,
  description text,
  tech text,
  live_url text,
  github_url text,
  completion_date date,
  status text not null default 'In Progress' check (status in ('Live','In Progress','Archived')),
  created_at timestamptz not null default now()
);

alter table portfolio_items enable row level security;
create index if not exists portfolio_user_idx on portfolio_items(user_id);

drop policy if exists "portfolio: crud own" on portfolio_items;
create policy "portfolio: crud own" on portfolio_items for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- tasks — Daily Planner
-- planned_for = the date this task is meant to be worked on.
-- is_tomorrow_plan = true when added the night before, for the "tomorrow" list.
-- ---------------------------------------------------------------------------
create table if not exists tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  text text not null,
  done boolean not null default false,
  priority text not null default 'Medium' check (priority in ('High','Medium','Low')),
  planned_for date not null default current_date,
  carried_forward boolean not null default false,
  created_at timestamptz not null default now()
);

alter table tasks enable row level security;
create index if not exists tasks_user_date_idx on tasks(user_id, planned_for);

drop policy if exists "tasks: crud own" on tasks;
create policy "tasks: crud own" on tasks for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- notes — Quick Notes
-- ---------------------------------------------------------------------------
create table if not exists notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  text text not null,
  created_at timestamptz not null default now()
);

alter table notes enable row level security;
create index if not exists notes_user_idx on notes(user_id);

drop policy if exists "notes: crud own" on notes;
create policy "notes: crud own" on notes for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- goals — one row per month
-- ---------------------------------------------------------------------------
create table if not exists goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  month date not null,
  target numeric not null default 5000,
  achieved numeric not null default 0,
  created_at timestamptz not null default now(),
  unique (user_id, month)
);

alter table goals enable row level security;
create index if not exists goals_user_idx on goals(user_id);

drop policy if exists "goals: crud own" on goals;
create policy "goals: crud own" on goals for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- daily_logs — streak + hours worked + reflection, one row per calendar day
-- ---------------------------------------------------------------------------
create table if not exists daily_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  log_date date not null,
  completed boolean not null default false,
  hours_worked numeric,
  productive_hours numeric,
  reflection text,
  created_at timestamptz not null default now(),
  unique (user_id, log_date)
);

alter table daily_logs enable row level security;
create index if not exists daily_logs_user_idx on daily_logs(user_id, log_date);

drop policy if exists "daily_logs: crud own" on daily_logs;
create policy "daily_logs: crud own" on daily_logs for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- MIGRATION — safe to re-run this whole file any time, even after you've
-- already run it once. Everything below only adds what's missing.
-- ---------------------------------------------------------------------------

alter table profiles add column if not exists avatar_url text;
alter table profiles add column if not exists accent_color text not null default '#818cf8';
alter table profiles add column if not exists sound_enabled boolean not null default false;

-- habits — the recurring things you track daily (workout, water, etc.)
create table if not exists habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  kind text not null default 'checkbox' check (kind in ('checkbox','quantity')),
  target_quantity numeric,
  unit text,
  sort_order integer not null default 0,
  archived boolean not null default false,
  created_at timestamptz not null default now()
);

alter table habits enable row level security;
create index if not exists habits_user_idx on habits(user_id);

drop policy if exists "habits: crud own" on habits;
create policy "habits: crud own" on habits for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- habit_logs — one row per habit per day
create table if not exists habit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  habit_id uuid not null references habits(id) on delete cascade,
  log_date date not null,
  done boolean not null default false,
  quantity numeric,
  created_at timestamptz not null default now(),
  unique (habit_id, log_date)
);

alter table habit_logs enable row level security;
create index if not exists habit_logs_user_date_idx on habit_logs(user_id, log_date);

drop policy if exists "habit_logs: crud own" on habit_logs;
create policy "habit_logs: crud own" on habit_logs for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

