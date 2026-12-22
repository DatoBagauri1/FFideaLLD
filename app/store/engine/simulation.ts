import { CENTER } from '@/data/case';
import { FINDINGS } from '@/data/findings';
import { isTimed, stageProgress } from '@/lib/logic';
import type { KpiId } from '@/types';
import type { StoreContext } from '../context';
import { KPI_IDS } from '../initial';
import { simulateBays } from './bays';
import type { JobEngine } from './job';

/** Demo time compression: one real second = 3 workshop minutes. */
export const DEMO_MIN_PER_TICK = 3;

const RATE: Record<KpiId, number> = { utilization: 0.18, wait: 0.12, onTime: 0.12, upsell: 0.2, parts: 0.12 };
const JITTER: Record<KpiId, number> = { utilization: 0.5, wait: 0.6, onTime: 0.4, upsell: 0.1, parts: 0.5 };

function clampKpi(id: KpiId, v: number) {
  if (id === 'wait' || id === 'parts') return Math.max(3, v);
  return Math.max(0, Math.min(100, v));
}

/** One second of the demo: advances the job, the bays, the KPIs and the day's takings. */
export function createTick({ set, get, log }: StoreContext, { captureInternal, completeStage }: JobEngine) {
  return () => {
    const s0 = get();
    const tickCount = s0.tickCount + 1;
    set({ tickCount });

    // 1 ─ the customer's job (autopilot)
    const j = s0.job;
    if (j && s0.autopilot && !j.queuedStage && isTimed(j.stage)) {
      const stage = j.stage;
      const plan = j.plan[stage];
      const stageElapsed = Math.min(plan, j.stageElapsed + DEMO_MIN_PER_TICK);
      set({ job: { ...j, stageElapsed } });
      if (stage === 'diagnostics') {
        const due = Math.min(FINDINGS.length, Math.ceil((stageElapsed / plan) * FINDINGS.length));
        for (let i = 0; i < due; i++) captureInternal(FINDINGS[i].id);
      }
      if (stageElapsed >= plan) completeStage();
    }

    // 2 ─ workshop bays
    const jj = get().job;
    let bays = get().bays.map((b) =>
      b.status === 'occupied' && !b.isCustomer ? { ...b, progress: Math.min(1, b.progress + 0.02 + Math.random() * 0.03) } : b,
    );
    if (jj && (jj.stage === 'diagnostics' || jj.stage === 'in_progress')) {
      const p = stageProgress(jj);
      bays = bays.map((b) => (b.isCustomer ? { ...b, progress: p } : b));
    }
    if (tickCount % 2 === 0) {
      const res = simulateBays(bays, get().occTarget);
      bays = res.bays;
      if (res.event && Math.random() < 0.45) log(res.event, 'system');
    }
    set({ bays });

    // 3 ─ KPIs drift toward live goals
    const s = get();
    const busy = s.bays.filter((b) => b.status !== 'idle').length;
    const goals: Record<KpiId, number> = {
      utilization: (busy / CENTER.bays) * 100,
      wait: s.goals.wait,
      onTime: s.goals.onTime,
      upsell: (s.upsellStats.approved / s.upsellStats.offered) * 100 + s.upsellBoost,
      parts: s.goals.parts,
    };
    const kpis = { ...s.kpis };
    for (const id of KPI_IDS) {
      const k = kpis[id];
      const value = clampKpi(id, k.value + (goals[id] - k.value) * RATE[id] + (Math.random() - 0.5) * JITTER[id]);
      kpis[id] = { ...k, value };
    }

    // 4 ─ business pulse
    let pulse = s.pulse;
    if (tickCount % 4 === 0 && Math.random() < 0.6) pulse = { ...pulse, revenue: pulse.revenue + 90 + Math.round(Math.random() * 330) };
    if (tickCount % 7 === 0 && Math.random() < 0.5) pulse = { ...pulse, cars: pulse.cars + 1 };
    set({ kpis, pulse });
  };
}
