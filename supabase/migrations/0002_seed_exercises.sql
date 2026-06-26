-- ClearSet — seed the shared exercise catalog (Phase 0, step 2)
-- Apply after 0001_init.sql, via the Supabase SQL editor or CLI.
--
-- `exercises` is a shared, read-only catalog (no user_id; readable by any signed-in
-- user). These fixed UUIDs MUST match EXERCISE_IDS in lib/data/seed-program.ts — the
-- seeded program's prescriptions reference exercises by id. Re-running is safe
-- (on conflict do nothing).

insert into exercises (id, name, muscle_group, modality) values
  ('11111111-1111-4111-8111-111111111111', 'Back Squat',          'legs',      'barbell'),
  ('22222222-2222-4222-8222-222222222222', 'Bench Press',         'chest',     'barbell'),
  ('33333333-3333-4333-8333-333333333333', 'Incline Bench Press', 'chest',     'barbell'),
  ('44444444-4444-4444-8444-444444444444', 'Barbell Row',         'back',      'barbell'),
  ('55555555-5555-4555-8555-555555555555', 'Overhead Press',      'shoulders', 'barbell'),
  ('66666666-6666-4666-8666-666666666666', 'Deadlift',            'back',      'barbell')
on conflict (id) do nothing;
