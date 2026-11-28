import { useState } from 'react';
import { nextDayIndex } from '../core/program';
import { useStore } from '../data/store';
import { Card, SectionTitle } from '../ui/kit';
import { ProgramDays, SlotSheet } from './ProgramView';
import { TargetsCard } from './TargetsCard';

// Stage 3 placeholder: shows the next session. Session coaching mode arrives in Stage 4.
export function TodayScreen() {
  const { meta, sessions } = useStore();
  const [slot, setSlot] = useState<string | null>(null);
  const program = meta.program!;
  const day = program.days[nextDayIndex(program, meta.lastDayId)];
  const last = sessions[sessions.length - 1];

  return (
    <div>
      <p className="text-sm text-muted px-1">{new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
      <h1 className="text-3xl font-bold px-1">Next up: {day.name}</h1>
      {last && <p className="text-sm text-muted px-1 mt-1">Last session: {last.dayName}, {last.date}</p>}
      <div className="mt-4">
        <ProgramDays program={{ ...program, days: [day] }} slotStates={meta.slotStates} onTapSlot={setSlot} />
      </div>
      <Card className="mt-3 text-sm text-muted">Guided session mode (one exercise at a time, rest timer, set logging) is coming in Stage 4.</Card>
      <SectionTitle>Nutrition today</SectionTitle>
      <TargetsCard profile={meta.profile!} calorieAdjust={meta.calorieAdjust} />
      <SlotSheet slotId={slot} onClose={() => setSlot(null)} />
    </div>
  );
}
