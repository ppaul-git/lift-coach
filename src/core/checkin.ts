import { addDays, windowAverage, type WeightEntry } from './stats';

// Weekly check-in: compare this week's average weight with the average from
// two weeks earlier, convert to kg/month and nudge calories if off target.

export const LOOKBACK_DAYS = 14;
export const MIN_ENTRIES_PER_WEEK = 3;
export const BUMP_KCAL = 200;
export const TRIM_KCAL = 150;
const DAYS_PER_MONTH = 30.44;

export type CheckInStatus = 'not_enough_data' | 'too_slow' | 'on_track' | 'too_fast';

export interface CheckIn {
  status: CheckInStatus;
  kcalChange: number;
  avgNow?: number;
  avgBefore?: number;
  kgPerMonth?: number;
  message: string;
}

export function weeklyCheckIn(
  entries: WeightEntry[],
  todayIso: string,
  targetKgPerMonth: [number, number],
): CheckIn {
  const now = windowAverage(entries, todayIso, 7);
  const before = windowAverage(entries, addDays(todayIso, -LOOKBACK_DAYS), 7);
  if (!now || !before || now.count < MIN_ENTRIES_PER_WEEK || before.count < MIN_ENTRIES_PER_WEEK) {
    return {
      status: 'not_enough_data',
      kcalChange: 0,
      message: `Weigh in at least ${MIN_ENTRIES_PER_WEEK} mornings a week for 3 weeks to get a calorie check-in.`,
    };
  }

  const delta = now.avg - before.avg;
  const kgPerMonth = (delta / LOOKBACK_DAYS) * DAYS_PER_MONTH;
  const [min, max] = targetKgPerMonth;
  const base = { avgNow: round2(now.avg), avgBefore: round2(before.avg), kgPerMonth: round2(kgPerMonth) };
  const trend = `Your 7-day average went ${fmt(before.avg)} → ${fmt(now.avg)} kg in 2 weeks (≈ ${signed(kgPerMonth)} kg/month; target ${min} to ${max}).`;

  if (kgPerMonth < min) {
    const flat = Math.abs(delta) < 0.15;
    return {
      ...base,
      status: 'too_slow',
      kcalChange: BUMP_KCAL,
      message: `${trend} ${flat ? "Your weight hasn't really moved" : 'That is slower than target'} → add +${BUMP_KCAL} kcal/day (e.g. a glass of whole milk and a banana).`,
    };
  }
  if (kgPerMonth > max) {
    return {
      ...base,
      status: 'too_fast',
      kcalChange: -TRIM_KCAL,
      message: `${trend} Faster than target means more fat than muscle → trim ${TRIM_KCAL} kcal/day.`,
    };
  }
  return { ...base, status: 'on_track', kcalChange: 0, message: `${trend} Right on track → keep calories as they are.` };
}

const round2 = (x: number) => Math.round(x * 100) / 100;
const fmt = (x: number) => x.toFixed(1);
const signed = (x: number) => `${x >= 0 ? '+' : '−'}${Math.abs(x).toFixed(2)}`;
