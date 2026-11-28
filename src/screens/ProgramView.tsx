import { useState } from 'react';
import { getExercise, swapOptions } from '../core/exercises';
import { estimateMinutes } from '../core/program';
import { fmtKg, type SlotState } from '../core/progression';
import type { Program } from '../core/types';
import { useStore } from '../data/store';
import { Card, SectionTitle, Sheet } from '../ui/kit';

function targetText(st: Pick<SlotState, 'sets' | 'repMin' | 'repMax' | 'weightKg'>) {
  return `${st.sets} × ${st.repMin}–${st.repMax}${st.weightKg != null ? ` @ ${fmtKg(st.weightKg)}` : ''}`;
}

/** Read-only list of program days (used in onboarding and the Program tab). */
export function ProgramDays({ program, slotStates, onTapSlot }: {
  program: Program;
  slotStates?: Record<string, SlotState>;
  onTapSlot?: (slotId: string) => void;
}) {
  return (
    <div className="space-y-3">
      {program.days.map((day) => (
        <Card key={day.id}>
          <div className="flex items-baseline justify-between mb-2">
            <h3 className="text-lg font-bold">{day.name}</h3>
            <span className="text-xs text-muted">~{estimateMinutes(day.slots.map((s) => ({ sets: slotStates?.[s.id]?.sets ?? s.sets, restSec: s.restSec })))} min</span>
          </div>
          <ul className="divide-y divide-line">
            {day.slots.map((slot) => {
              const st = slotStates?.[slot.id] ?? { ...slot, weightKg: slot.startWeightKg };
              const ex = getExercise(st.exerciseId);
              return (
                <li key={slot.id}>
                  <button disabled={!onTapSlot} onClick={() => onTapSlot?.(slot.id)} className="flex w-full items-center justify-between gap-3 py-3 text-left">
                    <div className="min-w-0">
                      <div className="font-medium truncate">{ex.name}</div>
                      <div className="text-xs text-muted">{slot.role === 'main' ? 'Main lift' : 'Accessory'} · {ex.muscles.join(', ')}</div>
                    </div>
                    <div className="shrink-0 text-sm text-ink/90">{targetText(st)}</div>
                  </button>
                </li>
              );
            })}
          </ul>
        </Card>
      ))}
    </div>
  );
}

export function ExerciseDetails({ exerciseId }: { exerciseId: string }) {
  const ex = getExercise(exerciseId);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {ex.muscles.map((m) => <span key={m} className="rounded-full bg-surface-2 px-3 py-1 text-xs">{m}</span>)}
        <span className="rounded-full bg-surface-2 px-3 py-1 text-xs text-muted">{ex.repRange[0]}–{ex.repRange[1]} reps</span>
      </div>
      <ul className="space-y-2">
        {ex.cues.map((c) => (
          <li key={c} className="flex gap-2 text-sm"><span className="text-accent">●</span><span>{c}</span></li>
        ))}
      </ul>
    </div>
  );
}

/** Exercise details + one-tap swap for a slot. */
export function SlotSheet({ slotId, onClose }: { slotId: string | null; onClose: () => void }) {
  const { meta, swapExercise } = useStore();
  if (!slotId || !meta.profile) return null;
  const st = meta.slotStates[slotId];
  const ex = getExercise(st.exerciseId);
  const options = swapOptions(ex.id, meta.profile);
  return (
    <Sheet open onClose={onClose} title={ex.name}>
      <ExerciseDetails exerciseId={ex.id} />
      {meta.reasons[slotId] && (
        <div className="mt-4 rounded-2xl bg-surface-2 p-3 text-sm">
          <div className="text-xs font-semibold uppercase tracking-wider text-muted mb-1">Current target: {targetText(st)}</div>
          {meta.reasons[slotId]}
        </div>
      )}
      <SectionTitle>Swap for</SectionTitle>
      {options.length === 0 && <p className="text-sm text-muted">No alternatives available with your equipment.</p>}
      <div className="space-y-2">
        {options.slice(0, 6).map((o) => (
          <button key={o.id} onClick={async () => { await swapExercise(slotId, o.id); onClose(); }}
            className="flex w-full items-center justify-between rounded-2xl bg-surface-2 border border-line px-4 py-3 text-left active:scale-[0.98]">
            <div>
              <div className="font-medium">{o.name}</div>
              <div className="text-xs text-muted">{o.muscles.join(', ')} · {o.repRange[0]}–{o.repRange[1]} reps</div>
            </div>
            <span className="text-accent text-sm font-semibold">Swap</span>
          </button>
        ))}
      </div>
    </Sheet>
  );
}

export function ProgramScreen() {
  const { meta } = useStore();
  const [slot, setSlot] = useState<string | null>(null);
  if (!meta.program || !meta.profile) return null;
  return (
    <div>
      <h1 className="text-3xl font-bold px-1">Program</h1>
      <p className="text-sm text-muted px-1 mt-1">{meta.program.splitLabel}. Tap an exercise for form cues or to swap it.</p>
      <div className="mt-4"><ProgramDays program={meta.program} slotStates={meta.slotStates} onTapSlot={setSlot} /></div>
      <Card className="mt-4"><p className="text-sm text-muted">{meta.program.rationale}</p></Card>
      <SlotSheet slotId={slot} onClose={() => setSlot(null)} />
      <p className="text-xs text-muted text-center mt-6">Change days, time or equipment in Settings. The program rebuilds itself and keeps your progress where it can.</p>
    </div>
  );
}

export { targetText };
