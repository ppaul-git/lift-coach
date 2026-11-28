import { getExercise, isAvailable } from '../core/exercises';
import { generateProgram, nextDayIndex } from '../core/program';
import { decideNext, firstTimeDecision, initialState } from '../core/progression';
import type { Profile, SetLog } from '../core/types';
import type { ActiveSession, Meta, Session } from './types';

export function todayIso(d = new Date()): string {
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

/** Build a program and fresh per-slot targets. Keeps existing targets for slots that didn't change. */
export function buildProgramState(meta: Meta, profile: Profile): Meta {
  const program = generateProgram(profile);
  const slotStates: Meta['slotStates'] = {};
  const reasons: Meta['reasons'] = {};
  for (const day of program.days) {
    for (const slot of day.slots) {
      const old = meta.slotStates[slot.id];
      const keep = old && getExercise(old.exerciseId).pattern === slot.pattern && isAvailable(getExercise(old.exerciseId), profile);
      if (keep) {
        slotStates[slot.id] = { ...old, sets: slot.sets };
        reasons[slot.id] = meta.reasons[slot.id] ?? '';
      } else {
        const st = initialState(slot);
        slotStates[slot.id] = st;
        reasons[slot.id] = firstTimeDecision(st).reason;
      }
    }
  }
  return { ...meta, profile, program, slotStates, reasons, lastDayId: meta.program ? meta.lastDayId : null };
}

/** Start the next program day as an in-progress session. */
export function newActiveSession(meta: Meta, now = Date.now()): ActiveSession {
  const program = meta.program!;
  const day = program.days[nextDayIndex(program, meta.lastDayId)];
  return {
    id: uid(),
    date: todayIso(new Date(now)),
    startedAt: now,
    dayId: day.id,
    dayName: day.name,
    current: 0,
    entries: day.slots.map((slot) => {
      const target = meta.slotStates[slot.id];
      return { slotId: slot.id, exerciseId: target.exerciseId, target, sets: [] };
    }),
    restEndsAt: null,
    restTotalSec: 0,
  };
}

/** Most recent logged entry for an exercise (for "last time"). */
export function lastEntryFor(sessions: Session[], exerciseId: string): { date: string; sets: SetLog[] } | null {
  for (let i = sessions.length - 1; i >= 0; i--) {
    const e = sessions[i].entries.find((x) => x.exerciseId === exerciseId && x.sets.length > 0);
    if (e) return { date: sessions[i].date, sets: e.sets };
  }
  return null;
}

/** Pre-filled reps for the next set: previous set today → same set last time → bottom of the range. */
export function suggestedReps(setsToday: SetLog[], last: SetLog[] | undefined, repMin: number): number {
  if (setsToday.length) return setsToday[setsToday.length - 1].reps;
  const same = last?.[setsToday.length];
  return same ? same.reps : repMin;
}

/** Run the progression engine over a finished session. */
export function applySession(meta: Meta, session: Session): { meta: Meta; session: Session } {
  const profile = meta.profile!;
  const slotStates = { ...meta.slotStates };
  const reasons = { ...meta.reasons };
  const entries = session.entries.map((e) => {
    const d = decideNext(e.target, e.sets, profile);
    slotStates[e.slotId] = d.state;
    reasons[e.slotId] = d.reason;
    return { ...e, decision: { kind: d.kind, reason: d.reason } };
  });
  return {
    meta: { ...meta, slotStates, reasons, lastDayId: session.dayId },
    session: { ...session, entries },
  };
}
