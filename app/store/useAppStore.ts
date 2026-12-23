import { create } from 'zustand';
import { createBookingActions } from './actions/booking';
import { createJobActions } from './actions/job';
import { createWorkshopActions } from './actions/workshop';
import { createContext } from './context';
import { createJobEngine } from './engine/job';
import { createTick } from './engine/simulation';
import { createInitial } from './initial';
import type { AppState, Pulse } from './types';

export const useApp = create<AppState>()((set, get) => {
  const ctx = createContext(set, get);
  const engine = createJobEngine(ctx);

  return {
    ...createInitial(),
    ...createBookingActions(ctx),
    ...createJobActions(ctx, engine),
    ...createWorkshopActions(ctx, engine),
    tick: createTick(ctx, engine),

    setRole: (role) => set({ role }),
    setAutopilot: (autopilot) => set({ autopilot }),
    setReturning: (returning) => set({ returning }),
    dismissNotification: (id) =>
      set((s) => ({ notifications: s.notifications.map((n) => (n.id === id ? { ...n, dismissed: true } : n)) })),

    // Like the role, the kind of customer is a choice of the presenter, so starting over keeps it.
    resetDemo: () => set({ ...createInitial(), role: get().role, returning: get().returning }),
  };
});

export const npsOf = (p: Pulse) => {
  const n = p.promoters + p.passives + p.detractors;
  return n ? ((p.promoters - p.detractors) / n) * 100 : 0;
};
