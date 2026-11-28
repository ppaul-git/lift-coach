import { describe, expect, it } from 'vitest';
import { weeklyCheckIn } from './checkin';
import { addDays, e1rm, movingAverage, type WeightEntry } from './stats';

const TODAY = '2026-11-27';
/** Daily weigh-ins for `days` days ending today, linear trend kg/day plus a ±0.3 zig-zag. */
function series(days: number, start: number, perDay: number): WeightEntry[] {
  return Array.from({ length: days }, (_, i) => ({
    date: addDays(TODAY, i - days + 1),
    kg: start + perDay * i + (i % 2 ? 0.3 : -0.3),
  }));
}

describe('weekly check-in', () => {
  const target: [number, number] = [0.25, 0.5];

  it('flat for 2+ weeks → +200 kcal', () => {
    const c = weeklyCheckIn(series(21, 68, 0), TODAY, target);
    expect(c.status).toBe('too_slow');
    expect(c.kcalChange).toBe(200);
    expect(c.message).toContain("hasn't really moved");
  });

  it('gaining ~1 kg/month → −150 kcal', () => {
    const c = weeklyCheckIn(series(21, 68, 1 / 30), TODAY, target);
    expect(c.status).toBe('too_fast');
    expect(c.kcalChange).toBe(-150);
  });

  it('gaining ~0.4 kg/month → on track', () => {
    const c = weeklyCheckIn(series(21, 68, 0.4 / 30), TODAY, target);
    expect(c.status).toBe('on_track');
    expect(c.kgPerMonth).toBeCloseTo(0.4, 1);
  });

  it('needs at least 3 weigh-ins in both weeks', () => {
    expect(weeklyCheckIn(series(10, 68, 0), TODAY, target).status).toBe('not_enough_data');
  });
});

describe('stats', () => {
  it('7-day moving average smooths daily noise', () => {
    const ma = movingAverage(series(14, 68, 0));
    const last = ma[ma.length - 1].kg;
    expect(Math.abs(last - 68)).toBeLessThan(0.1);
  });
  it('Epley 1RM', () => {
    expect(e1rm(100, 1)).toBe(100);
    expect(e1rm(60, 10)).toBe(80);
    expect(e1rm(60, 0)).toBe(0);
  });
});
