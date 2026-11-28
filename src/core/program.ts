import { EXERCISES, LADDERS, getExercise, isAvailable } from './exercises';
import type { Exercise, Experience, Pattern, Profile, Program, ProgramDay, Slot, Split } from './types';

// ---------------------------------------------------------------------------
// Rule-based program generator.
//   2–3 days → full body A/B (alternating)
//   4 days   → upper / lower ×2
//   5 days   → upper / lower ×2 + a full-body day
// Each day = 2–4 compound "main" lifts + 1–2 accessories that fit the time.
// ---------------------------------------------------------------------------

interface DayTemplate {
  key: string;
  name: string;
  main: Pattern[];
  /** In priority order; added while the session still fits the time budget. */
  accessories: Pattern[];
}

const FULL_A: DayTemplate = { key: 'A', name: 'Full Body A', main: ['squat', 'h_push', 'h_pull'], accessories: ['chest', 'shoulders', 'triceps', 'calves'] };
const FULL_B: DayTemplate = { key: 'B', name: 'Full Body B', main: ['hinge', 'v_push', 'v_pull'], accessories: ['single_leg', 'biceps', 'hamstring'] };
const FULL_C: DayTemplate = { key: 'C', name: 'Full Body C', main: ['squat', 'h_push', 'h_pull'], accessories: ['biceps', 'shoulders'] };
const UPPER_A: DayTemplate = { key: 'UA', name: 'Upper A', main: ['h_push', 'h_pull', 'v_push', 'v_pull'], accessories: ['chest', 'biceps', 'triceps', 'shoulders'] };
const LOWER_A: DayTemplate = { key: 'LA', name: 'Lower A', main: ['squat', 'hinge'], accessories: ['single_leg', 'hamstring', 'calves'] };
const UPPER_B: DayTemplate = { key: 'UB', name: 'Upper B', main: ['v_push', 'v_pull', 'h_push', 'h_pull'], accessories: ['shoulders', 'triceps', 'biceps'] };
const LOWER_B: DayTemplate = { key: 'LB', name: 'Lower B', main: ['hinge', 'squat'], accessories: ['hamstring', 'calves', 'single_leg'] };

function splitFor(days: number): { split: Split; label: string; templates: DayTemplate[] } {
  if (days <= 3) return { split: 'full_body', label: `Full body, ${days}×/week (A/B alternating)`, templates: [FULL_A, FULL_B] };
  if (days === 4) return { split: 'upper_lower', label: 'Upper / Lower, 4×/week', templates: [UPPER_A, LOWER_A, UPPER_B, LOWER_B] };
  return { split: 'upper_lower_full', label: 'Upper / Lower + Full body, 5×/week', templates: [UPPER_A, LOWER_A, FULL_C, UPPER_B, LOWER_B] };
}

/** Gym: preferred exercise per pattern, best first. */
const GYM_PREFERENCE: Partial<Record<Pattern, string[]>> = {
  squat: ['back_squat', 'goblet_squat', 'leg_press'],
  hinge: ['romanian_deadlift', 'db_rdl', 'hip_thrust_barbell'],
  h_push: ['bench_press', 'db_bench_press'],
  v_push: ['overhead_press', 'db_shoulder_press'],
  h_pull: ['barbell_row', 'db_row', 'cable_row'],
  v_pull: ['lat_pulldown', 'pullup', 'chinup'],
  hamstring: ['leg_curl', 'slider_leg_curl'],
  shoulders: ['db_lateral_raise'],
  biceps: ['db_curl', 'db_hammer_curl'],
  triceps: ['cable_pushdown', 'db_overhead_extension'],
  chest: ['twister_chest_squeeze'],
};

/** Home: which ladder step to start on, by experience [beginner, early-int, intermediate]. */
const HOME_START: Partial<Record<Pattern, [number, number, number]>> = {
  squat: [1, 2, 3],
  hinge: [0, 1, 2],
  h_push: [0, 1, 2],
  v_push: [0, 0, 1],
  h_pull: [0, 1, 2],
  v_pull: [0, 0, 1],
  triceps: [0, 1, 2],
  calves: [0, 0, 1],
};

/** Home accessories that use the light dumbbells (no ladder of their own). */
const HOME_LOADED: Partial<Record<Pattern, string[]>> = {
  shoulders: ['db_lateral_raise'],
  biceps: ['db_curl', 'db_hammer_curl'],
  chest: ['twister_chest_squeeze'],
  hamstring: ['slider_leg_curl', 'db_single_leg_rdl'],
};

/** If nothing for a pattern is available at home, fill it with a related pattern. */
const HOME_FALLBACK: Partial<Record<Pattern, Pattern>> = {
  v_pull: 'h_pull',
};

const EXP_INDEX: Record<Experience, number> = { beginner: 0, early_intermediate: 1, intermediate: 2 };

function pickFromLadder(ladderKey: string, startIndex: number, p: Profile, exclude: Set<string>): Exercise | null {
  const steps = LADDERS[ladderKey];
  if (!steps) return null;
  const start = Math.min(startIndex, steps.length - 1);
  // Try the target step, then easier steps, then harder ones.
  const order = [start, ...range(start - 1, -1, -1), ...range(start + 1, steps.length, 1)];
  for (const i of order) {
    const ex = getExercise(steps[i]);
    if (isAvailable(ex, p) && !exclude.has(ex.id)) return ex;
  }
  return null;
}

function range(from: number, to: number, step: number): number[] {
  const out: number[] = [];
  for (let i = from; step > 0 ? i < to : i > to; i += step) out.push(i);
  return out;
}

export function pickExercise(pattern: Pattern, p: Profile, exclude: Set<string> = new Set()): Exercise | null {
  const ok = (id: string) => {
    const ex = getExercise(id);
    return isAvailable(ex, p) && !exclude.has(id) ? ex : null;
  };

  if (p.equipment.mode === 'gym') {
    for (const id of GYM_PREFERENCE[pattern] ?? []) {
      const ex = ok(id);
      if (ex) return ex;
    }
  } else {
    const loaded = HOME_LOADED[pattern];
    if (loaded) {
      for (const id of loaded) {
        const ex = ok(id);
        if (ex) return ex;
      }
    }
    const start = HOME_START[pattern]?.[EXP_INDEX[p.experience]] ?? 0;
    const fromLadder = pickFromLadder(pattern, start, p, exclude);
    if (fromLadder) return fromLadder;
  }

  // Anything else of this pattern that is available.
  const any = EXERCISES.find((e) => e.pattern === pattern && isAvailable(e, p) && !exclude.has(e.id));
  if (any) return any;

  const fb = HOME_FALLBACK[pattern];
  return fb ? pickExercise(fb, p, exclude) : null;
}

// --- Starting weights (loaded exercises only) -----------------------------

/** Barbell lifts for early-intermediates: fraction of body weight. Beginners start with the empty bar. */
const BW_FRACTION: Record<string, number> = {
  back_squat: 0.6, romanian_deadlift: 0.6, deadlift: 0.8, hip_thrust_barbell: 0.6,
  bench_press: 0.45, barbell_row: 0.4, overhead_press: 0.3,
};

/** Other gym lifts [beginner, early-intermediate] in kg (per dumbbell for dumbbells). */
const FIXED_START: Record<string, [number, number]> = {
  goblet_squat: [12, 16], leg_press: [40, 60], db_rdl: [10, 14],
  db_bench_press: [10, 14], db_row: [10, 14], db_shoulder_press: [8, 10],
  cable_row: [25, 35], lat_pulldown: [25, 35], leg_curl: [15, 20], cable_pushdown: [10, 15],
  db_lateral_raise: [4, 5], db_curl: [6, 8], db_hammer_curl: [6, 8], db_overhead_extension: [6, 8],
};

const floorTo = (x: number, step: number) => Math.floor(x / step) * step;

export function startingWeight(ex: Exercise, p: Profile): number | null {
  if (!ex.loaded) return null;
  if (p.equipment.mode !== 'gym') {
    const owned = [...p.equipment.dumbbellsKg].sort((a, b) => a - b);
    return owned[0] ?? null;
  }
  const lvl = p.experience === 'beginner' ? 0 : 1;
  const boost = p.experience === 'intermediate' ? 1.2 : 1;
  if (ex.barbell) {
    if (lvl === 0) return 20;
    return Math.max(20, floorTo(p.weightKg * (BW_FRACTION[ex.id] ?? 0.4) * boost, 2.5));
  }
  const guess = FIXED_START[ex.id]?.[lvl] ?? 5;
  return floorTo(guess * boost, ex.region === 'lower' ? 2.5 : 1) || guess;
}

// --- Time budget ----------------------------------------------------------

const WORK_SEC_PER_SET = 45;
const WARMUP_SEC = 5 * 60;

export function estimateMinutes(slots: Pick<Slot, 'sets' | 'restSec'>[]): number {
  const sec = WARMUP_SEC + slots.reduce((t, s) => t + s.sets * (WORK_SEC_PER_SET + s.restSec), 0);
  return Math.round(sec / 60);
}

function makeSlot(id: string, pattern: Pattern, role: Slot['role'], ex: Exercise, sets: number, p: Profile): Slot {
  return {
    id, pattern, role, exerciseId: ex.id, sets,
    repMin: ex.repRange[0], repMax: ex.repRange[1], restSec: ex.restSec,
    startWeightKg: startingWeight(ex, p),
  };
}

export function buildDay(t: DayTemplate, p: Profile): ProgramDay {
  const mainSets = p.sessionMinutes >= 75 ? 4 : 3;
  const accSets = p.sessionMinutes <= 45 ? 2 : 3;
  const used = new Set<string>();
  const slots: Slot[] = [];
  let n = 1;

  for (const pattern of t.main) {
    const ex = pickExercise(pattern, p, used);
    if (!ex) continue;
    used.add(ex.id);
    slots.push(makeSlot(`${t.key}-${n++}`, pattern, 'main', ex, mainSets, p));
  }

  let accessories = 0;
  for (const pattern of t.accessories) {
    if (accessories >= 2) break;
    const ex = pickExercise(pattern, p, used);
    if (!ex) continue;
    const slot = makeSlot(`${t.key}-${n}`, pattern, 'accessory', ex, accSets, p);
    if (estimateMinutes([...slots, slot]) > p.sessionMinutes) continue;
    used.add(ex.id);
    slots.push(slot);
    n++;
    accessories++;
  }

  // Spare time? Give the main lifts a 4th set (more volume = more growth).
  const bumped = slots.map((s) => (s.role === 'main' && s.sets < 4 ? { ...s, sets: 4 } : s));
  if (mainSets < 4 && estimateMinutes(bumped) <= p.sessionMinutes) return { id: t.key, name: t.name, slots: bumped };

  return { id: t.key, name: t.name, slots };
}

export function generateProgram(p: Profile): Program {
  const { split, label, templates } = splitFor(p.daysPerWeek);
  const days = templates.map((t) => buildDay(t, p));

  const notes: string[] = [];
  if (split === 'full_body') {
    notes.push(`With ${p.daysPerWeek} days a week, full-body sessions hit every muscle ${p.daysPerWeek === 2 ? 'twice' : 'about 3 times'} a week. That's the best fit for building muscle at your level.`);
  } else if (split === 'upper_lower') {
    notes.push('With 4 days, upper/lower lets each session go deeper while every muscle is still trained twice a week.');
  } else {
    notes.push('With 5 days, you get two upper/lower rounds plus one extra full-body day for more weekly volume.');
  }
  if (p.equipment.mode !== 'gym') {
    notes.push('At home, most exercises progress by reps, then by moving to a harder variation (e.g. incline push-up → push-up → decline push-up). Same idea as adding weight.');
    if (!p.equipment.pullupBar) notes.push('No pull-up bar: pulling days use rows instead. A doorway pull-up bar (~€25) is the single best upgrade for your back and arms.');
    const maxDb = Math.max(0, ...p.equipment.dumbbellsKg);
    if (p.equipment.powerTwister) notes.push('Your Power Twister trains the chest squeeze (arms coming together) that push-ups barely hit. It has one fixed resistance, so you progress by reps, then by slowing it down.');
    if (p.equipment.mode === 'home_dumbbells' && maxDb < 12) notes.push(`Your ${maxDb} kg dumbbells are used for high-rep shoulder and arm work, where light weight taken close to failure still builds muscle.`);
  }
  return { split, splitLabel: label, days, rationale: notes.join(' ') };
}

/** Which program day comes next, given the id of the last completed day. */
export function nextDayIndex(program: Program, lastDayId: string | null): number {
  if (!lastDayId) return 0;
  const i = program.days.findIndex((d) => d.id === lastDayId);
  return i < 0 ? 0 : (i + 1) % program.days.length;
}
