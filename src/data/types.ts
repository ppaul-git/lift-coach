import type { DecisionKind, SlotState } from '../core/progression';
import type { WeightEntry } from '../core/stats';
import type { Profile, Program, SetLog } from '../core/types';

export interface SessionEntry {
  slotId: string;
  exerciseId: string;
  /** What was prescribed. */
  target: SlotState;
  sets: SetLog[];
  /** The decision made from this entry for next time. */
  decision?: { kind: DecisionKind; reason: string };
}

export interface Session {
  id: string;
  date: string; // YYYY-MM-DD
  startedAt: number;
  finishedAt: number;
  dayId: string;
  dayName: string;
  entries: SessionEntry[];
}

/** A session in progress, saved after every tap so nothing is lost if the phone locks. */
export interface ActiveSession {
  id: string;
  date: string;
  startedAt: number;
  dayId: string;
  dayName: string;
  current: number;
  /** `extra` = bonus sets added on the fly (don't change the program). */
  entries: (SessionEntry & { warmupDone?: boolean; extra?: number })[];
  /** Epoch ms when the current rest ends; null = not resting. */
  restEndsAt: number | null;
  restTotalSec: number;
}

export interface Measurement {
  date: string;
  armCm?: number;
  chestCm?: number;
  waistCm?: number;
  thighCm?: number;
}

export type CheckAnswer = 'yes' | 'roughly' | 'no';
export interface NutritionCheck {
  date: string;
  protein?: CheckAnswer;
  calories?: CheckAnswer;
}

export interface Photo {
  id: string;
  date: string;
  blob: Blob;
}

/** Small app state, stored as one record. */
export interface Meta {
  profile: Profile | null;
  program: Program | null;
  slotStates: Record<string, SlotState>;
  /** Why each slot's current target is what it is. */
  reasons: Record<string, string>;
  lastDayId: string | null;
  /** Running total of check-in calorie changes, added to the base target. */
  calorieAdjust: number;
  /** Date of the last accepted/dismissed check-in. */
  lastCheckIn: string | null;
  /** Rest timer override per exercise id, seconds. */
  restOverrides: Record<string, number>;
  isDemo: boolean;
  theme: 'system' | 'light' | 'dark';
}

export const EMPTY_META: Meta = {
  profile: null,
  program: null,
  slotStates: {},
  reasons: {},
  lastDayId: null,
  calorieAdjust: 0,
  lastCheckIn: null,
  restOverrides: {},
  isDemo: false,
  theme: 'system',
};

export interface AllData {
  meta: Meta;
  sessions: Session[];
  weights: WeightEntry[];
  measurements: Measurement[];
  nutrition: NutritionCheck[];
}

export interface BackupFile extends AllData {
  app: 'lift-coach';
  version: 1;
  exportedAt: string;
  photos: { id: string; date: string; dataUrl: string }[];
}
