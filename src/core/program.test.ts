import { describe, expect, it } from 'vitest';
import { estimateMinutes, generateProgram, nextDayIndex } from './program';
import { getExercise, isAvailable } from './exercises';
import { GYM, HOME, withProfile } from './testProfiles';
import { warmupSets } from './warmup';

const ids = (p: ReturnType<typeof generateProgram>) => p.days.flatMap((d) => d.slots.map((s) => s.exerciseId));

describe('program generator', () => {
  it('2–3 days → full body A/B; 4 → upper/lower; 5 → upper/lower + full', () => {
    expect(generateProgram(withProfile(HOME, { daysPerWeek: 2 })).days.map((d) => d.id)).toEqual(['A', 'B']);
    expect(generateProgram(HOME).days.map((d) => d.id)).toEqual(['A', 'B']);
    expect(generateProgram(withProfile(HOME, { daysPerWeek: 4 })).days.map((d) => d.id)).toEqual(['UA', 'LA', 'UB', 'LB']);
    expect(generateProgram(withProfile(HOME, { daysPerWeek: 5 })).days).toHaveLength(5);
  });

  it('home (3 kg dumbbells, no bar, no table) only picks doable exercises', () => {
    const prog = generateProgram(HOME);
    for (const id of ids(prog)) expect(isAvailable(getExercise(id), HOME)).toBe(true);
    const a = prog.days[0].slots.map((s) => s.exerciseId);
    expect(a.slice(0, 3)).toEqual(['split_squat', 'pushup', 'door_towel_row']);
    expect(prog.rationale).toContain('pull-up bar');
  });

  it('each day has compound mains first and at most 2 accessories', () => {
    for (const day of generateProgram(HOME).days) {
      const roles = day.slots.map((s) => s.role);
      expect(roles.filter((r) => r === 'accessory').length).toBeLessThanOrEqual(2);
      expect(roles.indexOf('accessory')).toBeGreaterThanOrEqual(roles.lastIndexOf('main'));
      for (const s of day.slots.filter((x) => x.role === 'main')) expect(getExercise(s.exerciseId).compound).toBe(true);
    }
  });

  it('never repeats an exercise within a day', () => {
    for (const day of generateProgram(withProfile(HOME, { daysPerWeek: 4 })).days) {
      const list = day.slots.map((s) => s.exerciseId);
      expect(new Set(list).size).toBe(list.length);
    }
  });

  it('uses a pull-up bar when you have one', () => {
    const p = withProfile(HOME, { equipment: { ...HOME.equipment, pullupBar: true } });
    expect(generateProgram(p).days[1].slots.map((s) => s.pattern === 'v_pull' && s.exerciseId)).toContain('pullup_negative');
  });

  it('gym → classic barbell compounds', () => {
    const all = ids(generateProgram(GYM));
    for (const id of ['back_squat', 'bench_press', 'barbell_row', 'romanian_deadlift', 'overhead_press', 'lat_pulldown']) {
      expect(all).toContain(id);
    }
  });

  it('respects injuries', () => {
    const p = withProfile(GYM, { injuries: ['lower_back'] });
    for (const id of ids(generateProgram(p))) expect(getExercise(id).stresses ?? []).not.toContain('lower_back');
  });

  it('respects exercises to avoid', () => {
    const p = withProfile(HOME, { avoidExerciseIds: ['split_squat'] });
    expect(ids(generateProgram(p))).not.toContain('split_squat');
  });

  it('fits the session length', () => {
    for (const minutes of [30, 45, 60, 75]) {
      const p = withProfile(HOME, { sessionMinutes: minutes });
      for (const day of generateProgram(p).days) {
        const hasAcc = day.slots.some((s) => s.role === 'accessory');
        if (hasAcc) expect(estimateMinutes(day.slots)).toBeLessThanOrEqual(minutes);
      }
    }
  });

  it('rotates days A → B → A', () => {
    const prog = generateProgram(HOME);
    expect(nextDayIndex(prog, null)).toBe(0);
    expect(nextDayIndex(prog, 'A')).toBe(1);
    expect(nextDayIndex(prog, 'B')).toBe(0);
  });

  it('starts beginners on the empty bar and early intermediates relative to body weight', () => {
    const squatBeginner = generateProgram(withProfile(GYM, { experience: 'beginner' })).days[0].slots[0];
    expect(squatBeginner.startWeightKg).toBe(20);
    const squatEarly = generateProgram(GYM).days[0].slots[0];
    expect(squatEarly.startWeightKg).toBe(40); // 68 × 0.6 = 40.8 → 40
  });
});

describe('warm-up sets', () => {
  it('barbell: empty bar then ramps, never reaching the work weight', () => {
    const w = warmupSets(getExercise('back_squat'), 80, GYM);
    expect(w.map((s) => s.weightKg)).toEqual([20, 32.5, 47.5, 65]);
    expect(w.every((s) => (s.weightKg ?? 0) < 80)).toBe(true);
  });
  it('light barbell skips duplicate weights', () => {
    const w = warmupSets(getExercise('overhead_press'), 30, GYM);
    expect(new Set(w.map((s) => s.weightKg)).size).toBe(w.length);
  });
  it('bodyweight: easy set of an easier variation', () => {
    const w = warmupSets(getExercise('pushup'), null, HOME);
    expect(w[0].exerciseId).toBe('incline_pushup');
  });
});
