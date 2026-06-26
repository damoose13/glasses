// Read access to the shared exercise catalog. Seeded via SQL (0002_seed_exercises.sql);
// read-only from the app (RLS allows any signed-in user to SELECT).
import type { Exercise } from '@/types/models';

import { supabase } from './supabase';

export async function getExercises(): Promise<Exercise[]> {
  const { data, error } = await supabase.from('exercises').select('*');
  if (error) throw error;
  return (data ?? []) as Exercise[];
}

/** Catalog keyed by id, for resolving names when rendering prescriptions. */
export async function getExerciseMap(): Promise<Map<string, Exercise>> {
  const exercises = await getExercises();
  return new Map(exercises.map((e) => [e.id, e]));
}
