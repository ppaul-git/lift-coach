import { useRef, useState } from 'react';
import type { Profile } from '../core/types';
import { exportBackup, importBackup } from '../data/db';
import { todayIso } from '../data/logic';
import { useStore } from '../data/store';
import { Button, Card, SectionTitle, Segmented } from '../ui/kit';
import { AboutSection, EquipmentSection, GoalSection, profileErrors, TrainingSection } from './ProfileForm';
import { TargetsCard } from './TargetsCard';

export function SettingsScreen() {
  const store = useStore();
  const { meta } = store;
  const [draft, setDraft] = useState<Profile>(meta.profile!);
  const [msg, setMsg] = useState<string | null>(null);
  const [basicsOpen, setBasicsOpen] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const dirty = JSON.stringify(draft) !== JSON.stringify(meta.profile);
  const errors = profileErrors(draft);
  const p = meta.profile!;

  const flash = (m: string) => { setMsg(m); setTimeout(() => setMsg(null), 3500); };

  const doExport = async () => {
    const data = await exportBackup();
    const url = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `lift-coach-backup-${todayIso()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    flash('Backup downloaded.');
  };

  const doImport = async (file: File) => {
    if (!confirm('Importing replaces ALL data on this phone with the backup. Continue?')) return;
    try {
      await importBackup(await file.text());
      await store.reload();
      flash('Backup restored.');
    } catch (e) {
      flash(e instanceof Error ? e.message : 'Import failed.');
    }
  };

  return (
    <div className="pb-8">
      <h1 className="text-3xl font-bold px-1">Settings</h1>
      {meta.isDemo && (
        <Card className="mt-4 border-warn/40">
          <p className="text-sm"><span className="font-semibold text-warn">Demo data.</span> You're looking at 10 simulated weeks. When you're ready, tap “Reset everything” below and set up your own plan.</p>
        </Card>
      )}

      <SectionTitle>Your goal</SectionTitle>
      <Card><GoalSection value={draft} onChange={setDraft} /></Card>

      <SectionTitle>Daily targets</SectionTitle>
      <TargetsCard profile={draft} calorieAdjust={meta.calorieAdjust} />

      <SectionTitle>Training</SectionTitle>
      <Card><TrainingSection value={draft} onChange={setDraft} /></Card>
      <SectionTitle>Equipment & injuries</SectionTitle>
      <Card><EquipmentSection value={draft} onChange={setDraft} /></Card>

      {dirty && (
        <div className="sticky bottom-24 z-10 mt-4">
          <Button size="lg" className="w-full shadow-lg shadow-black/30" disabled={errors.length > 0}
            onClick={async () => { await store.saveProfile(draft); flash('Saved. Program updated, progress kept where possible.'); }}>
            {errors[0] ?? 'Save & update program'}
          </Button>
        </div>
      )}

      <SectionTitle>Appearance</SectionTitle>
      <Card>
        <Segmented value={meta.theme} onChange={(theme) => store.updateMeta({ theme })}
          options={[{ value: 'system', label: 'Auto', sub: 'like the phone' }, { value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }]} />
      </Card>

      <SectionTitle>Backup</SectionTitle>
      <Card className="space-y-3">
        <p className="text-sm text-muted">Your data lives only on this phone. Export a backup now and then (e.g. to Google Drive).</p>
        <div className="grid grid-cols-2 gap-3">
          <Button variant="secondary" onClick={doExport}>Export JSON</Button>
          <Button variant="secondary" onClick={() => fileRef.current?.click()}>Import JSON</Button>
        </div>
        <input ref={fileRef} type="file" accept="application/json,.json" className="hidden"
          onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) doImport(f); }} />
      </Card>

      {/* Set once, rarely touched: kept small and folded away. */}
      <button className="mt-6 flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left text-sm text-muted hover:bg-surface" onClick={() => setBasicsOpen(!basicsOpen)}>
        <span>Body basics · {p.sex === 'male' ? 'Male' : 'Female'}, {p.age} y, {p.heightCm} cm</span>
        <span>{basicsOpen ? '▴' : '▾'}</span>
      </button>
      {basicsOpen && <Card className="mt-2"><AboutSection value={draft} onChange={setDraft} /></Card>}

      <SectionTitle>Data</SectionTitle>
      <Card className="space-y-3">
        <Button variant="secondary" className="w-full" onClick={async () => {
          if (confirm('Replace all data with 10 weeks of demo data?')) { await store.loadDemo(); flash('Demo data loaded.'); }
        }}>Load demo data</Button>
        <Button variant="danger" className="w-full" onClick={async () => {
          if (confirm('Delete ALL data on this phone (sessions, weights, photos)? Export a backup first if you want to keep it.')) await store.resetAll();
        }}>Reset everything</Button>
      </Card>

      {msg && <div className="fixed inset-x-0 top-4 z-50 mx-auto w-fit max-w-[90%] rounded-2xl bg-surface-2 border border-line px-4 py-3 text-sm shadow-xl">{msg}</div>}
      <p className="mt-8 text-center text-xs text-muted">Lift Coach 0.2 · offline · no account</p>
    </div>
  );
}
