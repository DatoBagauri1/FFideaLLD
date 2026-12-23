import { FINDINGS, FINDING_MAP, SEVERITY_LABEL } from '@/data/findings';
import { VEHICLE_MAP } from '@/data/vehicles';
import { visitFromJob } from '@/lib/history';
import { isTimed, stageStartMin } from '@/lib/logic';
import { uid } from '@/lib/random';
import { STAGE_LABEL } from '@/lib/status';
import type { Job, JobStage } from '@/types';
import type { StoreContext } from '../context';
import { IDLE_PATCH } from './bays';

const NEXT: Partial<Record<JobStage, JobStage>> = {
  checkin: 'diagnostics',
  diagnostics: 'awaiting',
  in_progress: 'qc',
  qc: 'ready',
};

export const vehicleOf = (j: Job) => VEHICLE_MAP[j.vehicleId];

/** Moves the customer's job through its stages and decides what reaches the server while offline. */
export function createJobEngine({ set, get, notify, log, patchBay }: StoreContext) {
  /** Server receives a finding, which then becomes visible to the customer. */
  const deliverFinding = (fid: string, quiet = false) => {
    const j = get().job;
    if (!j || j.deliveredIds.includes(fid)) return;
    set({ job: { ...j, deliveredIds: [...j.deliveredIds, fid] } });
    const f = FINDING_MAP[fid];
    if (!quiet && (j.deliveredIds.length === 0 || f.severity === 'critical')) {
      notify({
        audience: 'customer',
        tone: f.severity === 'critical' ? 'critical' : 'info',
        title: `New ${f.media}: ${f.title}`,
        body: `${SEVERITY_LABEL[f.severity]}, measured at ${f.measurement}.`,
        route: '/report',
      });
    }
  };

  /** Mechanic tablet captures a finding; cached locally when offline. */
  const captureInternal = (fid: string) => {
    const s = get();
    const j = s.job;
    if (!j || j.capturedIds.includes(fid)) return;
    set({ job: { ...j, capturedIds: [...j.capturedIds, fid] } });
    if (s.online) {
      deliverFinding(fid);
    } else {
      const f = FINDING_MAP[fid];
      set((st) => ({
        queue: [
          ...st.queue,
          { id: uid(), kind: 'finding', refId: fid, label: `${f.media === 'video' ? 'Video' : 'Photo'} of ${f.title.toLowerCase()}`, at: Date.now() },
        ],
      }));
    }
  };

  const applyStage = (next: JobStage) => {
    const j = get().job;
    if (!j) return;
    const v = vehicleOf(j);
    const car = `${v.make} ${v.model}`;
    set({
      job: { ...j, stage: next, stageElapsed: 0, queuedStage: null, history: { ...j.history, [next]: stageStartMin(j, next) } },
    });
    switch (next) {
      case 'diagnostics':
        patchBay(j.bayId, { status: 'occupied', progress: 0.05 });
        notify({
          audience: 'customer',
          tone: 'info',
          title: `Your ${v.model} is in bay ${j.bayId}`,
          body: `${j.mechanic} has started the inspection.`,
          route: '/status',
        });
        log(`Bay ${j.bayId}: inspection started on ${v.plate}`, 'mechanic');
        break;
      case 'awaiting':
        patchBay(j.bayId, { status: 'awaiting' });
        notify({
          audience: 'customer',
          tone: 'warning',
          title: 'Inspection done, your decision needed',
          body: '1 critical and 2 recommended repairs to look at.',
          route: '/report',
        });
        notify({
          audience: 'mechanic',
          tone: 'info',
          title: 'Report sent to customer',
          body: 'Wait for their approval before doing extra work.',
        });
        log(`Bay ${j.bayId}: report sent, waiting for approval`, 'mechanic', 'warning');
        break;
      case 'in_progress':
        patchBay(j.bayId, { status: 'occupied', progress: 0 });
        break;
      case 'qc':
        patchBay(j.bayId, { status: 'qc', progress: 1 });
        notify({
          audience: 'customer',
          tone: 'info',
          title: 'Repair finished',
          body: `A second technician is checking the work.`,
          route: '/status',
        });
        log(`Bay ${j.bayId}: ${v.plate} sent for final check`, 'mechanic');
        break;
      case 'ready':
        patchBay(j.bayId, IDLE_PATCH);
        set((s) => ({ goals: { ...s.goals, onTime: Math.min(95, s.goals.onTime + 0.6) } }));
        notify({
          audience: 'customer',
          tone: 'success',
          title: 'Your car is ready',
          body: 'Collect it from Lane B with your pickup code.',
          route: '/payment',
        });
        notify({
          audience: 'manager',
          tone: 'success',
          title: `Bay ${j.bayId} is free`,
          body: `${car} is ready for pickup.`,
          route: '/bays',
        });
        log(`${v.plate} passed final check and is in Lane B`, 'mechanic', 'success');
        break;
      case 'collected':
        set((s) => (s.visits.some((x) => x.id === j.id) ? {} : { visits: [...s.visits, visitFromJob(j)] }));
        log(`${v.plate} collected from locker B-07`, 'customer', 'success');
        break;
    }
  };

  /** Stage changes reach the server only when the tablet is online. */
  const requestStage = (next: JobStage) => {
    const s = get();
    const j = s.job;
    if (!j) return;
    if (!s.online) {
      if (j.queuedStage) return;
      set({
        job: { ...j, queuedStage: next },
        queue: [...s.queue, { id: uid(), kind: 'stage', refId: next, label: `Status change to ${STAGE_LABEL[next].toLowerCase()}`, at: Date.now() }],
      });
      return;
    }
    applyStage(next);
  };

  const completeStage = () => {
    const j = get().job;
    if (!j || !isTimed(j.stage)) return;
    const next = NEXT[j.stage];
    if (!next) return;
    if (j.stage === 'diagnostics') FINDINGS.forEach((f) => captureInternal(f.id));
    const cur = get().job!;
    if (isTimed(cur.stage)) set({ job: { ...cur, stageElapsed: cur.plan[cur.stage] } });
    requestStage(next);
  };

  return { deliverFinding, captureInternal, applyStage, completeStage };
}

export type JobEngine = ReturnType<typeof createJobEngine>;
