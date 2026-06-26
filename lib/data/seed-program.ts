// The seeded starter program: a 3-day full-body linear progression.
//
// EXERCISE_IDS are fixed UUIDs that MUST match the shared `exercises` catalog seeded
// in supabase/migrations/0002_seed_exercises.sql — the program's prescriptions
// reference exercises by id, so the two files are kept in lockstep by hand. The
// exercise catalog is shared (seeded via SQL); the program itself is per-user and
// created on first run (see programs.ts).

import type { WeightRule } from '@/types/models';

export const EXERCISE_IDS = {
  backSquat: '11111111-1111-4111-8111-111111111111',
  benchPress: '22222222-2222-4222-8222-222222222222',
  inclineBench: '33333333-3333-4333-8333-333333333333',
  barbellRow: '44444444-4444-4444-8444-444444444444',
  overheadPress: '55555555-5555-4555-8555-555555555555',
  deadlift: '66666666-6666-4666-8666-666666666666',
} as const;

export type SeedExercise = {
  id: string;
  name: string;
  muscle_group: string;
  modality: 'barbell';
};

// The catalog rows, mirrored in 0002_seed_exercises.sql. Exported so a future
// "gen types" step / tests can assert the TS and SQL stay in sync.
export const SEED_EXERCISES: SeedExercise[] = [
  { id: EXERCISE_IDS.backSquat, name: 'Back Squat', muscle_group: 'legs', modality: 'barbell' },
  { id: EXERCISE_IDS.benchPress, name: 'Bench Press', muscle_group: 'chest', modality: 'barbell' },
  { id: EXERCISE_IDS.inclineBench, name: 'Incline Bench Press', muscle_group: 'chest', modality: 'barbell' },
  { id: EXERCISE_IDS.barbellRow, name: 'Barbell Row', muscle_group: 'back', modality: 'barbell' },
  { id: EXERCISE_IDS.overheadPress, name: 'Overhead Press', muscle_group: 'shoulders', modality: 'barbell' },
  { id: EXERCISE_IDS.deadlift, name: 'Deadlift', muscle_group: 'back', modality: 'barbell' },
];

// Most lifts add 5 lb when all target reps were hit; the deadlift jumps 10.
function linear(start: number, increment = 5): WeightRule {
  return { type: 'linear', start, increment, unit: 'lb', condition: 'all_target_reps_hit' };
}

export type SeedPrescription = {
  exercise_id: string;
  sets: number;
  target_reps: number;
  weight_rule: WeightRule;
};

export type SeedProgramDay = {
  day_index: number;
  label: string;
  prescriptions: SeedPrescription[];
};

export type SeedProgram = {
  name: string;
  // `schedule` is stored on the program row (jsonb). Phase 0 rotates through days by
  // workout count rather than calendar, so this just records the rotation length.
  schedule: { type: 'rotation'; days: number };
  days: SeedProgramDay[];
};

export const DEFAULT_PROGRAM: SeedProgram = {
  name: 'Full Body 3-Day',
  schedule: { type: 'rotation', days: 3 },
  days: [
    {
      day_index: 0,
      label: 'Day A',
      prescriptions: [
        { exercise_id: EXERCISE_IDS.backSquat, sets: 3, target_reps: 5, weight_rule: linear(95) },
        { exercise_id: EXERCISE_IDS.benchPress, sets: 3, target_reps: 5, weight_rule: linear(95) },
        { exercise_id: EXERCISE_IDS.barbellRow, sets: 3, target_reps: 5, weight_rule: linear(95) },
      ],
    },
    {
      day_index: 1,
      label: 'Day B',
      prescriptions: [
        { exercise_id: EXERCISE_IDS.backSquat, sets: 3, target_reps: 5, weight_rule: linear(100) },
        { exercise_id: EXERCISE_IDS.overheadPress, sets: 3, target_reps: 5, weight_rule: linear(65) },
        { exercise_id: EXERCISE_IDS.deadlift, sets: 1, target_reps: 5, weight_rule: linear(135, 10) },
      ],
    },
    {
      day_index: 2,
      label: 'Day C',
      prescriptions: [
        { exercise_id: EXERCISE_IDS.backSquat, sets: 3, target_reps: 5, weight_rule: linear(105) },
        { exercise_id: EXERCISE_IDS.inclineBench, sets: 3, target_reps: 5, weight_rule: linear(75) },
        { exercise_id: EXERCISE_IDS.barbellRow, sets: 3, target_reps: 5, weight_rule: linear(100) },
      ],
    },
  ],
};
