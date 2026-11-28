import type { Profile } from './types';

/** Home setup: bodyweight + one pair of 3 kg dumbbells, no bar, no table. */
export const HOME: Profile = {
  age: 28, sex: 'male', heightCm: 180, weightKg: 68,
  experience: 'early_intermediate', goal: 'muscle_gain',
  daysPerWeek: 3, sessionMinutes: 60,
  equipment: { mode: 'home_dumbbells', dumbbellsKg: [3], pullupBar: false, table: false },
  injuries: [], avoidExerciseIds: [], activity: 'light', upperIncrementKg: 2.5,
};

export const GYM: Profile = {
  ...HOME,
  equipment: { mode: 'gym', dumbbellsKg: [], pullupBar: true, table: true },
};

export const withProfile = (base: Profile, patch: Partial<Profile>): Profile => ({ ...base, ...patch });
