import { CAR_POOL, MECHANIC_POOL, SERVICE_POOL, randomPlate } from '@/data/bays';
import { CENTER } from '@/data/case';
import { pick } from '@/lib/random';
import type { Bay, BayStatus } from '@/types';

export const IDLE_PATCH: Partial<Bay> = {
  status: 'idle',
  car: undefined,
  plate: undefined,
  service: undefined,
  mechanic: undefined,
  progress: 0,
  isCustomer: false,
};

/** One pure step of the background workshop: cars arrive, wait for approval, pass QC and leave. */
export function simulateBays(bays: Bay[], occTarget: number): { bays: Bay[]; event?: string } {
  const hasCustomer = bays.some((b) => b.isCustomer);
  const busy = bays.filter((b) => b.status !== 'idle').length;
  const target = Math.round(CENTER.bays * occTarget) + (hasCustomer ? 1 : 0);
  const pool = bays.filter((b) => !b.isCustomer);
  const by = (st: BayStatus) => pool.filter((b) => b.status === st);
  const patch = (id: number, p: Partial<Bay>) => bays.map((b) => (b.id === id ? { ...b, ...p } : b));

  if (busy < target && by('idle').length) {
    const b = pick(by('idle'));
    const onBays = new Set(bays.map((x) => x.car).filter(Boolean));
    const fresh = CAR_POOL.filter((c) => !onBays.has(c));
    const car = pick(fresh.length ? fresh : CAR_POOL);
    return {
      bays: patch(b.id, {
        status: 'occupied',
        car,
        plate: randomPlate(),
        service: pick(SERVICE_POOL[b.zone]),
        mechanic: pick(MECHANIC_POOL),
        progress: 0,
      }),
      event: `Bay ${b.id}: ${car} arrived from drop-off`,
    };
  }
  if (busy > target) {
    if (by('qc').length) {
      const b = pick(by('qc'));
      return { bays: patch(b.id, IDLE_PATCH), event: `Bay ${b.id} is free, ${b.car} sent to pickup` };
    }
    const nearlyDone = by('occupied').filter((b) => b.progress > 0.6);
    if (nearlyDone.length) return { bays: patch(pick(nearlyDone).id, { status: 'qc', progress: 1 }) };
    return { bays };
  }
  const r = Math.random();
  const finished = by('occupied').filter((b) => b.progress >= 0.98);
  if (finished.length && r < 0.5) return { bays: patch(pick(finished).id, { status: 'qc', progress: 1 }) };
  if (by('awaiting').length && r < 0.72) {
    const b = pick(by('awaiting'));
    return { bays: patch(b.id, { status: 'occupied' }), event: `Bay ${b.id}: customer approved extra work` };
  }
  if (by('qc').length && r < 0.88) {
    const b = pick(by('qc'));
    return { bays: patch(b.id, IDLE_PATCH), event: `Bay ${b.id}: passed final check, sent to pickup` };
  }
  const mid = by('occupied').filter((b) => b.progress > 0.2 && b.progress < 0.6);
  if (mid.length) {
    const b = pick(mid);
    return { bays: patch(b.id, { status: 'awaiting' }), event: `Bay ${b.id}: video report sent to customer` };
  }
  return { bays };
}
