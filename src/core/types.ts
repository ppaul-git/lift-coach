// Shared domain types. Everything in src/core is pure (no React, no storage)
// so it can be unit-tested in isolation.

export type Sex = 'male' | 'female';
export type Experience = 'beginner' | 'early_intermediate' | 'intermediate';
export type Goal = 'muscle_gain' | 'recomp' | 'strength';
/** Activity OUTSIDE training. Training days are added on top. */
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'very_active';
export type EquipmentMode = 'gym' | 'home_dumbbells' | 'bodyweight';
export type Injury = 'knees' | 'lower_back' | 'shoulders' | 'wrists' | 'elbows';
export type Region = 'upper' | 'lower';

export type Pattern =
  | 'squat'
  | 'hinge'
  | 'h_push'
  | 'v_push'
  | 'h_pull'
  | 'v_pull'
  | 'single_leg'
  | 'hamstring'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'calves'
  | 'chest';

/** What an exercise needs. `heavy_dumbbells` = a pair of 12 kg or more. */
export type Equip =
  | 'bodyweight'
  | 'chair'
  | 'door'
  | 'table'
  | 'pullup_bar'
  | 'dumbbells'
  | 'heavy_dumbbells'
  | 'barbell'
  | 'rack'
  | 'bench'
  | 'cable'
  | 'machine'
  | 'twister';

export interface EquipmentSetup {
  mode: EquipmentMode;
  /** Dumbbell weights you own (per dumbbell, kg). Ignored in gym mode. */
  dumbbellsKg: number[];
  pullupBar: boolean;
  /** A sturdy table (or bar at hip height) you can row under. */
  table: boolean;
  /** Spring chest bar (e.g. MERACH Power Twister), fixed resistance. */
  powerTwister?: boolean;
}

export interface Profile {
  age: number;
  sex: Sex;
  heightCm: number;
  weightKg: number;
  experience: Experience;
  goal: Goal;
  daysPerWeek: 2 | 3 | 4 | 5;
  sessionMinutes: number;
  equipment: EquipmentSetup;
  injuries: Injury[];
  avoidExerciseIds: string[];
  activity: ActivityLevel;
  /** Smallest jump for loaded upper-body lifts (gym). Lower body is always +2.5 kg. */
  upperIncrementKg: number;
  /** Chosen realistic muscle-gain goal. */
  muscleGoal?: MuscleGoal;
}

export interface MuscleGoal {
  /** Lean mass to gain, kg. */
  kg: number;
  months: number;
  startDate: string;
  startWeightKg: number;
}

export interface Exercise {
  id: string;
  name: string;
  muscles: string[];
  pattern: Pattern;
  region: Region;
  /** All items are required. 'bodyweight' means nothing needed. */
  equipment: Equip[];
  /** true = progress by adding weight; false = progress by reps then harder variation. */
  loaded: boolean;
  compound: boolean;
  barbell?: boolean;
  repRange: [number, number];
  restSec: number;
  cues: string[];
  alternatives: string[];
  stresses?: Injury[];
}

export interface SetLog {
  weightKg: number | null;
  reps: number;
  rpe?: number;
}

export interface Slot {
  /** Stable id within the program, e.g. "A-1". Progression state is keyed on it. */
  id: string;
  pattern: Pattern;
  role: 'main' | 'accessory';
  exerciseId: string;
  sets: number;
  repMin: number;
  repMax: number;
  restSec: number;
  /** Starting weight for loaded exercises, null for bodyweight. */
  startWeightKg: number | null;
}

export interface ProgramDay {
  id: string;
  name: string;
  slots: Slot[];
}

export type Split = 'full_body' | 'upper_lower' | 'upper_lower_full';

export interface Program {
  split: Split;
  splitLabel: string;
  days: ProgramDay[];
  /** Plain-words explanation of why this split was chosen. */
  rationale: string;
}
