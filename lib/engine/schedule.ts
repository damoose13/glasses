// Which program day comes next. Pure + deterministic.

/**
 * Phase 0 rotates through a program's days by how many workouts the user has completed
 * rather than by calendar date: 0 completed → day 0, then 1, 2, 0, 1, … This keeps
 * "today's workout" meaningful without a scheduler. `dayCount` must be positive.
 */
export function nextDayIndex(completedWorkouts: number, dayCount: number): number {
  if (dayCount <= 0) throw new Error('dayCount must be a positive integer');
  const i = Math.trunc(completedWorkouts) % dayCount;
  return i < 0 ? i + dayCount : i;
}
