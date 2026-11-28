import { describe, expect, it } from 'vitest';
import { activityFactor, bmr, nutritionTargets } from './nutrition';
import { HOME, withProfile } from './testProfiles';

describe('Mifflin-St Jeor BMR', () => {
  it('male: 10w + 6.25h − 5a + 5', () => {
    // 10*68 + 6.25*180 − 5*28 + 5 = 680 + 1125 − 140 + 5 = 1670
    expect(bmr({ sex: 'male', weightKg: 68, heightCm: 180, age: 28 })).toBe(1670);
  });
  it('female: 10w + 6.25h − 5a − 161', () => {
    // 600 + 1031.25 − 150 − 161 = 1320.25
    expect(bmr({ sex: 'female', weightKg: 60, heightCm: 165, age: 30 })).toBeCloseTo(1320.25);
  });
});

describe('activity factor', () => {
  it('adds 0.035 per training day on top of daily life', () => {
    expect(activityFactor('light', 3)).toBeCloseTo(1.48);
    expect(activityFactor('sedentary', 0)).toBeCloseTo(1.2);
  });
  it('is capped at 1.9', () => {
    expect(activityFactor('very_active', 5)).toBeCloseTo(1.825);
    expect(activityFactor('very_active', 20)).toBe(1.9);
  });
});

describe('nutrition targets', () => {
  it('muscle gain = maintenance + 300–500 kcal, rounded to 50', () => {
    const t = nutritionTargets(HOME);
    // 1670 × 1.48 = 2471.6 → 2470
    expect(t.maintenance).toBe(2470);
    expect(t.surplus).toBeGreaterThanOrEqual(300);
    expect(t.surplus).toBeLessThanOrEqual(500);
    expect(t.calories).toBe(2850); // 2470 + 400 = 2870 → 2850
    expect(t.calories % 50).toBe(0);
  });
  it('protein is 1.6–2.0 g/kg', () => {
    const t = nutritionTargets(HOME);
    expect(t.proteinG).toBe(120); // 68 × 1.8 = 122.4 → 120
    expect(t.proteinRangeG).toEqual([110, 135]);
    expect(t.proteinG / HOME.weightKg).toBeGreaterThanOrEqual(1.6);
    expect(t.proteinG / HOME.weightKg).toBeLessThanOrEqual(2.0);
  });
  it('muscle gain targets 0.25–0.5 kg/month', () => {
    expect(nutritionTargets(HOME).gainKgPerMonth).toEqual([0.25, 0.5]);
  });
  it('recomposition eats at maintenance', () => {
    const t = nutritionTargets(withProfile(HOME, { goal: 'recomp' }));
    expect(t.surplus).toBe(0);
    expect(Math.abs(t.calories - t.maintenance)).toBeLessThanOrEqual(25);
  });
  it('explains every number in plain words', () => {
    const t = nutritionTargets(HOME);
    expect(t.explanation.join(' ')).toContain('1670');
    expect(t.explanation.join(' ')).toContain('2470');
    expect(t.explanation.join(' ')).toContain('+400');
  });
});
