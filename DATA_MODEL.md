# ClearSet — Data Model (Phase 0)

Two layers: the **FitOS event spine** (one cross-cutting `events` table, so every part of
the system writes to a common timeline) and the **Train domain tables** (the actual
workout data). Keep the event system minimal in Phase 0 — one event type is enough to
populate the spine.

Every user-owned table has a `user_id` and **Row-Level Security ON**, with a policy that a
user can read/write only their own rows.

## Tables

### events — the FitOS spine
| column | type | notes |
|---|---|---|
| id | uuid | pk |
| user_id | uuid | fk → auth.users |
| pillar | text | e.g. `'train'` |
| event_type | text | e.g. `'workout_completed'` |
| source | text | e.g. `'app'` |
| confidence | real | default 1.0 |
| payload | jsonb | event-specific data |
| created_at | timestamptz | default now() |

### exercises — shared catalog (no user_id; readable by any signed-in user)
`id`, `name`, `muscle_group`, `modality` (e.g. `'barbell'`, `'dumbbell'`, `'machine'`)

### programs
`id`, `user_id`, `name`, `schedule` (jsonb)

### program_days
`id`, `program_id`, `day_index`, `prescriptions` (jsonb: array of
`{exercise_id, sets, target_reps, weight_rule}`)

### workouts
`id`, `user_id`, `program_day_id`, `started_at`, `completed_at` (null until done)

### sets
`id`, `workout_id`, `exercise_id`, `set_index`, `prescribed_weight`, `prescribed_reps`,
`actual_weight` (null until logged), `actual_reps` (null until logged), `completed_at`

## Migration SQL (Supabase / Postgres)

```sql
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
  unique (user_id, name)  -- one program per (user, name); enables idempotent get-or-create
);

-- PROGRAM DAYS
create table program_days (
  id uuid primary key default gen_random_uuid(),
  program_id uuid not null references programs(id) on delete cascade,
  day_index int not null,
  prescriptions jsonb not null default '[]',
  unique (program_id, day_index)  -- one row per day; keeps the rotation count honest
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
```

## The "predict" logic (`weight_rule`)
Each prescription carries a `weight_rule` describing how to set next session's weight from
last session's actuals. Phase 0 keeps this rules-based and simple, e.g.:

- `{ "type": "linear", "start": 95, "increment": 5, "unit": "lb", "condition": "all_target_reps_hit" }`
  → first session prescribes `start`; thereafter add 5 lb when the lifter hit all target
  reps last time, otherwise repeat the weight. (`start` is the first-session weight used
  before any history exists.)
- `{ "type": "fixed", "weight": 135 }` → always prescribe 135.

The engine in `/lib/engine` reads the most recent completed `sets` for that exercise and
applies the rule to produce `prescribed_weight` / `prescribed_reps` for today. With no
history yet (Phase 0, step 2), it falls back to the rule's `start`/`weight`. Keep it
deterministic and rules-based — no ML, no LLM (see CLAUDE.md).

## On workout completion
When a workout's `completed_at` is set, write ONE row to `events`:

```json
{ "pillar": "train", "event_type": "workout_completed", "source": "app",
  "payload": { "workout_id": "...", "volume": 0, "prs": [] } }
```

This keeps the FitOS spine populated from day one without over-building it. Resist adding
more event types until a later phase needs them.
