import { describe, expect, it } from 'vitest';
import { decideNext, deloadWeight, type SlotState } from './progression';
import { getExercise } from './exercises';
import { GYM, HOME, withProfile } from './testProfiles';
import type { SetLog } from './types';

const sets = (weightKg: number | null, ...reps: number[]): SetLog[] => reps.map((r) => ({ weightKg, reps: r }));
const state = (s: Partial<SlotState> & { exerciseId: string }): SlotState => ({
  weightKg: null, sets: 3, repMin: 6, repMax: 10, missStreak: 0, ...s,
});

describe('double progression — loaded (gym)', () => {
  const squat = state({ exerciseId: 'back_squat', weightKg: 60 });
  const bench = state({ exerciseId: 'bench_press', weightKg: 40 });

  it('top of the range on all sets → +2.5 kg lower body, with the reason', () => {
    const d = decideNext(squat, sets(60, 10, 10, 10), GYM);
    expect(d.kind).toBe('increase');
    expect(d.state.weightKg).toBe(62.5);
    expect(d.reason).toContain('You hit 3×10');
    expect(d.reason).toContain('+2.5 kg');
  });

  it('upper body uses the configured increment', () => {
    expect(decideNext(bench, sets(40, 10, 10, 10), GYM).state.weightKg).toBe(42.5);
    expect(decideNext(bench, sets(40, 10, 10, 10), withProfile(GYM, { upperIncrementKg: 1 })).state.weightKg).toBe(41);
  });

  it('does not progress if only some sets hit the top', () => {
    const d = decideNext(squat, sets(60, 10, 10, 9), GYM);
    expect(d.kind).toBe('hold');
    expect(d.state.weightKg).toBe(60);
  });

  it('does not progress if fewer sets than prescribed were done', () => {
    expect(decideNext(squat, sets(60, 10, 10), GYM).kind).toBe('hold');
  });

  it('uses the weight actually lifted, not the one prescribed', () => {
    const d = decideNext(squat, sets(65, 10, 10, 10), GYM);
    expect(d.state.weightKg).toBe(67.5);
  });

  it('miss 1 and miss 2 keep the weight; miss 3 deloads 10%', () => {
    const d1 = decideNext(squat, sets(60, 7, 6, 5), GYM);
    expect(d1.kind).toBe('miss');
    expect(d1.state).toMatchObject({ weightKg: 60, missStreak: 1 });

    const d2 = decideNext(d1.state, sets(60, 6, 6, 5), GYM);
    expect(d2.kind).toBe('miss');
    expect(d2.state).toMatchObject({ weightKg: 60, missStreak: 2 });
    expect(d2.reason).toContain('One more miss');

    const d3 = decideNext(d2.state, sets(60, 6, 5, 5), GYM);
    expect(d3.kind).toBe('deload');
    expect(d3.state).toMatchObject({ weightKg: 55, missStreak: 0 }); // 54 → nearest 2.5 = 55
    expect(d3.reason).toContain('60 kg → 55 kg');
  });

  it('an in-range session breaks the miss streak', () => {
    const d1 = decideNext(squat, sets(60, 7, 6, 5), GYM);
    const d2 = decideNext(d1.state, sets(60, 8, 7, 6), GYM);
    expect(d2.kind).toBe('hold');
    expect(d2.state.missStreak).toBe(0);
  });

  it('deload never goes below the empty bar and always gets lighter', () => {
    const ex = getExercise('overhead_press');
    expect(deloadWeight(ex, 22.5, GYM)).toBe(20);
    expect(deloadWeight(ex, 20, GYM)).toBeNull();
    expect(deloadWeight(getExercise('back_squat'), 100, GYM)).toBe(90);
  });

  it('logs with no reps change nothing', () => {
    expect(decideNext(squat, [], GYM).kind).toBe('skipped');
  });
});

describe('double progression — home (bodyweight + 3 kg dumbbells)', () => {
  it('bodyweight: top of range → next variation on the ladder', () => {
    const s = state({ exerciseId: 'pushup', repMin: 8, repMax: 15 });
    const d = decideNext(s, sets(null, 15, 15, 15), HOME);
    expect(d.kind).toBe('level_up');
    expect(d.state.exerciseId).toBe('deficit_pushup');
    expect(d.state.repMin).toBe(8);
    expect(d.reason).toContain('Push-Up');
    expect(d.reason).toContain('Deficit Push-Up');
  });

  it('skips ladder steps you lack equipment for', () => {
    // Without dumbbells, deficit push-ups (on dumbbell handles) are skipped.
    const bw = withProfile(HOME, { equipment: { ...HOME.equipment, mode: 'bodyweight', dumbbellsKg: [] } });
    const d = decideNext(state({ exerciseId: 'pushup', repMin: 8, repMax: 15 }), sets(null, 15, 15, 15), bw);
    expect(d.state.exerciseId).toBe('decline_pushup');
  });

  it('skips ladder steps that stress an injured joint', () => {
    const knees = withProfile(HOME, { injuries: ['wrists'] });
    const d = decideNext(state({ exerciseId: 'deficit_pushup', repMin: 8, repMax: 15 }), sets(null, 15, 15, 15), knees);
    expect(d.kind).toBe('maxed'); // decline, archer, pseudo-planche all load the wrists
  });

  it('3 misses on bodyweight → one step back down the ladder', () => {
    let s = state({ exerciseId: 'bulgarian_split_squat', repMin: 8, repMax: 15 });
    for (let i = 0; i < 2; i++) s = decideNext(s, sets(null, 7, 6, 6), HOME).state;
    const d = decideNext(s, sets(null, 6, 6, 5), HOME);
    expect(d.kind).toBe('level_down');
    expect(d.state.exerciseId).toBe('split_squat');
  });

  it('3 kg dumbbells, top of range, no heavier pair → next exercise on the ladder', () => {
    const d = decideNext(state({ exerciseId: 'db_curl', weightKg: 3, repMin: 12, repMax: 20 }), sets(3, 20, 20, 20), HOME);
    expect(d.kind).toBe('level_up');
    expect(d.state.exerciseId).toBe('db_hammer_curl');
    expect(d.reason).toContain('heaviest dumbbells');
  });

  it('3 kg dumbbells with no harder step → keep weight, slow the tempo', () => {
    const d = decideNext(state({ exerciseId: 'db_lateral_raise', weightKg: 3, repMin: 12, repMax: 20 }), sets(3, 20, 20, 20), HOME);
    expect(d.kind).toBe('maxed');
    expect(d.state.weightKg).toBe(3);
    expect(d.reason).toMatch(/3–4 s/);
  });

  it('with a heavier pair owned, steps up to it', () => {
    const p = withProfile(HOME, { equipment: { ...HOME.equipment, dumbbellsKg: [3, 5] } });
    const d = decideNext(state({ exerciseId: 'db_lateral_raise', weightKg: 3, repMin: 12, repMax: 20 }), sets(3, 20, 20, 20), p);
    expect(d.kind).toBe('increase');
    expect(d.state.weightKg).toBe(5);
    expect(d.reason).toContain('3 kg → 5 kg');
  });
});
