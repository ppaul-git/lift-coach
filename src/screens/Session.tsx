import { useEffect, useRef, useState } from 'react';
import { getExercise, swapOptions } from '../core/exercises';
import { fmtKg, fmtSets, incrementFor, swapState } from '../core/progression';
import type { Exercise, Profile, SetLog } from '../core/types';
import { warmupSets } from '../core/warmup';
import { lastEntryFor, suggestedReps } from '../data/logic';
import { useStore } from '../data/store';
import type { ActiveSession, Session } from '../data/types';
import { beep, buzz, fmtClock, keepAwake, unlockAudio } from '../session/feedback';
import { Button, cx, Sheet } from '../ui/kit';
import { ExerciseDetails } from './ProgramView';

// ---------------------------------------------------------------------------
// Session coaching mode: one exercise at a time, big buttons, auto rest timer.
// Every tap is saved, so a locked phone or closed app resumes where you were.
// ---------------------------------------------------------------------------

function useNow(ms = 250) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(t);
  }, [ms]);
  return now;
}

/** Weights you can step through for a loaded exercise. */
function stepWeight(ex: Exercise, w: number, dir: 1 | -1, p: Profile): number {
  if (p.equipment.mode !== 'gym') {
    const owned = [...p.equipment.dumbbellsKg].sort((a, b) => a - b);
    if (!owned.length) return w;
    const next = dir > 0 ? owned.find((d) => d > w) : [...owned].reverse().find((d) => d < w);
    return next ?? w;
  }
  const inc = incrementFor(ex, p);
  return Math.max(0, Math.round((w + dir * inc) * 100) / 100);
}

export function SessionScreen({ onFinished }: { onFinished: (s: Session) => void }) {
  const store = useStore();
  const { meta, sessions } = store;
  const a = store.active!;
  const profile = meta.profile!;
  const now = useNow();
  const [sheet, setSheet] = useState<'form' | 'swap' | 'menu' | null>(null);

  // Keep the screen on while training.
  useEffect(() => {
    keepAwake(true);
    const onVis = () => document.visibilityState === 'visible' && keepAwake(true);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      keepAwake(false);
    };
  }, []);

  const entry = a.entries[a.current];
  const ex = getExercise(entry.exerciseId);
  const target = entry.target;
  const last = lastEntryFor(sessions, ex.id);
  const restSec = meta.restOverrides[ex.id] ?? ex.restSec;
  const isFirstMain = a.current === a.entries.findIndex((e) => getExercise(e.exerciseId).compound);
  const showWarmup = isFirstMain && !entry.warmupDone && entry.sets.length === 0;
  const plannedSets = target.sets + (entry.extra ?? 0);
  const setsDone = entry.sets.length >= plannedSets;
  const isLastExercise = a.current === a.entries.length - 1;
  const resting = a.restEndsAt != null;

  const save = (patch: Partial<ActiveSession>) => store.updateActive({ ...a, ...patch });
  const patchEntry = (patch: Partial<ActiveSession['entries'][number]>) =>
    save({ entries: a.entries.map((e, i) => (i === a.current ? { ...e, ...patch } : e)) });

  const logSet = (set: SetLog) => {
    unlockAudio();
    const sets = [...entry.sets, set];
    const finishedAll = isLastExercise && sets.length >= plannedSets;
    save({
      entries: a.entries.map((e, i) => (i === a.current ? { ...e, sets } : e)),
      restEndsAt: finishedAll ? null : Date.now() + restSec * 1000,
      restTotalSec: restSec,
    });
  };

  const go = (i: number) => save({ current: Math.max(0, Math.min(a.entries.length - 1, i)) });

  const finish = async () => {
    const missing = a.entries.filter((e) => e.sets.length === 0).length;
    if (missing && !confirm(`${missing} exercise${missing > 1 ? 's have' : ' has'} no sets logged. Finish anyway? (They keep the same target.)`)) return;
    const session: Session = {
      id: a.id, date: a.date, startedAt: a.startedAt, finishedAt: Date.now(),
      dayId: a.dayId, dayName: a.dayName,
      entries: a.entries.map(({ warmupDone: _w, extra: _x, ...e }) => e),
    };
    onFinished(await store.finishSession(session));
  };

  const doSwap = async (id: string) => {
    if (entry.sets.length && !confirm('Swapping clears the sets you logged for this exercise. Continue?')) return;
    const st = swapState(target, id, profile);
    patchEntry({ exerciseId: id, target: st, sets: [] });
    await store.swapExercise(entry.slotId, id);
    setSheet(null);
  };

  const setRest = (sec: number) => store.updateMeta({ restOverrides: { ...meta.restOverrides, [ex.id]: Math.max(15, Math.min(600, sec)) } });

  return (
    <div className="fixed inset-0 z-30 flex flex-col bg-bg">
      {/* Header */}
      <header className="mx-auto w-full max-w-md px-4 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <div className="flex items-center justify-between">
          <button className="rounded-xl px-2 py-2 text-muted text-xl" onClick={() => setSheet('menu')} aria-label="Session menu">⋯</button>
          <div className="text-center">
            <div className="text-sm font-semibold">{a.dayName}</div>
            <div className="text-xs text-muted tabular-nums">{fmtClock((now - a.startedAt) / 1000)}</div>
          </div>
          <button className="rounded-xl px-3 py-2 text-accent font-semibold" onClick={finish}>Finish</button>
        </div>
        <div className="mt-3 flex gap-1.5">
          {a.entries.map((e, i) => (
            <button key={e.slotId} onClick={() => go(i)} aria-label={`Exercise ${i + 1}`}
              className={cx('h-2 flex-1 rounded-full', i === a.current ? 'bg-ink' : e.sets.length >= e.target.sets ? 'bg-accent' : e.sets.length ? 'bg-accent/40' : 'bg-line')} />
          ))}
        </div>
      </header>

      {/* Exercise */}
      <main className="mx-auto w-full max-w-md flex-1 overflow-y-auto px-4 pb-4">
        <div className="mt-4 text-xs font-semibold uppercase tracking-wider text-muted">
          Exercise {a.current + 1} of {a.entries.length} · {entry.target.sets} sets
        </div>
        <h1 className="mt-1 text-3xl font-bold leading-tight">{ex.name}</h1>
        <div className="mt-2 text-2xl font-semibold text-accent">
          {target.sets} × {target.repMin}–{target.repMax}{target.weightKg != null ? ` @ ${fmtKg(target.weightKg)}` : ''}
        </div>
        {meta.reasons[entry.slotId] && <p className="mt-2 text-sm text-muted">{meta.reasons[entry.slotId]}</p>}

        <div className="mt-3 flex gap-2">
          <Button variant="secondary" className="flex-1" onClick={() => setSheet('form')}>Form cues</Button>
          <Button variant="secondary" className="flex-1" onClick={() => setSheet('swap')}>Swap</Button>
        </div>

        <div className="mt-4 rounded-2xl bg-surface border border-line p-3 text-sm">
          <span className="text-muted">Last time: </span>
          {last ? <>{fmtSets(last.sets)}{last.sets[0]?.weightKg != null ? ` @ ${fmtKg(last.sets[0].weightKg!)}` : ''} <span className="text-muted">({last.date})</span></> : <span className="text-muted">first time</span>}
        </div>

        {showWarmup && <WarmupCard ex={ex} weight={target.weightKg} profile={profile} onDone={() => patchEntry({ warmupDone: true })} />}

        {/* Logged sets */}
        <div className="mt-4 space-y-2">
          {Array.from({ length: Math.max(plannedSets, entry.sets.length) }, (_, i) => {
            const s = entry.sets[i];
            return (
              <div key={i} className={cx('flex items-center justify-between rounded-2xl border px-4 py-3', s ? 'border-accent/40 bg-accent/10' : 'border-line bg-surface')}>
                <span className="text-muted text-sm w-14">Set {i + 1}</span>
                <span className="flex-1 text-lg font-semibold tabular-nums">
                  {s ? <>{s.reps} reps{s.weightKg != null ? ` × ${fmtKg(s.weightKg)}` : ''}{s.rpe ? <span className="text-sm text-muted"> · RPE {s.rpe}</span> : null}</> : <span className="text-muted font-normal text-base">{i === entry.sets.length ? 'next' : ''}</span>}
                </span>
                {s && i === entry.sets.length - 1 && (
                  <button className="px-2 text-muted text-sm" onClick={() => patchEntry({ sets: entry.sets.slice(0, -1) })}>Undo</button>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex items-center justify-between rounded-2xl bg-surface border border-line px-4 py-2 text-sm">
          <span className="text-muted">Rest between sets</span>
          <div className="flex items-center gap-2">
            <button className="rounded-lg bg-surface-2 px-3 py-2" onClick={() => setRest(restSec - 15)}>−15</button>
            <span className="w-12 text-center font-semibold tabular-nums">{fmtClock(restSec)}</span>
            <button className="rounded-lg bg-surface-2 px-3 py-2" onClick={() => setRest(restSec + 15)}>+15</button>
          </div>
        </div>

        {!isLastExercise && (
          <p className="mt-4 text-center text-sm text-muted">Up next: {getExercise(a.entries[a.current + 1].exerciseId).name}</p>
        )}
      </main>

      {/* Bottom: rest timer or logger */}
      <footer className="mx-auto w-full max-w-md border-t border-line bg-surface px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
        {resting ? (
          <RestTimer a={a} now={now} onAdjust={(d) => save({ restEndsAt: (a.restEndsAt ?? Date.now()) + d * 1000, restTotalSec: a.restTotalSec + d })} onSkip={() => save({ restEndsAt: null })} />
        ) : setsDone ? (
          <div className="space-y-2">
            {isLastExercise ? (
              <Button size="xl" className="w-full" onClick={finish}>Finish session ✓</Button>
            ) : (
              <Button size="xl" className="w-full" onClick={() => go(a.current + 1)}>Next exercise →</Button>
            )}
            <Button variant="ghost" className="w-full" onClick={() => patchEntry({ extra: (entry.extra ?? 0) + 1 })}>+ Add another set</Button>
          </div>
        ) : (
          <Logger key={`${a.current}-${entry.sets.length}-${ex.id}`} ex={ex} profile={profile}
            defaultWeight={entry.sets[entry.sets.length - 1]?.weightKg ?? target.weightKg}
            defaultReps={suggestedReps(entry.sets, last?.sets, target.repMin)}
            setNumber={entry.sets.length + 1}
            onLog={logSet}
            onSkip={entry.sets.length === 0 && !isLastExercise ? () => go(a.current + 1) : undefined} />
        )}
      </footer>

      <Sheet open={sheet === 'form'} onClose={() => setSheet(null)} title={ex.name}><ExerciseDetails exerciseId={ex.id} /></Sheet>
      <Sheet open={sheet === 'swap'} onClose={() => setSheet(null)} title={`Swap ${ex.name}`}>
        <p className="mb-3 text-sm text-muted">Equipment busy or it hurts? Pick an alternative. The program remembers your choice.</p>
        <div className="space-y-2">
          {swapOptions(ex.id, profile).slice(0, 6).map((o) => (
            <button key={o.id} onClick={() => doSwap(o.id)} className="flex w-full items-center justify-between rounded-2xl bg-surface-2 border border-line px-4 py-4 text-left active:scale-[0.98]">
              <div><div className="font-medium">{o.name}</div><div className="text-xs text-muted">{o.muscles.join(', ')} · {o.repRange[0]}–{o.repRange[1]} reps</div></div>
              <span className="text-accent font-semibold">Swap</span>
            </button>
          ))}
        </div>
      </Sheet>
      <Sheet open={sheet === 'menu'} onClose={() => setSheet(null)} title="Session">
        <div className="space-y-2">
          <Button variant="secondary" className="w-full" onClick={() => setSheet(null)}>Keep training</Button>
          <Button variant="danger" className="w-full" onClick={async () => { if (confirm('Discard this session? Nothing from it will be saved.')) await store.discardActive(); }}>Discard session</Button>
        </div>
      </Sheet>
    </div>
  );
}

function Logger({ ex, profile, defaultWeight, defaultReps, setNumber, onLog, onSkip }: {
  ex: Exercise; profile: Profile; defaultWeight: number | null; defaultReps: number; setNumber: number;
  onLog: (s: SetLog) => void; onSkip?: () => void;
}) {
  const [weight, setWeight] = useState<number | null>(ex.loaded ? (defaultWeight ?? 0) : null);
  const [reps, setReps] = useState(defaultReps);
  const [rpe, setRpe] = useState<number | undefined>();

  return (
    <div className="space-y-3">
      {weight != null && (
        <Stepper label="Weight" value={fmtKg(weight)} onMinus={() => setWeight(stepWeight(ex, weight, -1, profile))} onPlus={() => setWeight(stepWeight(ex, weight, 1, profile))} />
      )}
      <Stepper label={ex.cues.some((c) => /per (leg|arm|side)/.test(c)) ? 'Reps (per side)' : 'Reps'} value={String(reps)} big
        onMinus={() => setReps(Math.max(0, reps - 1))} onPlus={() => setReps(reps + 1)} />
      <div className="flex items-center gap-1.5">
        <span className="w-12 text-xs text-muted leading-tight">RPE<br />(opt.)</span>
        {[6, 7, 8, 9, 10].map((n) => (
          <button key={n} onClick={() => setRpe(rpe === n ? undefined : n)}
            className={cx('flex-1 rounded-xl border py-2 text-sm font-medium', rpe === n ? 'bg-accent text-accent-ink border-accent' : 'border-line bg-surface-2')}>{n}</button>
        ))}
      </div>
      <p className="text-[11px] text-muted -mt-1">RPE = how hard it felt: 10 = couldn't do another rep, 8 = 2 left in the tank.</p>
      <Button size="xl" className="w-full" disabled={reps <= 0} onClick={() => onLog({ weightKg: weight, reps, rpe })}>Log set {setNumber}</Button>
      {onSkip && <button className="w-full text-sm text-muted py-1" onClick={onSkip}>Skip this exercise</button>}
    </div>
  );
}

function Stepper({ label, value, onMinus, onPlus, big }: { label: string; value: string; onMinus: () => void; onPlus: () => void; big?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <button onClick={onMinus} className="h-16 w-20 shrink-0 rounded-2xl bg-surface-2 border border-line text-3xl font-bold active:scale-95" aria-label={`Less ${label}`}>−</button>
      <div className="flex-1 text-center">
        <div className={cx('font-bold tabular-nums', big ? 'text-5xl' : 'text-3xl')}>{value}</div>
        <div className="text-xs text-muted">{label}</div>
      </div>
      <button onClick={onPlus} className="h-16 w-20 shrink-0 rounded-2xl bg-surface-2 border border-line text-3xl font-bold active:scale-95" aria-label={`More ${label}`}>+</button>
    </div>
  );
}

function RestTimer({ a, now, onAdjust, onSkip }: { a: ActiveSession; now: number; onAdjust: (d: number) => void; onSkip: () => void }) {
  const left = ((a.restEndsAt ?? now) - now) / 1000;
  const done = left <= 0;
  const fired = useRef<number | null>(null);

  useEffect(() => {
    if (done && fired.current !== a.restEndsAt) {
      fired.current = a.restEndsAt;
      // Only alert if we're close to the actual end (not when reopening the app long after).
      if (-left < 30) { beep(); buzz(); }
    }
  }, [done, a.restEndsAt, left]);

  const pct = a.restTotalSec > 0 ? Math.max(0, Math.min(1, left / a.restTotalSec)) : 0;
  return (
    <div className="space-y-3">
      <div className="text-center">
        <div className="text-xs font-semibold uppercase tracking-wider text-muted">{done ? 'Rest over' : 'Rest'}</div>
        <div className={cx('text-7xl font-bold tabular-nums', done && 'text-accent')}>{done ? 'Go!' : fmtClock(left)}</div>
      </div>
      <div className="h-2 rounded-full bg-line overflow-hidden"><div className="h-full bg-accent transition-[width] duration-200" style={{ width: `${pct * 100}%` }} /></div>
      <div className="grid grid-cols-3 gap-2">
        <Button variant="secondary" size="lg" onClick={() => onAdjust(-15)}>−15 s</Button>
        <Button variant="secondary" size="lg" onClick={() => onAdjust(15)}>+15 s</Button>
        <Button size="lg" onClick={onSkip}>{done ? 'Next set' : 'Skip'}</Button>
      </div>
    </div>
  );
}

function WarmupCard({ ex, weight, profile, onDone }: { ex: Exercise; weight: number | null; profile: Profile; onDone: () => void }) {
  const sets = warmupSets(ex, weight, profile);
  return (
    <div className="mt-4 rounded-2xl border border-warn/40 bg-warn/10 p-4">
      <div className="text-sm font-semibold text-warn">Warm up first</div>
      <ul className="mt-2 space-y-1 text-sm">
        {sets.map((s, i) => (
          <li key={i} className="flex justify-between">
            <span>{s.label}</span>
            <span className="tabular-nums">{s.reps} reps{s.weightKg != null ? ` × ${fmtKg(s.weightKg)}` : ''}</span>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-muted">Easy pace, no fatigue. Then your work sets.</p>
      <Button variant="secondary" className="mt-3 w-full" onClick={onDone}>Warm-up done</Button>
    </div>
  );
}

export function SessionSummary({ session, onDone }: { session: Session; onDone: () => void }) {
  const minutes = Math.round((session.finishedAt - session.startedAt) / 60000);
  const totalSets = session.entries.reduce((t, e) => t + e.sets.length, 0);
  const badge: Record<string, [string, string]> = {
    increase: ['↑ Heavier', 'bg-accent text-accent-ink'],
    level_up: ['↑ Harder variation', 'bg-accent text-accent-ink'],
    maxed: ['Slow it down', 'bg-surface-2 text-ink'],
    hold: ['Same, +1 rep', 'bg-surface-2 text-ink'],
    miss: ['Hold', 'bg-warn/20 text-warn'],
    deload: ['↓ Deload', 'bg-bad/20 text-bad'],
    level_down: ['↓ Easier variation', 'bg-bad/20 text-bad'],
    skipped: ['Not logged', 'bg-surface-2 text-muted'],
  };
  const wins = session.entries.filter((e) => e.decision?.kind === 'increase' || e.decision?.kind === 'level_up').length;
  return (
    <div className="pb-8">
      <div className="pt-8 text-center">
        <div className="text-5xl">💪</div>
        <h1 className="mt-3 text-3xl font-bold">{session.dayName} done</h1>
        <p className="mt-1 text-muted">{minutes} min · {totalSets} sets{wins ? ` · ${wins} level-up${wins > 1 ? 's' : ''}` : ''}</p>
      </div>
      <h2 className="mt-6 mb-3 px-1 text-xs font-semibold uppercase tracking-wider text-muted">Next time</h2>
      <div className="space-y-3">
        {session.entries.map((e) => {
          const [label, cls] = badge[e.decision?.kind ?? 'skipped'] ?? badge.skipped;
          return (
            <div key={e.slotId} className="rounded-3xl bg-surface border border-line p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="font-semibold">{getExercise(e.exerciseId).name}</div>
                <span className={cx('shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold', cls)}>{label}</span>
              </div>
              <div className="mt-1 text-sm text-muted">{e.sets.length ? fmtSets(e.sets) : 'No sets'}{e.sets[0]?.weightKg != null ? ` @ ${fmtKg(e.sets[0].weightKg!)}` : ''}</div>
              {e.decision && <p className="mt-2 text-sm">{e.decision.reason}</p>}
            </div>
          );
        })}
      </div>
      <Button size="lg" className="mt-6 w-full" onClick={onDone}>Done</Button>
    </div>
  );
}
