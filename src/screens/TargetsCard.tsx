import { useState } from 'react';
import { nutritionTargets } from '../core/nutrition';
import type { Profile } from '../core/types';
import { Card } from '../ui/kit';

/** Calorie / protein / gain-rate targets with the plain-words explanation. */
export function TargetsCard({ profile, calorieAdjust = 0, defaultOpen = false }: { profile: Profile; calorieAdjust?: number; defaultOpen?: boolean }) {
  const t = nutritionTargets(profile);
  const [open, setOpen] = useState(defaultOpen);
  const kcal = t.calories + calorieAdjust;
  return (
    <Card>
      <div className="grid grid-cols-3 gap-2 text-center">
        <Stat value={kcal.toLocaleString('en')} unit="kcal / day" />
        <Stat value={`${t.proteinG} g`} unit="protein / day" />
        <Stat value={profile.goal === 'recomp' ? '±0' : `+${t.gainKgPerMonth[0]}–${t.gainKgPerMonth[1]}`} unit="kg / month" />
      </div>
      <div className="mt-3 text-center text-xs text-muted">Maintenance ≈ {t.maintenance.toLocaleString('en')} kcal{calorieAdjust ? ` · check-ins ${calorieAdjust > 0 ? '+' : ''}${calorieAdjust} kcal` : ''}</div>
      <button className="mt-3 w-full text-sm text-accent" onClick={() => setOpen(!open)}>{open ? 'Hide the math' : 'How is this calculated?'}</button>
      {open && (
        <ol className="mt-3 space-y-2 text-sm text-muted list-decimal pl-5">
          {t.explanation.map((line, i) => <li key={i}>{line}</li>)}
          {calorieAdjust !== 0 && <li>Weekly check-ins have adjusted this by {calorieAdjust > 0 ? '+' : ''}{calorieAdjust} kcal based on your real weight trend.</li>}
        </ol>
      )}
    </Card>
  );
}

function Stat({ value, unit }: { value: string; unit: string }) {
  return (
    <div className="rounded-2xl bg-surface-2 py-3">
      <div className="text-xl font-bold">{value}</div>
      <div className="text-[11px] text-muted mt-0.5">{unit}</div>
    </div>
  );
}
