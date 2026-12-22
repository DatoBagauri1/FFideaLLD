import type { StoreContext } from '../context';
import type { JobEngine } from '../engine/job';
import type { AppActions } from '../types';

type WorkshopActions = Pick<AppActions, 'setOnline' | 'triggerAction'>;

export function createWorkshopActions({ set, get, notify, log }: StoreContext, { applyStage, deliverFinding }: JobEngine): WorkshopActions {
  return {
    setOnline: (online) => {
      const s = get();
      if (online === s.online) return;
      if (!online) {
        set({ online: false });
        log('Tablets lost Wi-Fi and are saving locally', 'system', 'warning');
        notify({
          audience: 'mechanic',
          tone: 'warning',
          title: 'Tablet is offline',
          body: 'Photos, videos and status changes are saved here and sent when Wi-Fi returns.',
        });
        return;
      }
      set({ online: true });
      if (!s.queue.length) {
        log('Tablets are back online', 'system', 'success');
        return;
      }
      set({ syncing: true });
      setTimeout(() => {
        if (!get().online) {
          set({ syncing: false });
          return;
        }
        const q = get().queue;
        set({ queue: [] });
        const findings = q.filter((i) => i.kind === 'finding');
        findings.forEach((i) => deliverFinding(i.refId, true));
        const j = get().job;
        if (j?.queuedStage) {
          const next = j.queuedStage;
          set({ job: { ...j, queuedStage: null } });
          applyStage(next);
        }
        set({ syncing: false, lastSyncAt: Date.now() });
        log(`Tablets synced ${q.length} saved update${q.length === 1 ? '' : 's'}`, 'system', 'success');
        notify({
          audience: 'mechanic',
          tone: 'success',
          title: 'Back online',
          body: `${q.length} saved update${q.length === 1 ? '' : 's'} sent.`,
        });
        if (findings.length) {
          notify({
            audience: 'customer',
            tone: 'info',
            title: `${findings.length} new inspection finding${findings.length === 1 ? '' : 's'}`,
            body: 'Open the report to see the photos and video.',
            route: '/report',
          });
        }
      }, 1800);
    },

    triggerAction: (id) => {
      const s = get();
      if (s.kpis[id].actionDone) return;
      set({ kpis: { ...s.kpis, [id]: { ...s.kpis[id], actionDone: true } } });
      switch (id) {
        case 'utilization':
          set((st) => ({
            occTarget: 0.8,
            pulse: { ...st.pulse, onlineBooked: st.pulse.onlineBooked + 11, totalBooked: st.pulse.totalBooked + 11 },
          }));
          log('Afternoon offer sent to 1,240 customers: 10% off from 13:00', 'manager', 'info');
          notify({
            audience: 'manager',
            tone: 'success',
            title: 'Afternoon offer sent',
            body: '11 bookings moved to the afternoon (simulated).',
            route: '/bays',
          });
          notify({
            audience: 'customer',
            tone: 'info',
            title: 'Skip the morning rush',
            body: 'Book any time from 13:00 and save 10%.',
            route: '/booking',
          });
          break;
        case 'wait':
          set((st) => ({ goals: { ...st.goals, wait: 18 } }));
          log('2 mechanics moved to the express bays', 'manager', 'info');
          notify({ audience: 'manager', tone: 'success', title: '2 mechanics moved to express', body: 'The drop-off queue should start to shrink.' });
          break;
        case 'onTime':
          set((st) => ({ goals: { ...st.goals, onTime: 84 } }));
          log('New ready times sent to 9 customers', 'manager', 'info');
          notify({ audience: 'manager', tone: 'success', title: 'New ready times sent', body: '9 customers know their car will be late.' });
          break;
        case 'upsell':
          set({ upsellBoost: 4.6 });
          log('12 video reports flagged for review', 'manager', 'info');
          notify({ audience: 'manager', tone: 'success', title: '12 reports flagged for review', body: 'Clearer videos should raise approvals.' });
          break;
        case 'parts':
          set((st) => ({ goals: { ...st.goals, parts: 11 } }));
          log('Warehouse asked to rush parts for 4 jobs', 'manager', 'info');
          notify({ audience: 'manager', tone: 'success', title: 'Warehouse asked to rush parts', body: '4 waiting jobs go to the front of the queue.' });
          break;
      }
    },
  };
}
