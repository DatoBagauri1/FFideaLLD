import { INITIAL_BAYS } from '@/data/bays';
import { FLOW_AFTER } from '@/data/case';
import { uid } from '@/lib/random';
import type { KpiId, KpiState } from '@/types';
import type { AppData } from './types';

export const KPI_IDS: KpiId[] = ['utilization', 'wait', 'onTime', 'upsell', 'parts'];

/** The state every demo starts from, and returns to on reset. */
export function createInitial(): AppData {
  const t = Date.now();
  const baseline: Record<KpiId, number> = { utilization: 61, wait: 52, onTime: 62, upsell: 12, parts: 24 };
  const kpis = Object.fromEntries(
    KPI_IDS.map((id) => [id, { value: baseline[id], actionDone: false }]),
  ) as Record<KpiId, KpiState>;
  return {
    role: 'customer',
    draft: { vehicleId: 'v1', serviceIds: ['oil'], slotId: '10:00' },
    job: null,
    seenFindings: 0,
    visits: [],
    returning: true,
    bays: INITIAL_BAYS.map((b) => ({ ...b })),
    occTarget: 0.6,
    kpis,
    goals: { wait: 52, onTime: 62, parts: 24 },
    upsellBoost: 0,
    upsellStats: { offered: 250, approved: 30 }, // 12% rolling 7-day conversion
    pulse: {
      revenue: 14_820,
      cars: 61,
      onlineBooked: 22,
      totalBooked: 100,
      promoters: 300,
      passives: 80,
      detractors: 20, // NPS = 75% − 5% = 70
    },
    flowLive: [...FLOW_AFTER],
    notifications: [],
    activity: [
      { id: uid(), ts: t - 21_000, text: 'Afternoon bays are only 30–50% full', source: 'system', tone: 'warning' },
      { id: uid(), ts: t - 48_000, text: 'Bay 11: report sent, waiting for approval', source: 'mechanic', tone: 'warning' },
      { id: uid(), ts: t - 70_000, text: 'Bay 14: Toyota Land Cruiser in final check', source: 'mechanic', tone: 'info' },
      { id: uid(), ts: t - 95_000, text: 'Morning rush: 38 cars for 25 bays, 75 min queue', source: 'system', tone: 'critical' },
    ],
    online: true,
    syncing: false,
    queue: [],
    lastSyncAt: null,
    autopilot: true,
    tickCount: 0,
  };
}
