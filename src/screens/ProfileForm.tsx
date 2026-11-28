import { useState } from 'react';
import { EXERCISES, isAvailable } from '../core/exercises';
import { goalOptions, monthlyMuscleRate, type GoalOption } from '../core/goal';
import type { Injury, Profile } from '../core/types';
import { todayIso } from '../data/logic';
import { Button, Chips, Label, NumberField, Segmented, Sheet, Toggle } from '../ui/kit';

type Props = { value: Profile; onChange: (p: Profile) => void };

export const DEFAULT_PROFILE: Profile = {
  age: 25, sex: 'male', heightCm: 178, weightKg: 65,
  experience: 'beginner', goal: 'muscle_gain', daysPerWeek: 3, sessionMinutes: 60,
  equipment: { mode: 'home_dumbbells', dumbbellsKg: [3], pullupBar: false, table: false, powerTwister: false },
  injuries: [], avoidExerciseIds: [], activity: 'light', upperIncrementKg: 2.5,
};

export function profileErrors(p: Profile): string[] {
  const e: string[] = [];
  if (!(p.age >= 14 && p.age <= 90)) e.push('Age should be between 14 and 90.');
  if (!(p.heightCm >= 120 && p.heightCm <= 230)) e.push('Height should be between 120 and 230 cm.');
  if (!(p.weightKg >= 35 && p.weightKg <= 250)) e.push('Body weight should be between 35 and 250 kg.');
  return e;
}

export function AboutSection({ value: p, onChange }: Props) {
  return (
    <div className="space-y-4">
      <Segmented label="Sex" hint="Used only for the calorie formula." value={p.sex} onChange={(sex) => onChange({ ...p, sex })}
        options={[{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }]} />
      <div className="grid grid-cols-3 gap-3">
        <NumberField label="Age" value={p.age} onChange={(age) => onChange({ ...p, age })} unit="y" />
        <NumberField label="Height" value={p.heightCm} onChange={(heightCm) => onChange({ ...p, heightCm })} unit="cm" />
        <NumberField label="Weight" value={p.weightKg} step={0.1} onChange={(weightKg) => onChange({ ...p, weightKg })} unit="kg" />
      </div>
      <Segmented label="Activity outside training" cols={2} value={p.activity} onChange={(activity) => onChange({ ...p, activity })}
        options={[
          { value: 'sedentary', label: 'Mostly sitting', sub: 'desk job, < 5k steps' },
          { value: 'light', label: 'Lightly active', sub: '5–8k steps' },
          { value: 'moderate', label: 'On my feet', sub: '8–12k steps' },
          { value: 'very_active', label: 'Physical job', sub: '12k+ steps' },
        ]} />
    </div>
  );
}

export function TrainingSection({ value: p, onChange }: Props) {
  return (
    <div className="space-y-4">
      <Segmented label="Training experience" hint="Count only months of regular training (2+ sessions a week). Trained a bit on and off? Pick the first one: your first sessions calibrate the rest." value={p.experience} onChange={(experience) => onChange({ ...p, experience })}
        options={[
          { value: 'beginner', label: 'New / on-off', sub: 'never stuck to a plan long' },
          { value: 'early_intermediate', label: 'Consistent', sub: '6–18 months' },
          { value: 'intermediate', label: 'Consistent', sub: '1.5 years +' },
        ]} />
      <Segmented label="Main goal" value={p.goal} onChange={(goal) => onChange({ ...p, goal })}
        options={[
          { value: 'muscle_gain', label: 'Muscle gain' },
          { value: 'recomp', label: 'Recomp', sub: 'lose fat, gain muscle' },
          { value: 'strength', label: 'Strength' },
        ]} />
      <Segmented label="Training days per week" value={p.daysPerWeek} onChange={(daysPerWeek) => onChange({ ...p, daysPerWeek })}
        options={[2, 3, 4, 5].map((n) => ({ value: n as 2 | 3 | 4 | 5, label: String(n) }))} />
      <Segmented label="Time per session" value={p.sessionMinutes} onChange={(sessionMinutes) => onChange({ ...p, sessionMinutes })}
        options={[30, 45, 60, 75, 90].map((n) => ({ value: n, label: `${n}′` }))} />
    </div>
  );
}

const INJURIES: { value: Injury; label: string }[] = [
  { value: 'knees', label: 'Knees' },
  { value: 'lower_back', label: 'Lower back' },
  { value: 'shoulders', label: 'Shoulders' },
  { value: 'wrists', label: 'Wrists' },
  { value: 'elbows', label: 'Elbows' },
];

export function EquipmentSection({ value: p, onChange }: Props) {
  const eq = p.equipment;
  const [dbText, setDbText] = useState(eq.dumbbellsKg.join(', '));
  const [avoidOpen, setAvoidOpen] = useState(false);
  const setEq = (patch: Partial<Profile['equipment']>) => onChange({ ...p, equipment: { ...eq, ...patch } });

  // Exercises you could be given (ignoring your avoid list), for the avoid picker.
  const candidates = EXERCISES.filter((e) => isAvailable(e, { ...p, avoidExerciseIds: [] }));

  return (
    <div className="space-y-4">
      <Segmented label="Where do you train?" value={eq.mode} onChange={(mode) => setEq({ mode })}
        options={[
          { value: 'gym', label: 'Full gym' },
          { value: 'home_dumbbells', label: 'Home + dumbbells' },
          { value: 'bodyweight', label: 'Bodyweight' },
        ]} />
      {eq.mode === 'home_dumbbells' && (
        <label className="block">
          <Label hint="Each weight you own, per dumbbell, separated by commas. E.g. 3 or 3, 5, 8.">Your dumbbells (kg)</Label>
          <input
            value={dbText}
            inputMode="decimal"
            onChange={(e) => {
              setDbText(e.target.value);
              const kg = e.target.value.split(/[,;\s]+/).map((x) => Number(x.replace(',', '.'))).filter((x) => x > 0);
              setEq({ dumbbellsKg: [...new Set(kg)].sort((a, b) => a - b) });
            }}
            className="w-full rounded-2xl bg-surface-2 border border-line px-4 py-3 text-lg outline-none focus:border-accent"
          />
        </label>
      )}
      {eq.mode !== 'gym' && (
        <div className="space-y-2">
          <Toggle label="Pull-up bar" hint="Doorway bar or anything you can hang from." value={eq.pullupBar} onChange={(pullupBar) => setEq({ pullupBar })} />
          <Toggle label="Sturdy table for rows" hint="You can lie under it and pull yourself up to the edge." value={eq.table} onChange={(table) => setEq({ table })} />
        </div>
      )}
      <Toggle label="Power Twister" hint="Spring chest bar (e.g. MERACH). Adds a chest squeeze exercise." value={!!eq.powerTwister} onChange={(powerTwister) => setEq({ powerTwister })} />
      {eq.mode === 'gym' && (
        <Segmented label="Smallest upper-body jump" hint="Lower body always goes up 2.5 kg." value={p.upperIncrementKg} onChange={(upperIncrementKg) => onChange({ ...p, upperIncrementKg })}
          options={[1, 2, 2.5].map((n) => ({ value: n, label: `+${n} kg` }))} />
      )}
      <Chips label="Injuries / sore joints" hint="Exercises that load these joints are left out." values={p.injuries} options={INJURIES} onChange={(injuries) => onChange({ ...p, injuries })} />
      <div>
        <Label hint="Anything you hate or that hurts.">Exercises to avoid</Label>
        <Button variant="secondary" className="w-full text-left" onClick={() => setAvoidOpen(true)}>
          {p.avoidExerciseIds.length ? `${p.avoidExerciseIds.length} avoided: tap to edit` : 'None. Tap to pick'}
        </Button>
      </div>
      <Sheet open={avoidOpen} onClose={() => setAvoidOpen(false)} title="Exercises to avoid">
        <div className="space-y-1">
          {candidates.map((e) => {
            const on = p.avoidExerciseIds.includes(e.id);
            return (
              <button key={e.id} type="button"
                onClick={() => onChange({ ...p, avoidExerciseIds: on ? p.avoidExerciseIds.filter((x) => x !== e.id) : [...p.avoidExerciseIds, e.id] })}
                className="flex w-full items-center justify-between rounded-xl px-3 py-3 text-left hover:bg-surface-2">
                <span className={on ? 'line-through text-muted' : ''}>{e.name}</span>
                <span className={on ? 'text-bad text-sm' : 'text-muted text-sm'}>{on ? 'Avoided' : ''}</span>
              </button>
            );
          })}
        </div>
        <Button className="w-full mt-4" onClick={() => setAvoidOpen(false)}>Done</Button>
      </Sheet>
    </div>
  );
}

export function GoalSection({ value: p, onChange }: Props) {
  const options = goalOptions(p);
  const { factors, kgPerMonth } = monthlyMuscleRate(p);
  const current = p.muscleGoal;
  const pick = (o: GoalOption) => onChange({ ...p, muscleGoal: { kg: o.muscleKg, months: o.months, startDate: current?.startDate ?? todayIso(), startWeightKg: current?.startWeightKg ?? p.weightKg } });
  const isSel = (o: GoalOption) => current?.months === o.months && current.kg === o.muscleKg;
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted">
        With your setup ({factors.map((f) => f.label.toLowerCase()).join(', ')}), about <b className="text-ink">{kgPerMonth.toFixed(2)} kg of muscle a month</b> is realistic. Pick a timeframe:
      </p>
      <div className="grid grid-cols-3 gap-2">
        {options.map((o) => (
          <button key={o.months} type="button" onClick={() => pick(o)}
            className={`rounded-2xl border p-3 text-center transition active:scale-[0.97] ${isSel(o) ? 'bg-accent text-accent-ink border-accent' : 'bg-surface-2 border-line'}`}>
            <div className="text-2xl font-bold">+{o.muscleKg}</div>
            <div className={`text-xs ${isSel(o) ? 'text-accent-ink/80' : 'text-muted'}`}>kg muscle</div>
            <div className="mt-1 text-sm font-semibold">{o.months} months</div>
            <div className={`text-[11px] ${isSel(o) ? 'text-accent-ink/70' : 'text-muted'}`}>≈ +{o.scaleKg} kg on the scale</div>
          </button>
        ))}
      </div>
      {current && !options.some(isSel) && (
        <p className="text-xs text-warn">Your current goal (+{current.kg} kg in {current.months} months) was set with different training settings. Pick one of the options above to update it.</p>
      )}
      <p className="text-xs text-muted">The scale moves more than the muscle: water, glycogen and a little fat come along. More sessions, longer sessions or heavier equipment unlock bigger goals.</p>
    </div>
  );
}
