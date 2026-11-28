import type { Profile } from './types';

// ---------------------------------------------------------------------------
// Realistic muscle-gain goals. Only offers what your training setup can
// plausibly deliver, so you never pick a goal you're bound to miss.
//
// Base lean-mass gain for men on a small surplus (kg/month):
//   new / on-and-off 0.35 · consistent 6–18 mo 0.25 · 1.5 y+ 0.15
// scaled by equipment, training days and session length. Women ≈ half.
// The scale shows more than the muscle: about 1.7 kg of body weight per
// kg of lean mass on a lean bulk (the rest is water, glycogen, a little fat).
// ---------------------------------------------------------------------------

const BASE_KG_PER_MONTH = { beginner: 0.35, early_intermediate: 0.25, intermediate: 0.15 } as const;
const EQUIPMENT_FACTOR = { gym: 1, home_dumbbells: 0.8, bodyweight: 0.75 } as const;
const DAYS_FACTOR: Record<number, number> = { 2: 0.7, 3: 0.9, 4: 1, 5: 1 };
export const SCALE_PER_LEAN_KG = 1.7;

export function minutesFactor(min: number): number {
  if (min <= 30) return 0.75;
  if (min <= 45) return 0.9;
  return 1;
}

export interface GoalFactor {
  label: string;
  factor: number;
}

/** Realistic lean mass gain per month for this setup, with the factors that shaped it. */
export function monthlyMuscleRate(p: Profile): { kgPerMonth: number; factors: GoalFactor[] } {
  const base = BASE_KG_PER_MONTH[p.experience];
  const eq = EQUIPMENT_FACTOR[p.equipment.mode];
  const days = DAYS_FACTOR[p.daysPerWeek] ?? 1;
  const mins = minutesFactor(p.sessionMinutes);
  const sex = p.sex === 'female' ? 0.5 : 1;
  const factors: GoalFactor[] = [
    { label: p.equipment.mode === 'gym' ? 'Full gym' : p.equipment.mode === 'home_dumbbells' ? 'Home, light weights' : 'Bodyweight only', factor: eq },
    { label: `${p.daysPerWeek} sessions / week`, factor: days },
    { label: `${p.sessionMinutes} min sessions`, factor: mins },
  ];
  if (sex !== 1) factors.push({ label: 'Female physiology', factor: sex });
  return { kgPerMonth: base * eq * days * mins * sex, factors };
}

export interface GoalOption {
  months: number;
  muscleKg: number;
  scaleKg: number;
}

/** Gains slow down over time; month 7–12 count at 80%. */
function leanGain(rate: number, months: number): number {
  const first = Math.min(months, 6) * rate;
  const later = Math.max(0, months - 6) * rate * 0.8;
  return first + later;
}

const roundHalf = (x: number) => Math.max(0.5, Math.round(x * 2) / 2);

export function goalOptions(p: Profile): GoalOption[] {
  const { kgPerMonth } = monthlyMuscleRate(p);
  return [3, 6, 12].map((months) => {
    const muscleKg = roundHalf(leanGain(kgPerMonth, months));
    return { months, muscleKg, scaleKg: roundHalf(muscleKg * SCALE_PER_LEAN_KG) };
  });
}

/** Expected body weight on a given date if the goal is on track (linear). */
export function expectedWeight(goal: NonNullable<Profile['muscleGoal']>, daysSinceStart: number): number {
  const totalDays = goal.months * 30.44;
  const k = Math.max(0, Math.min(1, daysSinceStart / totalDays));
  return goal.startWeightKg + goal.kg * SCALE_PER_LEAN_KG * k;
}

/** Monthly body-weight gain the goal implies, as a [min, max] target band for the check-in. */
export function goalGainBand(goal: NonNullable<Profile['muscleGoal']>): [number, number] {
  const perMonth = (goal.kg * SCALE_PER_LEAN_KG) / goal.months;
  const r = (x: number) => Math.round(x * 100) / 100;
  return [r(Math.max(0.1, perMonth * 0.7)), r(perMonth * 1.3)];
}
