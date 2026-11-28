import { describe, expect, it } from 'vitest';
import { buildDemoData } from './demo';

describe('demo data', () => {
  const data = buildDemoData('2026-11-27');

  it('has ~10 weeks of sessions, weigh-ins and measurements', () => {
    expect(data.sessions.length).toBeGreaterThanOrEqual(26);
    expect(data.weights.length).toBeGreaterThan(45);
    expect(data.measurements.length).toBe(6);
    expect(data.meta.isDemo).toBe(true);
  });

  it('shows real progression decisions, including level-ups', () => {
    const kinds = data.sessions.flatMap((s) => s.entries.map((e) => e.decision?.kind));
    expect(kinds).toContain('level_up');
    expect(kinds).toContain('hold');
  });

  it('is deterministic', () => {
    expect(buildDemoData('2026-11-27').weights).toEqual(data.weights);
  });
});
