import { LADDERS, getExercise, isAvailable, ladderOf } from './exercises';
import { startingWeight } from './program';
import type { Exercise, Profile, SetLog, Slot } from './types';

// ---------------------------------------------------------------------------
// Double progression, fully transparent.
//
// After each session, for each exercise:
//  • Hit the TOP of the rep range on every prescribed set →
//      loaded:      add weight (+2.5 kg lower body, +upperIncrement upper body;
//                   home dumbbells: next pair you own)
//      bodyweight / out of weight: move up one step on the variation ladder
//  • Any set BELOW the bottom of the range → a "miss". Keep the target.
//      3rd miss in a row → deload 10% (bodyweight: one ladder step down).
//  • Otherwise (in range) → same target, beat last time by a rep. Miss streak resets.
// Every decision carries a plain-English reason.
// ---------------------------------------------------------------------------

export const LOWER_BODY_INCREMENT_KG = 2.5;
export const MISSES_BEFORE_DELOAD = 3;
export const DELOAD_FRACTION = 0.1;

export interface SlotState {
  exerciseId: string;
  weightKg: number | null;
  sets: number;
  repMin: number;
  repMax: number;
  missStreak: number;
}

export type DecisionKind =
  | 'first'
  | 'skipped'
  | 'increase'
  | 'level_up'
  | 'maxed'
  | 'hold'
  | 'miss'
  | 'deload'
  | 'level_down';

export interface Decision {
  state: SlotState;
  kind: DecisionKind;
  reason: string;
}

export function initialState(slot: Slot): SlotState {
  return {
    exerciseId: slot.exerciseId,
    weightKg: slot.startWeightKg,
    sets: slot.sets,
    repMin: slot.repMin,
    repMax: slot.repMax,
    missStreak: 0,
  };
}

export function firstTimeDecision(state: SlotState): Decision {
  const ex = getExercise(state.exerciseId);
  const w = state.weightKg != null ? ` at ${fmtKg(state.weightKg)}` : '';
  return {
    state,
    kind: 'first',
    reason: `First time doing ${ex.name}: aim for ${state.sets}×${state.repMin}–${state.repMax}${w} and stop each set with about 2 reps left in the tank. Today calibrates your starting point.`,
  };
}

// --- Weight helpers --------------------------------------------------------

export function incrementFor(ex: Exercise, p: Profile): number {
  return ex.region === 'lower' ? LOWER_BODY_INCREMENT_KG : p.upperIncrementKg;
}

function ownedDumbbells(p: Profile): number[] {
  return [...p.equipment.dumbbellsKg].sort((a, b) => a - b);
}

/** Next heavier weight, or null if you have nothing heavier. */
export function nextWeightUp(ex: Exercise, w: number, p: Profile): number | null {
  if (p.equipment.mode === 'gym') return round2(w + incrementFor(ex, p));
  return ownedDumbbells(p).find((d) => d > w) ?? null;
}

/** ~10% lighter, rounded to a loadable weight; null if nothing lighter exists. */
export function deloadWeight(ex: Exercise, w: number, p: Profile): number | null {
  if (p.equipment.mode === 'gym') {
    const step = incrementFor(ex, p);
    let next = Math.round((w * (1 - DELOAD_FRACTION)) / step) * step;
    if (next >= w) next = w - step;
    const floor = ex.barbell ? 20 : step;
    next = Math.max(floor, round2(next));
    return next < w ? next : null;
  }
  const lighter = ownedDumbbells(p).filter((d) => d < w);
  return lighter.length ? lighter[lighter.length - 1] : null;
}

/** Next available step up (dir=1) or down (dir=-1) the ladder, skipping what you can't do. */
export function ladderStep(exerciseId: string, dir: 1 | -1, p: Profile): Exercise | null {
  const pos = ladderOf(exerciseId);
  if (!pos) return null;
  const steps = LADDERS[pos.key];
  for (let i = pos.index + dir; i >= 0 && i < steps.length; i += dir) {
    const ex = getExercise(steps[i]);
    if (isAvailable(ex, p)) return ex;
  }
  return null;
}

// --- Formatting ------------------------------------------------------------

const round2 = (x: number) => Math.round(x * 100) / 100;
export const fmtKg = (w: number) => `${+w.toFixed(2)} kg`;

export function fmtSets(sets: SetLog[]): string {
  const reps = sets.map((s) => s.reps);
  if (reps.length > 1 && reps.every((r) => r === reps[0])) return `${reps.length}×${reps[0]}`;
  return reps.join(', ');
}

/** One-tap swap: switch a slot to another exercise with its own rep range and starting weight. */
export function swapState(prev: SlotState, exerciseId: string, p: Profile): SlotState {
  return switchTo(getExercise(exerciseId), prev, p);
}

function switchTo(ex: Exercise, prev: SlotState, p: Profile): SlotState {
  return {
    exerciseId: ex.id,
    weightKg: ex.loaded ? startingWeight(ex, p) : null,
    sets: prev.sets,
    repMin: ex.repRange[0],
    repMax: ex.repRange[1],
    missStreak: 0,
  };
}

// --- The engine ------------------------------------------------------------

/**
 * Decide next session's target for one exercise slot.
 * @param state  the target that was prescribed last session
 * @param logged the sets actually performed last session
 */
export function decideNext(state: SlotState, logged: SetLog[], p: Profile): Decision {
  const ex = getExercise(state.exerciseId);
  const sets = logged.filter((s) => s.reps > 0);

  if (sets.length === 0) {
    return { state, kind: 'skipped', reason: `Not logged last time → same target as before.` };
  }

  // The weight you actually used counts, even if you changed it mid-session.
  const usedWeight = ex.loaded ? (sets.find((s) => s.weightKg != null)?.weightKg ?? state.weightKg) : null;
  const base: SlotState = { ...state, weightKg: usedWeight };
  const done = fmtSets(sets);
  const hitTop = sets.length >= state.sets && sets.every((s) => s.reps >= state.repMax);
  const missed = sets.some((s) => s.reps < state.repMin);

  // 1. Top of the range on every set → progress.
  if (hitTop) {
    if (ex.loaded && usedWeight != null) {
      const up = nextWeightUp(ex, usedWeight, p);
      if (up != null) {
        const inc = round2(up - usedWeight);
        return {
          state: { ...base, weightKg: up, missStreak: 0 },
          kind: 'increase',
          reason: `You hit ${done} last time (top of ${state.repMin}–${state.repMax}) → +${fmtKg(inc)}: ${fmtKg(usedWeight)} → ${fmtKg(up)}.`,
        };
      }
      const harder = ladderStep(ex.id, 1, p);
      if (harder) {
        return {
          state: switchTo(harder, base, p),
          kind: 'level_up',
          reason: `You hit ${done} with your heaviest dumbbells (${fmtKg(usedWeight)}) → move up to ${harder.name}.`,
        };
      }
      return {
        state: { ...base, missStreak: 0 },
        kind: 'maxed',
        reason: `You hit ${done} at ${fmtKg(usedWeight)}, the heaviest you have → keep it, but lower each rep over 3–4 s and pause 1 s at the hardest point. Heavier dumbbells would unlock more growth here.`,
      };
    }
    const harder = ladderStep(ex.id, 1, p);
    if (harder) {
      return {
        state: switchTo(harder, base, p),
        kind: 'level_up',
        reason: `You hit ${done} on ${ex.name} (top of the range) → move up to ${harder.name}. Expect fewer reps at first; that's normal.`,
      };
    }
    return {
      state: { ...base, missStreak: 0 },
      kind: 'maxed',
      reason: `You hit ${done} on the hardest version available → make it harder with a 3 s lowering and a 2 s pause at the bottom.`,
    };
  }

  // 2. Below the bottom of the range → miss.
  if (missed) {
    const streak = state.missStreak + 1;
    const worst = Math.min(...sets.map((s) => s.reps));
    if (streak < MISSES_BEFORE_DELOAD) {
      const what = usedWeight != null ? fmtKg(usedWeight) : ex.name;
      const warn = streak === MISSES_BEFORE_DELOAD - 1 ? ' One more miss in a row and we deload.' : ' Rest, sleep and eat well; it usually comes next time.';
      return {
        state: { ...base, missStreak: streak },
        kind: 'miss',
        reason: `You did ${done}: one set fell to ${worst}, below the ${state.repMin}-rep minimum (miss ${streak} of ${MISSES_BEFORE_DELOAD}) → keep ${what}.${warn}`,
      };
    }
    // 3rd miss in a row → deload.
    if (ex.loaded && usedWeight != null) {
      const lighter = deloadWeight(ex, usedWeight, p);
      if (lighter != null) {
        return {
          state: { ...base, weightKg: lighter, missStreak: 0 },
          kind: 'deload',
          reason: `${MISSES_BEFORE_DELOAD} sessions in a row below ${state.repMin} reps → deload ~10%: ${fmtKg(usedWeight)} → ${fmtKg(lighter)}. You'll build back past it within a few weeks.`,
        };
      }
    }
    const easier = ladderStep(ex.id, -1, p);
    if (easier) {
      return {
        state: switchTo(easier, base, p),
        kind: 'level_down',
        reason: `${MISSES_BEFORE_DELOAD} sessions in a row below ${state.repMin} reps → step back to ${easier.name} and build up again with clean reps.`,
      };
    }
    return {
      state: { ...base, missStreak: 0 },
      kind: 'deload',
      reason: `${MISSES_BEFORE_DELOAD} sessions in a row below ${state.repMin} reps, and there's no easier step → do one set fewer this week, then build back up.`,
    };
  }

  // 3. In range → same target, beat it by a rep.
  const target = `${state.sets}×${state.repMax}`;
  const what = usedWeight != null ? `same weight (${fmtKg(usedWeight)})` : `same exercise`;
  return {
    state: { ...base, missStreak: 0 },
    kind: 'hold',
    reason: `You did ${done} (goal: ${target}) → ${what}. Add a rep to any set you can.`,
  };
}
