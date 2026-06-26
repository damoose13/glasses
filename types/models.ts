// Domain types for the Train feature, mirroring DATA_MODEL.md. These describe
// rows as the app consumes them. Full Supabase-generated types will be added in
// the schema step (run `supabase gen types typescript`) once the migration is
// applied; for now these hand-written types document the spine.

export type WeightRule =
  | {
      type: 'linear';
      /** First-session weight, used before any history exists (see DATA_MODEL.md). */
      start: number;
      increment: number;
      unit: 'lb' | 'kg';
      condition: 'all_target_reps_hit';
    }
  | { type: 'fixed'; weight: number };

export type Prescription = {
  exercise_id: string;
  sets: number;
  target_reps: number;
  weight_rule: WeightRule;
};

export type Exercise = {
  id: string;
  name: string;
  muscle_group: string | null;
  modality: string | null;
};

export type Program = {
  id: string;
  user_id: string;
  name: string;
  schedule: Record<string, unknown>;
};

export type ProgramDay = {
  id: string;
  program_id: string;
  day_index: number;
  prescriptions: Prescription[];
};

export type Workout = {
  id: string;
  user_id: string;
  program_day_id: string | null;
  started_at: string;
  completed_at: string | null;
};

export type WorkoutSet = {
  id: string;
  workout_id: string;
  exercise_id: string;
  set_index: number;
  prescribed_weight: number | null;
  prescribed_reps: number | null;
  actual_weight: number | null;
  actual_reps: number | null;
  completed_at: string | null;
};

export type WorkoutEvent = {
  id: string;
  user_id: string;
  pillar: string;
  event_type: string;
  source: string;
  confidence: number;
  payload: Record<string, unknown>;
  created_at: string;
};
