import { ladderStep } from './progression';
import type { Exercise, Profile } from './types';

export interface WarmupSet {
  label: string;
  weightKg: number | null;
  reps: number;
  exerciseId: string;
}

/**
 * Warm-up for the first compound lift of the day.
 *  Barbell: empty bar ×10, then ~40% ×8, 60% ×5, 80% ×3 (sets at or above the work weight are dropped).
 *  Dumbbells / machines: ~50% ×10, ~75% ×5.
 *  Bodyweight: one easy set of the next easier variation (or the same one) ×8–10.
 */
export function warmupSets(ex: Exercise, workWeightKg: number | null, p: Profile): WarmupSet[] {
  if (!ex.loaded || workWeightKg == null) {
    const easier = ladderStep(ex.id, -1, p) ?? ex;
    return [
      { label: `${easier.name} (easy)`, weightKg: null, reps: 10, exerciseId: easier.id },
      { label: `${ex.name} (easy pace)`, weightKg: null, reps: 5, exerciseId: ex.id },
    ];
  }

  const step = ex.region === 'lower' ? 2.5 : Math.max(1, p.upperIncrementKg);
  const roundTo = (x: number) => Math.round(x / step) * step;
  const out: WarmupSet[] = [];

  if (ex.barbell) {
    out.push({ label: 'Empty bar', weightKg: 20, reps: 10, exerciseId: ex.id });
    for (const [pct, reps] of [[0.4, 8], [0.6, 5], [0.8, 3]] as const) {
      const w = Math.max(20, roundTo(workWeightKg * pct));
      if (w >= workWeightKg || out.some((s) => s.weightKg === w)) continue;
      out.push({ label: `${Math.round(pct * 100)}%`, weightKg: w, reps, exerciseId: ex.id });
    }
    return out;
  }

  for (const [pct, reps] of [[0.5, 10], [0.75, 5]] as const) {
    const w = roundTo(workWeightKg * pct);
    if (w <= 0 || w >= workWeightKg || out.some((s) => s.weightKg === w)) continue;
    out.push({ label: `${Math.round(pct * 100)}%`, weightKg: w, reps, exerciseId: ex.id });
  }
  // Too light to split (e.g. 3 kg dumbbells): one easy set with the work weight.
  if (out.length === 0) out.push({ label: 'Easy set', weightKg: workWeightKg, reps: 8, exerciseId: ex.id });
  return out;
}
