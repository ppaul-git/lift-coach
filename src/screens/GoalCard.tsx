import { expectedWeight, SCALE_PER_LEAN_KG } from '../core/goal';
import { addDays, dayNumber, windowAverage } from '../core/stats';
import type { MuscleGoal } from '../core/types';
import { todayIso } from '../data/logic';
import { useStore } from '../data/store';
import { Card } from '../ui/kit';

/** Goal summary: where you should be by now vs your 7-day average weight. */
export function GoalCard({ goal }: { goal: MuscleGoal }) {
  const { weights } = useStore();
  const today = todayIso();
  const end = addDays(goal.startDate, Math.round(goal.months * 30.44));
  const days = dayNumber(today) - dayNumber(goal.startDate);
  const expected = expectedWeight(goal, days);
  const avg = windowAverage(weights, today, 7);
  const totalScale = goal.kg * SCALE_PER_LEAN_KG;
  const gained = avg ? avg.avg - goal.startWeightKg : null;
  const pct = gained != null ? Math.max(0, Math.min(1, gained / totalScale)) : 0;
  const fmtDate = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

  return (
    <Card>
      <div className="flex items-baseline justify-between">
        <div className="font-semibold">+{goal.kg} kg muscle</div>
        <div className="text-xs text-muted">by {fmtDate(end)}</div>
      </div>
      <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-line"><div className="h-full rounded-full bg-accent" style={{ width: `${pct * 100}%` }} /></div>
      <div className="mt-2 flex justify-between text-xs text-muted">
        <span>{goal.startWeightKg.toFixed(1)} kg</span>
        <span>{(goal.startWeightKg + totalScale).toFixed(1)} kg</span>
      </div>
      <p className="mt-2 text-sm text-muted">
        {avg
          ? <>7-day average <b className="text-ink">{avg.avg.toFixed(1)} kg</b> ({gained! >= 0 ? '+' : ''}{gained!.toFixed(1)} kg). On track would be about {expected.toFixed(1)} kg today.</>
          : <>Log your weight a few mornings a week to track this goal.</>}
      </p>
    </Card>
  );
}
