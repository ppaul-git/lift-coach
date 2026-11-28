import { getExercise, isAvailable } from '../core/exercises';
import { generateProgram } from '../core/program';
import { decideNext, firstTimeDecision, initialState } from '../core/progression';
import type { Profile } from '../core/types';
import type { Meta, Session } from './types';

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
