import type { StoreApi } from 'zustand';
import { uid } from '@/lib/random';
import type { ActivityEvent, AppNotification, Bay, Tone } from '@/types';
import type { AppState } from './types';

/** What every group of actions receives, so none of them import the store itself. */
export function createContext(set: StoreApi<AppState>['setState'], get: StoreApi<AppState>['getState']) {
  const notify = (n: Omit<AppNotification, 'id' | 'ts' | 'dismissed'>) =>
    set((s) => ({ notifications: [...s.notifications.slice(-24), { ...n, id: uid(), ts: Date.now(), dismissed: false }] }));

  const log = (text: string, source: ActivityEvent['source'], tone: Tone = 'info') =>
    set((s) => ({ activity: [{ id: uid(), ts: Date.now(), text, source, tone }, ...s.activity].slice(0, 40) }));

  const patchBay = (id: number, p: Partial<Bay>) =>
    set((s) => ({ bays: s.bays.map((b) => (b.id === id ? { ...b, ...p } : b)) }));

  return { set, get, notify, log, patchBay };
}

export type StoreContext = ReturnType<typeof createContext>;
