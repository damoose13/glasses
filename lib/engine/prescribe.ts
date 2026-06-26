// The progression engine (see DATA_MODEL.md → "predict" logic). Pure + deterministic:
// no IO, no ML, no LLM. Kept here so it stays trivially unit-testable.
import type { WeightRule } from '@/types/models';

/**
 * The prescribed weight for the NEXT session of a lift.
 *
 * Phase 0, step 2: with no completed history yet, this returns the rule's starting
 * weight (`linear.start` / `fixed.weight`). Step 5 extends it to read the most recent
 * completed sets and apply the rule (add `increment` when `condition` was met, else
 * repeat).
 */
export function prescribedWeight(rule: WeightRule): number {
  switch (rule.type) {
    case 'fixed':
      return rule.weight;
    case 'linear':
      return rule.start;
  }
}
