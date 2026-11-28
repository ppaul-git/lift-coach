import { useMemo, useState } from 'react';
import { generateProgram } from '../core/program';
import type { Profile } from '../core/types';
import { useStore } from '../data/store';
import { Button, Card } from '../ui/kit';
import { AboutSection, DEFAULT_PROFILE, EquipmentSection, GoalSection, profileErrors, TrainingSection } from './ProfileForm';
import { ProgramDays } from './ProgramView';
import { TargetsCard } from './TargetsCard';

const STEPS = ['Welcome', 'About you', 'Training', 'Equipment', 'Your goal', 'Your plan'] as const;
const LAST = STEPS.length - 1;

export function Onboarding() {
  const { saveProfile, loadDemo } = useStore();
  const [step, setStep] = useState(0);
  const [p, setP] = useState<Profile>(DEFAULT_PROFILE);
  const [busy, setBusy] = useState(false);
  const errors = step === 1 ? profileErrors(p) : [];
  const errors2 = step === 4 && !p.muscleGoal ? ['Pick a goal to continue.'] : [];
  const program = useMemo(() => (step === LAST ? generateProgram(p) : null), [step, p]);

  if (step === 0) {
    return (
      <div className="flex min-h-[90vh] flex-col justify-between">
        <div className="pt-16">
          <img src={`${import.meta.env.BASE_URL}icon.svg`} alt="" className="h-16 w-16" />
          <h1 className="mt-6 text-4xl font-bold leading-tight">Your personal<br />strength coach.</h1>
          <p className="mt-4 text-muted text-lg">Tells you exactly what to lift today, explains every change, and tracks your gains. Everything stays on this phone.</p>
        </div>
        <div className="space-y-3 pb-6">
          <Button size="lg" className="w-full" onClick={() => setStep(1)}>Set up my plan</Button>
          <Button size="lg" variant="secondary" className="w-full" disabled={busy}
            onClick={async () => { setBusy(true); await loadDemo(); }}>
            Explore with demo data
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-28">
      <div className="flex items-center gap-3 pt-2">
        <button className="text-muted text-2xl px-2" onClick={() => setStep(step - 1)} aria-label="Back">‹</button>
        <div className="flex flex-1 gap-1.5">
          {STEPS.slice(1).map((_, i) => <div key={i} className={`h-1.5 flex-1 rounded-full ${i < step ? 'bg-accent' : 'bg-line'}`} />)}
        </div>
      </div>
      <h1 className="mt-6 mb-5 text-3xl font-bold">{STEPS[step]}</h1>

      {step === 1 && <AboutSection value={p} onChange={setP} />}
      {step === 2 && <TrainingSection value={p} onChange={setP} />}
      {step === 3 && <EquipmentSection value={p} onChange={setP} />}
      {step === 4 && <GoalSection value={p} onChange={setP} />}
      {step === LAST && program && (
        <div className="space-y-4">
          <TargetsCard profile={p} defaultOpen />
          <h2 className="pt-2 text-xl font-bold">{program.splitLabel}</h2>
          <Card><p className="text-sm text-muted">{program.rationale}</p></Card>
          <ProgramDays program={program} />
        </div>
      )}

      {errors.length > 0 && <div className="mt-4 text-sm text-bad">{errors[0]}</div>}

      <div className="fixed inset-x-0 bottom-0 bg-gradient-to-t from-bg via-bg to-transparent pt-8 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto max-w-md px-4">
          {step < LAST ? (
            <Button size="lg" className="w-full" disabled={errors.length + errors2.length > 0} onClick={() => setStep(step + 1)}>Continue</Button>
          ) : (
            <Button size="lg" className="w-full" disabled={busy} onClick={async () => { setBusy(true); await saveProfile(p); }}>Start training</Button>
          )}
        </div>
      </div>
    </div>
  );
}
