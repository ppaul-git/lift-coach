import { describe, expect, it } from 'vitest';
import { buildDemoData } from './demo';
import { applySession, lastEntryFor, newActiveSession, suggestedReps } from './logic';

describe('session helpers', () => {
  const demo = buildDemoData('2026-11-27');

  it('starts the next day in the A/B rotation with current targets', () => {
    const a = newActiveSession(demo.meta, Date.parse('2026-11-28T10:00:00'));
    const lastDay = demo.sessions[demo.sessions.length - 1].dayId;
    expect(a.dayId).not.toBe(lastDay);
    expect(a.entries[0].target).toEqual(demo.meta.slotStates[a.entries[0].slotId]);
    expect(a.entries.every((e) => e.sets.length === 0)).toBe(true);
  });

  it('finds what you did last time for an exercise', () => {
    const last = demo.sessions[demo.sessions.length - 1].entries[0];
    expect(lastEntryFor(demo.sessions, last.exerciseId)?.sets).toEqual(last.sets);
    expect(lastEntryFor(demo.sessions, 'back_squat')).toBeNull();
  });

  it('pre-fills reps: previous set today, else same set last time, else bottom of range', () => {
    expect(suggestedReps([{ weightKg: null, reps: 11 }], [{ weightKg: null, reps: 14 }], 8)).toBe(11);
    expect(suggestedReps([], [{ weightKg: null, reps: 14 }], 8)).toBe(14);
    expect(suggestedReps([], undefined, 8)).toBe(8);
  });

  it('finishing a session updates targets, reasons and the rotation', () => {
    const a = newActiveSession(demo.meta);
    const entries = a.entries.map((e) => ({ ...e, sets: Array.from({ length: e.target.sets }, () => ({ weightKg: e.target.weightKg, reps: e.target.repMax })) }));
    const { meta, session } = applySession(demo.meta, { ...a, finishedAt: Date.now(), entries });
    expect(meta.lastDayId).toBe(a.dayId);
    for (const e of session.entries) {
      expect(['increase', 'level_up', 'maxed']).toContain(e.decision?.kind);
      expect(meta.reasons[e.slotId]).toBe(e.decision?.reason);
    }
  });
});
