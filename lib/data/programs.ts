// Program data layer: load (and on first run, create) the user's program, and assemble
// the "today's workout" view the Today screen renders. All Supabase access for programs
// lives here — screens call these helpers, never the client directly (CLAUDE.md).
import { prescribedWeight } from '@/lib/engine/prescribe';
import { nextDayIndex } from '@/lib/engine/schedule';
import type { Program, ProgramDay } from '@/types/models';

import { getExerciseMap } from './exercises';
import { DEFAULT_PROGRAM } from './seed-program';
import { supabase } from './supabase';

async function currentUserId(): Promise<string> {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  const id = data.session?.user.id;
  if (!id) throw new Error('Not signed in.');
  return id;
}

async function getProgramDays(programId: string): Promise<ProgramDay[]> {
  const { data, error } = await supabase
    .from('program_days')
    .select('*')
    .eq('program_id', programId)
    .order('day_index', { ascending: true });
  if (error) throw error;
  return (data ?? []) as ProgramDay[];
}

/**
 * The user's program with its days (ordered). Creates the seeded default program +
 * days on first call; idempotent thereafter. Inserts rely on RLS — user_id is set to
 * the signed-in user so the "own programs"/"own program_days" policies pass.
 */
export async function ensureDefaultProgram(): Promise<{ program: Program; days: ProgramDay[] }> {
  const userId = await currentUserId();

  // Idempotent get-or-create. Both writes are upserts with ON CONFLICT DO NOTHING, so
  // concurrent first runs (e.g. two devices) and retries after a partial failure
  // converge on one program + one set of days instead of duplicating or leaving a
  // half-seeded program. Relies on the unique constraints in 0001_init.sql:
  // programs(user_id, name) and program_days(program_id, day_index).
  const { error: progErr } = await supabase.from('programs').upsert(
    { user_id: userId, name: DEFAULT_PROGRAM.name, schedule: DEFAULT_PROGRAM.schedule },
    { onConflict: 'user_id,name', ignoreDuplicates: true },
  );
  if (progErr) throw progErr;

  // Read the program back — an ignore-duplicates upsert returns nothing on conflict.
  const { data: progRows, error: selErr } = await supabase
    .from('programs')
    .select('*')
    .eq('user_id', userId)
    .eq('name', DEFAULT_PROGRAM.name)
    .limit(1);
  if (selErr) throw selErr;
  const program = progRows?.[0] as Program | undefined;
  if (!program) throw new Error('Failed to create the default program.');

  // Seed (or repair) the days. Re-runs are no-ops thanks to the unique constraint, so a
  // program left dayless by an earlier partial failure self-heals on the next load.
  const dayRows = DEFAULT_PROGRAM.days.map((d) => ({
    program_id: program.id,
    day_index: d.day_index,
    prescriptions: d.prescriptions,
  }));
  const { error: daysErr } = await supabase
    .from('program_days')
    .upsert(dayRows, { onConflict: 'program_id,day_index', ignoreDuplicates: true });
  if (daysErr) throw daysErr;

  return { program, days: await getProgramDays(program.id) };
}

async function completedWorkoutCount(userId: string): Promise<number> {
  const { count, error } = await supabase
    .from('workouts')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId)
    .not('completed_at', 'is', null);
  if (error) throw error;
  return count ?? 0;
}

export type TodayItem = {
  exerciseId: string;
  exerciseName: string;
  sets: number;
  targetReps: number;
  weight: number;
  unit: 'lb' | 'kg';
};

export type TodayWorkout = {
  programName: string;
  dayLabel: string;
  dayNumber: number; // 1-based, for display
  dayCount: number;
  items: TodayItem[];
};

/**
 * Assemble today's prescribed workout: pick the next day in the rotation, resolve each
 * prescription's exercise name and starting weight. Read-only — logging the workout is
 * step 3.
 */
export async function getTodaysWorkout(): Promise<TodayWorkout> {
  const userId = await currentUserId();
  const [{ program, days }, exerciseMap, completed] = await Promise.all([
    ensureDefaultProgram(),
    getExerciseMap(),
    completedWorkoutCount(userId),
  ]);

  // ensureDefaultProgram self-heals a dayless program, so this should never be empty;
  // fail loudly rather than dereference an undefined day if it somehow is.
  if (days.length === 0) throw new Error('Program has no days — the seed may have failed.');

  const dayCount = days.length;
  const idx = nextDayIndex(completed, dayCount);
  const day = days.find((d) => d.day_index === idx) ?? days[0];
  if (!day) throw new Error('Could not resolve today’s program day.');
  const seedDay = DEFAULT_PROGRAM.days.find((d) => d.day_index === day.day_index);

  const items: TodayItem[] = day.prescriptions.map((p) => {
    const exercise = exerciseMap.get(p.exercise_id);
    // A missing exercise means the catalog drifted from the seed program or
    // 0002_seed_exercises.sql was never applied — surface it instead of rendering a
    // silent "Unknown exercise" row.
    if (!exercise) {
      throw new Error(
        `Exercise ${p.exercise_id} is not in the catalog. Apply supabase/migrations/0002_seed_exercises.sql.`,
      );
    }
    return {
      exerciseId: p.exercise_id,
      exerciseName: exercise.name,
      sets: p.sets,
      targetReps: p.target_reps,
      weight: prescribedWeight(p.weight_rule),
      unit: p.weight_rule.type === 'linear' ? p.weight_rule.unit : 'lb',
    };
  });

  return {
    programName: program.name,
    dayLabel: seedDay?.label ?? `Day ${day.day_index + 1}`,
    dayNumber: day.day_index + 1,
    dayCount,
    items,
  };
}
