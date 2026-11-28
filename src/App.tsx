import { useEffect, useState } from 'react';
import { useStore } from './data/store';
import { Onboarding } from './screens/Onboarding';
import { ProgramScreen } from './screens/ProgramView';
import { SettingsScreen } from './screens/Settings';
import { TodayScreen } from './screens/Today';
import { ProgressScreen } from './screens/Progress';
import { SessionScreen, SessionSummary } from './screens/Session';
import type { Session } from './data/types';
import { FigureGallery } from './figure/Gallery';
import { cx } from './ui/kit';

type Tab = 'today' | 'program' | 'progress' | 'settings';

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'today', label: 'Today', icon: 'M13 3 4 14h7l-1 7 9-11h-7l1-7Z' },
  { id: 'program', label: 'Program', icon: 'M4 6h16M4 12h16M4 18h10' },
  { id: 'progress', label: 'Progress', icon: 'M4 19V5m0 14h16M8 15l4-4 3 3 5-6' },
  { id: 'settings', label: 'Settings', icon: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm7.4-3a7.4 7.4 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7.6 7.6 0 0 0-2-1.2L14.5 3h-4l-.4 2.6a7.6 7.6 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6a7.4 7.4 0 0 0 0 2.4l-2 1.6 2 3.4 2.4-1a7.6 7.6 0 0 0 2 1.2l.4 2.6h4l.4-2.6a7.6 7.6 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2Z' },
];

export default function App() {
  const { ready, meta, active } = useStore();
  const [tab, setTab] = useState<Tab>('today');
  const [summary, setSummary] = useState<Session | null>(null);

  // Light / dark / follow the phone.
  useEffect(() => {
    const root = document.documentElement;
    if (meta.theme === 'system') delete root.dataset.theme;
    else root.dataset.theme = meta.theme;
    const bg = getComputedStyle(root).getPropertyValue('--color-bg').trim();
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', bg || '#0b0d10');
  }, [meta.theme]);

  if (location.hash === '#figures') return <FigureGallery />;
  if (!ready) return <div className="min-h-screen" />;

  if (!meta.profile || !meta.program) {
    return <main className="mx-auto max-w-md px-4 pt-[max(1rem,env(safe-area-inset-top))]"><Onboarding /></main>;
  }

  if (active) return <SessionScreen onFinished={setSummary} />;

  if (summary) {
    return (
      <main className="mx-auto max-w-md px-4 pt-[max(1rem,env(safe-area-inset-top))]">
        <SessionSummary session={summary} onDone={() => { setSummary(null); setTab('today'); }} />
      </main>
    );
  }

  return (
    <>
      <main className="mx-auto max-w-md px-4 pt-[max(1.25rem,env(safe-area-inset-top))] pb-28">
        {tab === 'today' && <TodayScreen />}
        {tab === 'program' && <ProgramScreen />}
        {tab === 'progress' && <ProgressScreen />}
        {tab === 'settings' && <SettingsScreen key={JSON.stringify(meta.profile)} />}
      </main>
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg/95 backdrop-blur pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto grid max-w-md grid-cols-4">
          {TABS.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)} className={cx('flex flex-col items-center gap-1 py-3 text-xs', tab === t.id ? 'text-accent' : 'text-muted')}>
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d={t.icon} /></svg>
              {t.label}
            </button>
          ))}
        </div>
      </nav>
    </>
  );
}
