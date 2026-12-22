import { RECOMMENDATIONS } from '@/data/findings';
import { SERVICE_MAP } from '@/data/services';
import { CLOSING_MIN, OFF_PEAK_DISCOUNT, SLOTS } from '@/data/slots';
import type { Decision, Demand, Job, JobStage, ServiceId, StagePlan, TimedStage, TimeSlot, Vehicle } from '@/types';

// ─── AI ETA predictor ─────────────────────────────────────────────
// A transparent, explainable model: each component is shown to the customer.
// In production the multipliers are learned from historical job cards; here they
// are calibrated to the case's peak/off-peak utilisation table.

const QUEUE_BASE: Record<Demand, number> = { peak: 10, busy: 5, offpeak: 0 };
const CONFIDENCE: Record<Demand, number> = { peak: 71, busy: 80, offpeak: 93 };
const BAND: Record<Demand, number> = { peak: 25, busy: 15, offpeak: 8 };

export interface EtaBreakdown {
  intake: number;
  queue: number;
  inspection: number;
  labor: number;
  complexity: number;
  qc: number;
  total: number;
  startMin: number;
  readyMin: number;
  confidence: number;
  band: number;
  expressQc: boolean;
}

export function predictEta(vehicle: Vehicle, serviceIds: ServiceId[], slot: TimeSlot): EtaBreakdown {
  const labor = serviceIds.reduce((a, id) => a + SERVICE_MAP[id].durationMin, 0);
  const complexity = Math.round(labor * (vehicle.complexity - 1));
  const queue = Math.max(0, Math.round(labor * (slot.loadFactor - 1))) + QUEUE_BASE[slot.demand];
  const intake = 10;
  const inspection = 15;
  const expressQc = slot.demand === 'offpeak';
  const qc = expressQc ? 5 : 10;
  const total = intake + queue + inspection + labor + complexity + qc;
  const startMin = slot.hour * 60;
  return {
    intake,
    queue,
    inspection,
    labor,
    complexity,
    qc,
    total,
    startMin,
    readyMin: startMin + total,
    confidence: CONFIDENCE[slot.demand],
    band: BAND[slot.demand],
    expressQc,
  };
}

export const slotFits = (vehicle: Vehicle, serviceIds: ServiceId[], slot: TimeSlot) =>
  slot.capacityLeft > 0 && (serviceIds.length === 0 || predictEta(vehicle, serviceIds, slot).readyMin <= CLOSING_MIN);

/** Load-balancing nudge: best off-peak alternative to a congested slot. */
export function bestOffPeak(vehicle: Vehicle, serviceIds: ServiceId[]) {
  return SLOTS.find((s) => s.demand === 'offpeak' && slotFits(vehicle, serviceIds, s)) ?? null;
}

export const planFromEta = (eta: EtaBreakdown): StagePlan => ({
  checkin: eta.intake + eta.queue,
  diagnostics: eta.inspection,
  in_progress: eta.labor + eta.complexity,
  qc: eta.qc,
});

// ─── Pricing ──────────────────────────────────────────────────────
export function baseLines(serviceIds: ServiceId[]) {
  return serviceIds.map((id) => {
    const s = SERVICE_MAP[id];
    return { id, title: s.name, parts: s.parts, labor: s.labor, total: s.price };
  });
}

export function priceSummary(serviceIds: ServiceId[], offPeak: boolean, decisions: Record<string, Decision> = {}) {
  const base = serviceIds.reduce((a, id) => a + SERVICE_MAP[id].price, 0);
  const discount = offPeak ? Math.round(base * OFF_PEAK_DISCOUNT) : 0;
  const approved = RECOMMENDATIONS.filter((r) => decisions[r.id] === 'approved');
  const additions = approved.reduce((a, r) => a + r.parts + r.labor, 0);
  const addMin = approved.reduce((a, r) => a + r.addMin, 0);
  const total = base - discount + additions;
  const vat = Math.round((total * 18) / 118); // Georgian VAT 18%, included
  return { base, discount, additions, addMin, total, vat, approvedCount: approved.length };
}

// ─── Job clock ────────────────────────────────────────────────────
const ORDER: JobStage[] = ['checkin', 'diagnostics', 'awaiting', 'in_progress', 'qc', 'ready', 'collected'];
export const stageRank = (s: JobStage) => ORDER.indexOf(s);

export function jobTimes(job: Job) {
  const p = job.plan;
  const totalPlan = p.checkin + p.diagnostics + p.in_progress + p.qc;
  let done = 0;
  switch (job.stage) {
    case 'checkin':
      done = job.stageElapsed;
      break;
    case 'diagnostics':
      done = p.checkin + job.stageElapsed;
      break;
    case 'awaiting':
      done = p.checkin + p.diagnostics;
      break;
    case 'in_progress':
      done = p.checkin + p.diagnostics + job.stageElapsed;
      break;
    case 'qc':
      done = p.checkin + p.diagnostics + p.in_progress + job.stageElapsed;
      break;
    default:
      done = totalPlan;
  }
  return {
    totalPlan,
    done,
    remaining: Math.max(0, totalPlan - done),
    progress: totalPlan ? done / totalPlan : 0,
    nowMin: job.startMin + done,
    readyMin: job.startMin + totalPlan,
  };
}

/** Clock minute at which a given stage starts according to the plan. */
export function stageStartMin(job: Job, stage: JobStage) {
  const p = job.plan;
  const s = job.startMin;
  switch (stage) {
    case 'checkin':
      return s;
    case 'diagnostics':
      return s + p.checkin;
    case 'awaiting':
    case 'in_progress':
      return s + p.checkin + p.diagnostics;
    case 'qc':
      return s + p.checkin + p.diagnostics + p.in_progress;
    default:
      return s + p.checkin + p.diagnostics + p.in_progress + p.qc;
  }
}

export const stageProgress = (job: Job) => {
  if (job.stage === 'checkin' || job.stage === 'diagnostics' || job.stage === 'in_progress' || job.stage === 'qc') {
    const plan = job.plan[job.stage];
    return plan ? Math.min(1, job.stageElapsed / plan) : 1;
  }
  return job.stage === 'awaiting' ? 1 : 0;
};

export const isTimed = (s: JobStage): s is TimedStage =>
  s === 'checkin' || s === 'diagnostics' || s === 'in_progress' || s === 'qc';
