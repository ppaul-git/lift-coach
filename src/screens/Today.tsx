import { useState } from 'react';
import { nextDayIndex } from '../core/program';
import { useStore } from '../data/store';
import { unlockAudio } from '../session/feedback';
import { Button, SectionTitle } from '../ui/kit';
import { ProgramDays, SlotSheet } from './ProgramView';
import { TargetsCard } from './TargetsCard';
import { FoodGuide } from './FoodGuide';
import { GoalCard } from './GoalCard';

export function TodayScreen() {
  const { meta, sessions, startSession } = useStore();
  const [slot, setSlot] = useState<string | null>(null);
  const program = meta.program!;
  const day = program.days[nextDayIndex(program, meta.lastDayId)];
  const last = sessions[sessions.length - 1];

  return (
    <div>
      <p className="text-sm text-muted px-1">{new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
      <h1 className="text-3xl font-bold px-1">Next up: {day.name}</h1>
      {last && <p className="text-sm text-muted px-1 mt-1">Last session: {last.dayName}, {last.date}</p>}
      <Button size="xl" className="mt-4 w-full" onClick={() => { unlockAudio(); startSession(); }}>Start {day.name}</Button>
      <div className="mt-4">
        <ProgramDays program={{ ...program, days: [day] }} slotStates={meta.slotStates} onTapSlot={setSlot} />
      </div>
      {meta.profile!.muscleGoal && (<><SectionTitle>Your goal</SectionTitle><GoalCard goal={meta.profile!.muscleGoal} /></>)}
      <SectionTitle>Nutrition today</SectionTitle>
      <TargetsCard profile={meta.profile!} calorieAdjust={meta.calorieAdjust} />
      <div className="mt-3"><FoodGuide /></div>
      <SlotSheet slotId={slot} onClose={() => setSlot(null)} />
    </div>
  );
}
