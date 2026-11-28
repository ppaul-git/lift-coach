import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { WeightEntry } from '../core/stats';
import { EMPTY_META, type ActiveSession, type AllData, type BackupFile, type Measurement, type Meta, type NutritionCheck, type Photo, type Session } from './types';

interface LiftDB extends DBSchema {
  meta: { key: string; value: Meta };
  sessions: { key: string; value: Session };
  weights: { key: string; value: WeightEntry };
  measurements: { key: string; value: Measurement };
  nutrition: { key: string; value: NutritionCheck };
  photos: { key: string; value: Photo };
  active: { key: string; value: ActiveSession };
}

type ListStore = 'sessions' | 'weights' | 'measurements' | 'nutrition';

let dbPromise: Promise<IDBPDatabase<LiftDB>> | null = null;

function db() {
  dbPromise ??= openDB<LiftDB>('lift-coach', 2, {
    upgrade(d, oldVersion) {
      if (oldVersion < 1) {
        d.createObjectStore('meta');
        d.createObjectStore('sessions', { keyPath: 'id' });
        d.createObjectStore('weights', { keyPath: 'date' });
        d.createObjectStore('measurements', { keyPath: 'date' });
        d.createObjectStore('nutrition', { keyPath: 'date' });
        d.createObjectStore('photos', { keyPath: 'id' });
      }
      if (oldVersion < 2) d.createObjectStore('active');
    },
  });
  return dbPromise;
}

export async function getActive(): Promise<ActiveSession | null> {
  return (await (await db()).get('active', 'active')) ?? null;
}

export async function setActive(a: ActiveSession | null) {
  const d = await db();
  if (a) await d.put('active', a, 'active');
  else await d.delete('active', 'active');
}

export async function loadAll(): Promise<AllData> {
  const d = await db();
  const [meta, sessions, weights, measurements, nutrition] = await Promise.all([
    d.get('meta', 'meta'),
    d.getAll('sessions'),
    d.getAll('weights'),
    d.getAll('measurements'),
    d.getAll('nutrition'),
  ]);
  return {
    meta: { ...EMPTY_META, ...meta },
    sessions: sessions.sort((a, b) => a.startedAt - b.startedAt),
    weights: weights.sort((a, b) => a.date.localeCompare(b.date)),
    measurements: measurements.sort((a, b) => a.date.localeCompare(b.date)),
    nutrition: nutrition.sort((a, b) => a.date.localeCompare(b.date)),
  };
}

export async function saveMeta(meta: Meta) {
  await (await db()).put('meta', meta, 'meta');
}

export async function put<S extends ListStore>(store: S, value: LiftDB[S]['value']) {
  await (await db()).put(store, value as never);
}

export async function remove(store: ListStore | 'photos', key: string) {
  await (await db()).delete(store, key);
}

export async function listPhotos(): Promise<Photo[]> {
  return (await (await db()).getAll('photos')).sort((a, b) => a.date.localeCompare(b.date));
}

export async function putPhoto(photo: Photo) {
  await (await db()).put('photos', photo);
}

/** Replace everything (used by import and demo seeding). */
export async function replaceAll(data: AllData, photos: Photo[] = []) {
  const d = await db();
  const tx = d.transaction(['meta', 'sessions', 'weights', 'measurements', 'nutrition', 'photos', 'active'], 'readwrite');
  await Promise.all([
    tx.objectStore('active').clear(),
    tx.objectStore('meta').clear(),
    tx.objectStore('sessions').clear(),
    tx.objectStore('weights').clear(),
    tx.objectStore('measurements').clear(),
    tx.objectStore('nutrition').clear(),
    tx.objectStore('photos').clear(),
  ]);
  await tx.objectStore('meta').put(data.meta, 'meta');
  for (const s of data.sessions) await tx.objectStore('sessions').put(s);
  for (const w of data.weights) await tx.objectStore('weights').put(w);
  for (const m of data.measurements) await tx.objectStore('measurements').put(m);
  for (const n of data.nutrition) await tx.objectStore('nutrition').put(n);
  for (const p of photos) await tx.objectStore('photos').put(p);
  await tx.done;
}

// --- Backup ----------------------------------------------------------------

const blobToDataUrl = (b: Blob) =>
  new Promise<string>((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result as string);
    r.onerror = () => rej(r.error);
    r.readAsDataURL(b);
  });

export async function exportBackup(): Promise<BackupFile> {
  const data = await loadAll();
  const photos = await listPhotos();
  return {
    app: 'lift-coach',
    version: 1,
    exportedAt: new Date().toISOString(),
    ...data,
    photos: await Promise.all(photos.map(async (p) => ({ id: p.id, date: p.date, dataUrl: await blobToDataUrl(p.blob) }))),
  };
}

export async function importBackup(json: string): Promise<void> {
  const f = JSON.parse(json) as BackupFile;
  if (f.app !== 'lift-coach' || f.version !== 1) throw new Error('This file is not a Lift Coach backup.');
  const photos: Photo[] = await Promise.all(
    (f.photos ?? []).map(async (p) => ({ id: p.id, date: p.date, blob: await (await fetch(p.dataUrl)).blob() })),
  );
  await replaceAll(
    {
      meta: { ...EMPTY_META, ...f.meta },
      sessions: f.sessions ?? [],
      weights: f.weights ?? [],
      measurements: f.measurements ?? [],
      nutrition: f.nutrition ?? [],
    },
    photos,
  );
}
