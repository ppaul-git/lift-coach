import { describe, expect, it } from 'vitest';
import { expectedWeight, goalGainBand, goalOptions, monthlyMuscleRate } from './goal';
import { GYM, HOME, withProfile } from './testProfiles';

describe('realistic muscle goals', () => {
  it('home, 3×60 min, on-and-off → ~0.25 kg lean mass / month', () => {
    const p = withProfile(HOME, { experience: 'beginner' });
    expect(monthlyMuscleRate(p).kgPerMonth).toBeCloseTo(0.35 * 0.8 * 0.9, 5);
    expect(goalOptions(p)).toEqual([
      { months: 3, muscleKg: 1, scaleKg: 1.5 },
      { months: 6, muscleKg: 1.5, scaleKg: 2.5 },
      { months: 12, muscleKg: 2.5, scaleKg: 4.5 },
    ]);
  });

  it('more days, longer sessions and a gym unlock bigger goals', () => {
    const small = goalOptions(withProfile(HOME, { daysPerWeek: 2, sessionMinutes: 30 }))[2].muscleKg;
    const big = goalOptions(withProfile(GYM, { daysPerWeek: 4, sessionMinutes: 75 }))[2].muscleKg;
    expect(big).toBeGreaterThan(small);
  });

  it('experienced lifters get smaller, honest goals', () => {
    const newbie = goalOptions(withProfile(HOME, { experience: 'beginner' }))[1].muscleKg;
    const veteran = goalOptions(withProfile(HOME, { experience: 'intermediate' }))[1].muscleKg;
    expect(veteran).toBeLessThan(newbie);
  });

  it('expected weight moves linearly to start + kg × 1.7, then stops', () => {
    const g = { kg: 2, months: 6, startDate: '2026-12-01', startWeightKg: 66 };
    expect(expectedWeight(g, 0)).toBe(66);
    expect(expectedWeight(g, 6 * 30.44)).toBeCloseTo(69.4);
    expect(expectedWeight(g, 999)).toBeCloseTo(69.4);
  });

  it('goal sets the weekly check-in band around its implied rate', () => {
    const [lo, hi] = goalGainBand({ kg: 1.5, months: 6, startDate: '2026-12-01', startWeightKg: 66 });
    expect(lo).toBeLessThan(0.425);
    expect(hi).toBeGreaterThan(0.425);
  });
});
