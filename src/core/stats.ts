// Date helpers work on ISO day strings (YYYY-MM-DD) in local time.

export interface WeightEntry {
  date: string;
  kg: number;
}

const DAY_MS = 86_400_000;

export function dayNumber(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / DAY_MS);
}

export function isoFromDayNumber(n: number): string {
  return new Date(n * DAY_MS).toISOString().slice(0, 10);
}

export function addDays(iso: string, days: number): string {
  return isoFromDayNumber(dayNumber(iso) + days);
}

/** Average of entries in the `window` days ending on `endIso` (inclusive). null if none. */
export function windowAverage(entries: WeightEntry[], endIso: string, window = 7): { avg: number; count: number } | null {
  const end = dayNumber(endIso);
  const inWin = entries.filter((e) => {
    const d = dayNumber(e.date);
    return d <= end && d > end - window;
  });
  if (inWin.length === 0) return null;
  return { avg: inWin.reduce((t, e) => t + e.kg, 0) / inWin.length, count: inWin.length };
}

/** 7-day moving average, one point per day that has an entry. */
export function movingAverage(entries: WeightEntry[], window = 7): WeightEntry[] {
  const sorted = [...entries].sort((a, b) => dayNumber(a.date) - dayNumber(b.date));
  return sorted.map((e) => ({ date: e.date, kg: round1(windowAverage(sorted, e.date, window)!.avg) }));
}

const round1 = (x: number) => Math.round(x * 100) / 100;

/** Epley estimated one-rep max. */
export function e1rm(weightKg: number, reps: number): number {
  if (reps <= 0) return 0;
  if (reps === 1) return weightKg;
  return weightKg * (1 + reps / 30);
}

/** Monday-based ISO date of the week containing `iso`. */
export function weekStart(iso: string): string {
  const n = dayNumber(iso);
  const dow = (new Date(n * DAY_MS).getUTCDay() + 6) % 7; // Mon=0
  return isoFromDayNumber(n - dow);
}
