import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { swapState } from '../core/progression';
import type { WeightEntry } from '../core/stats';
import type { Profile } from '../core/types';
import * as db from './db';
import { buildDemoData } from './demo';
import { applySession, buildProgramState, newActiveSession } from './logic';
import { EMPTY_META, type ActiveSession, type AllData, type Measurement, type Meta, type NutritionCheck, type Session } from './types';

interface Store extends AllData {
  ready: boolean;
  active: ActiveSession | null;
  startSession: () => Promise<void>;
  updateActive: (a: ActiveSession) => void;
  discardActive: () => Promise<void>;
  saveProfile: (p: Profile) => Promise<void>;
  updateMeta: (patch: Partial<Meta>) => Promise<void>;
  finishSession: (s: Session) => Promise<Session>;
  swapExercise: (slotId: string, exerciseId: string) => Promise<void>;
  setWeight: (w: WeightEntry) => Promise<void>;
  deleteWeight: (date: string) => Promise<void>;
  setMeasurement: (m: Measurement) => Promise<void>;
  setNutrition: (n: NutritionCheck) => Promise<void>;
  loadDemo: () => Promise<void>;
  resetAll: () => Promise<void>;
  reload: () => Promise<void>;
}

const Ctx = createContext<Store | null>(null);

const EMPTY: AllData = { meta: EMPTY_META, sessions: [], weights: [], measurements: [], nutrition: [] };

const upsert = <T, K extends keyof T>(list: T[], item: T, key: K) =>
  [...list.filter((x) => x[key] !== item[key]), item].sort((a, b) => String(a[key]).localeCompare(String(b[key])));

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AllData>(EMPTY);
  const [ready, setReady] = useState(false);
  const [active, setActiveState] = useState<ActiveSession | null>(null);

  const reload = useCallback(async () => {
    const [all, act] = await Promise.all([db.loadAll(), db.getActive()]);
    setData(all);
    setActiveState(act);
    setReady(true);
  }, []);

  useEffect(() => {
    reload();
    // Ask the browser not to evict our data under storage pressure.
    navigator.storage?.persist?.().catch(() => {});
  }, [reload]);

  const writeMeta = useCallback(async (meta: Meta) => {
    await db.saveMeta(meta);
    setData((d) => ({ ...d, meta }));
  }, []);

  const store = useMemo<Store>(() => ({
    ...data,
    ready,
    reload,
    active,
    startSession: async () => {
      const a = newActiveSession(data.meta);
      await db.setActive(a);
      setActiveState(a);
    },
    updateActive: (a) => {
      setActiveState(a);
      db.setActive(a);
    },
    discardActive: async () => {
      await db.setActive(null);
      setActiveState(null);
    },
    saveProfile: async (p) => writeMeta(buildProgramState(data.meta, p)),
    updateMeta: async (patch) => writeMeta({ ...data.meta, ...patch }),
    finishSession: async (s) => {
      const { meta, session } = applySession(data.meta, s);
      await db.put('sessions', session);
      await db.saveMeta(meta);
      await db.setActive(null);
      setActiveState(null);
      setData((d) => ({ ...d, meta, sessions: [...d.sessions, session] }));
      return session;
    },
    swapExercise: async (slotId, exerciseId) => {
      const m = data.meta;
      const st = swapState(m.slotStates[slotId], exerciseId, m.profile!);
      await writeMeta({
        ...m,
        slotStates: { ...m.slotStates, [slotId]: st },
        reasons: { ...m.reasons, [slotId]: 'Swapped exercise: find a weight/variation where the reps feel hard but clean.' },
      });
    },
    setWeight: async (w) => {
      await db.put('weights', w);
      setData((d) => ({ ...d, weights: upsert(d.weights, w, 'date') }));
    },
    deleteWeight: async (date) => {
      await db.remove('weights', date);
      setData((d) => ({ ...d, weights: d.weights.filter((w) => w.date !== date) }));
    },
    setMeasurement: async (m) => {
      await db.put('measurements', m);
      setData((d) => ({ ...d, measurements: upsert(d.measurements, m, 'date') }));
    },
    setNutrition: async (n) => {
      await db.put('nutrition', n);
      setData((d) => ({ ...d, nutrition: upsert(d.nutrition, n, 'date') }));
    },
    loadDemo: async () => {
      await db.replaceAll(buildDemoData());
      await reload();
    },
    resetAll: async () => {
      await db.replaceAll(EMPTY);
      await reload();
    },
  }), [data, ready, reload, writeMeta, active]);

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore outside StoreProvider');
  return s;
}
