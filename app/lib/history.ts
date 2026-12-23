import { RECOMMENDATIONS } from '@/data/findings';
import { VEHICLE_MAP } from '@/data/vehicles';
import type { Job, PastVisit } from '@/types';
import { isoDay } from './format';
import { baseLines, priceSummary } from './logic';

export const visitTotal = (v: PastVisit) => v.lines.reduce((a, l) => a + l.parts + l.labor, 0) - v.discount;

/** One car's visits, newest first, with what the screens say about them. */
export function carHistory(all: PastVisit[], vehicleId: string) {
  // Reversed first so that, on the same day, the visit added last comes first.
  const visits = all
    .filter((v) => v.vehicleId === vehicleId)
    .reverse()
    .sort((a, b) => b.date.localeCompare(a.date));
  return { visits, spent: visits.reduce((a, v) => a + visitTotal(v), 0) };
}

/** The record a finished job leaves in its car's history. */
export function visitFromJob(job: Job, day = new Date()): PastVisit {
  const approved = RECOMMENDATIONS.filter((r) => job.decisions[r.id] === 'approved');
  const deferred = RECOMMENDATIONS.filter((r) => job.decisions[r.id] === 'deferred');
  return {
    id: job.id,
    vehicleId: job.vehicleId,
    date: isoDay(day),
    mileageKm: VEHICLE_MAP[job.vehicleId].mileageKm,
    mechanic: job.mechanic,
    lines: [...baseLines(job.serviceIds), ...approved].map(({ title, parts, labor }) => ({ title, parts, labor })),
    discount: priceSummary(job.serviceIds, job.offPeak).discount,
    advised: deferred.map(({ title, severity }) => ({ title, severity })),
  };
}
