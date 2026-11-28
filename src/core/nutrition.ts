import { goalGainBand } from './goal';
import type { ActivityLevel, Experience, Goal, Profile } from './types';

// Mifflin-St Jeor resting energy (BMR), kcal/day.
export function bmr(p: Pick<Profile, 'sex' | 'weightKg' | 'heightCm' | 'age'>): number {
  const base = 10 * p.weightKg + 6.25 * p.heightCm - 5 * p.age;
  return p.sex === 'male' ? base + 5 : base - 161;
}

/** Daily-life multiplier, NOT counting training. */
export const ACTIVITY_BASE: Record<ActivityLevel, number> = {
  sedentary: 1.2, // desk job, little walking
  light: 1.375, // some walking, on your feet a bit
  moderate: 1.5, // on your feet most of the day
  very_active: 1.65, // physical job
};

export const ACTIVITY_LABEL: Record<ActivityLevel, string> = {
  sedentary: 'mostly sitting',
  light: 'lightly active',
  moderate: 'on your feet most of the day',
  very_active: 'physical job',
};

/** Each weekly strength session adds roughly this much to the multiplier. */
export const PER_TRAINING_DAY = 0.035;

export function activityFactor(activity: ActivityLevel, daysPerWeek: number): number {
  return Math.min(1.9, ACTIVITY_BASE[activity] + PER_TRAINING_DAY * daysPerWeek);
}

const SURPLUS: Record<Goal, Record<Experience, number>> = {
  // Beginners can use a bigger surplus because they build muscle faster.
  muscle_gain: { beginner: 450, early_intermediate: 400, intermediate: 300 },
  recomp: { beginner: 0, early_intermediate: 0, intermediate: 0 },
  strength: { beginner: 200, early_intermediate: 200, intermediate: 150 },
};

const PROTEIN_G_PER_KG: Record<Goal, number> = {
  muscle_gain: 1.8,
  recomp: 2.0,
  strength: 1.8,
};

/** Target change in body weight, kg per month [min, max]. */
const GAIN_RATE: Record<Goal, [number, number]> = {
  muscle_gain: [0.25, 0.5],
  recomp: [-0.25, 0.25],
  strength: [0, 0.25],
};

export interface NutritionTargets {
  bmr: number;
  factor: number;
  maintenance: number;
  surplus: number;
  calories: number;
  proteinG: number;
  proteinRangeG: [number, number];
  gainKgPerMonth: [number, number];
  explanation: string[];
}

const round = (x: number, step: number) => Math.round(x / step) * step;

export function nutritionTargets(p: Profile): NutritionTargets {
  const b = bmr(p);
  const factor = activityFactor(p.activity, p.daysPerWeek);
  const maintenance = round(b * factor, 10);
  const surplus = SURPLUS[p.goal][p.experience];
  const calories = round(maintenance + surplus, 50);
  const proteinG = round(p.weightKg * PROTEIN_G_PER_KG[p.goal], 5);
  const proteinRangeG: [number, number] = [round(p.weightKg * 1.6, 5), round(p.weightKg * 2.0, 5)];
  const gainKgPerMonth = p.muscleGoal && p.goal !== 'recomp' ? goalGainBand(p.muscleGoal) : GAIN_RATE[p.goal];

  const sexTerm = p.sex === 'male' ? '+ 5' : '− 161';
  const explanation = [
    `Resting burn (BMR, Mifflin-St Jeor): 10 × ${p.weightKg} kg + 6.25 × ${p.heightCm} cm − 5 × ${p.age} years ${sexTerm} = ${Math.round(b)} kcal. This is what your body burns lying still all day.`,
    `Daily life (${ACTIVITY_LABEL[p.activity]}) multiplies that by ${ACTIVITY_BASE[p.activity]}, and ${p.daysPerWeek} strength sessions a week add about ${(PER_TRAINING_DAY * p.daysPerWeek).toFixed(2)}, so ×${factor.toFixed(3)}.`,
    `Maintenance ≈ ${Math.round(b)} × ${factor.toFixed(3)} ≈ ${maintenance} kcal: eat this and your weight stays flat.`,
    surplus > 0
      ? `To ${p.goal === 'muscle_gain' ? 'build muscle' : 'get stronger'} you eat a small surplus of +${surplus} kcal → ${calories} kcal/day. Big enough to grow, small enough to keep fat gain low.`
      : `For recomposition you eat at maintenance (${calories} kcal/day) and let training and protein do the work.`,
    `Protein: ${PROTEIN_G_PER_KG[p.goal]} g per kg × ${p.weightKg} kg ≈ ${proteinG} g/day (anything from ${proteinRangeG[0]} to ${proteinRangeG[1]} g works).`,
    p.goal === 'recomp'
      ? `Target weight change: roughly flat (within ±0.25 kg/month).`
      : p.muscleGoal
        ? `Your goal (+${p.muscleGoal.kg} kg muscle in ${p.muscleGoal.months} months) means gaining about ${gainKgPerMonth[0]}–${gainKgPerMonth[1]} kg of body weight per month. The weekly check-in adjusts calories if you drift outside that.`
        : `Target weight gain: ${gainKgPerMonth[0]}–${gainKgPerMonth[1]} kg per month. The weekly check-in adjusts calories if you drift outside that.`,
  ];

  return { bmr: Math.round(b), factor, maintenance, surplus, calories, proteinG, proteinRangeG, gainKgPerMonth, explanation };
}
