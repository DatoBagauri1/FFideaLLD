import type { Demand, TimeSlot } from '@/types';

/**
 * Bookable hourly slots for tomorrow. Demand bands come straight from the case's
 * daily-flow table: 09–11 (38 cars, 95% util), 11–13 (27, 85%), then 13–19 runs at 30–50%.
 */
const LOAD = [1.35, 1.2, 1.0, 0.95, 0.9];
const CAPACITY: Record<number, number> = {
  9: 0,
  10: 2,
  11: 3,
  12: 5,
  13: 9,
  14: 11,
  15: 10,
  16: 12,
  17: 13,
  18: 14,
};

export const SLOTS: TimeSlot[] = Array.from({ length: 10 }, (_, i) => {
  const hour = 9 + i;
  const window = Math.floor(i / 2);
  const demand: Demand = window === 0 ? 'peak' : window === 1 ? 'busy' : 'offpeak';
  return {
    id: `${String(hour).padStart(2, '0')}:00`,
    hour,
    window,
    demand,
    loadFactor: LOAD[window],
    capacityLeft: CAPACITY[hour],
  };
});

export const SLOT_MAP = Object.fromEntries(SLOTS.map((s) => [s.id, s])) as Record<string, TimeSlot>;

export const CLOSING_MIN = 19 * 60;
export const OFF_PEAK_DISCOUNT = 0.1;
