-- ClearSet — initial schema (Phase 0)
-- Source of truth: DATA_MODEL.md. Apply via the Supabase SQL editor or CLI.
-- Two layers: the FitOS event spine (`events`) + the Train domain tables.
-- Row-Level Security is ON for every user-owned table from day one.

create extension if not exists "pgcrypto";

-- EVENTS (FitOS spine)
create table events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  pillar text not null,
  event_type text not null,
  source text not null default 'app',
  confidence real not null default 1.0,
  payload jsonb not null default '{}',
  created_at timestamptz not null default now()
);

-- EXERCISES (shared catalog)
create table exercises (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  muscle_group text,
  modality text
);

-- PROGRAMS
create table programs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  schedule jsonb not null default '{}',
  created_at timestamptz not null default now(),
  -- One program per (user, name): lets get-or-create upsert idempotently and stops
  -- concurrent first-runs creating duplicate default programs. Still allows a user
  -- to own several differently-named programs later.
  unique (user_id, name)
);

-- PROGRAM DAYS
create table program_days (
  id uuid primary key default gen_random_uuid(),
  program_id uuid not null references programs(id) on delete cascade,
  day_index int not null,
  prescriptions jsonb not null default '[]',
  -- One row per day in a program: makes the day-seed upsert idempotent and keeps the
  -- rotation honest (no duplicate day_index inflating the day count).
  unique (program_id, day_index)
);

-- WORKOUTS
create table workouts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  program_day_id uuid references program_days(id) on delete set null,
  started_at timestamptz not null default now(),
  completed_at timestamptz
);

-- SETS
create table sets (
  id uuid primary key default gen_random_uuid(),
  workout_id uuid not null references workouts(id) on delete cascade,
  exercise_id uuid not null references exercises(id),
  set_index int not null,
  prescribed_weight numeric,
  prescribed_reps int,
  actual_weight numeric,
  actual_reps int,
  completed_at timestamptz
);

-- ROW LEVEL SECURITY
alter table events       enable row level security;
alter table exercises    enable row level security;
alter table programs     enable row level security;
alter table program_days enable row level security;
alter table workouts     enable row level security;
alter table sets         enable row level security;

-- User owns their own rows
create policy "own events"   on events   for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own programs" on programs for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own workouts" on workouts for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Child tables: scope via their parent
create policy "own program_days" on program_days for all
  using (exists (select 1 from programs p where p.id = program_id and p.user_id = auth.uid()))
  with check (exists (select 1 from programs p where p.id = program_id and p.user_id = auth.uid()));

create policy "own sets" on sets for all
  using (exists (select 1 from workouts w where w.id = workout_id and w.user_id = auth.uid()))
  with check (exists (select 1 from workouts w where w.id = workout_id and w.user_id = auth.uid()));

-- Exercises: shared read for signed-in users
create policy "read exercises" on exercises for select using (auth.role() = 'authenticated');
