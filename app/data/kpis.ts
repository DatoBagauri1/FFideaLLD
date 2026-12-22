import type { KpiDef, KpiId } from '@/types';

/** Five live KPIs with alert thresholds and one-tap remediation actions. */
export const KPI_DEFS: KpiDef[] = [
  {
    id: 'utilization',
    label: 'Bays in use',
    unit: '%',
    baseline2026: 61,
    target: 80,
    threshold: 65,
    direction: 'higher',
    action: 'Send afternoon offer',
    actionDone: 'Offer sent, afternoon filling up',
  },
  {
    id: 'wait',
    label: 'Average wait',
    unit: 'min',
    baseline2026: 52,
    target: 15,
    threshold: 20,
    direction: 'lower',
    action: 'Move 2 mechanics to express',
    actionDone: '2 mechanics moved to express',
  },
  {
    id: 'onTime',
    label: 'Finished on time',
    unit: '%',
    baseline2026: 62,
    target: 90,
    threshold: 80,
    direction: 'higher',
    action: 'Send new ready times',
    actionDone: 'New times sent to 9 customers',
  },
  {
    id: 'upsell',
    label: 'Extras approved',
    unit: '%',
    baseline2026: 12,
    target: 18,
    threshold: 16,
    direction: 'higher',
    action: 'Review video reports',
    actionDone: '12 reports flagged for review',
  },
  {
    id: 'parts',
    label: 'Wait for parts',
    unit: 'min',
    baseline2026: 24,
    target: 10,
    threshold: 15,
    direction: 'lower',
    action: 'Ask warehouse to rush parts',
    actionDone: 'Warehouse rushing 4 jobs',
    note: 'Our assumption, not from the case',
  },
];

export const KPI_MAP = Object.fromEntries(KPI_DEFS.map((k) => [k.id, k])) as Record<KpiId, KpiDef>;

export const isAlerting = (def: KpiDef, value: number) =>
  def.direction === 'higher' ? value < def.threshold : value > def.threshold;
