import { useSegments } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { PAST_VISITS } from '@/data/history';
import { useApp } from '@/store/useAppStore';
import type { Role } from '@/types';
import { carHistory } from './history';

const GROUP_ROLE: Record<string, Role> = { '(customer)': 'customer', '(manager)': 'manager', '(mechanic)': 'mechanic' };

/** The role whose screens are showing. Sheets sit outside the role groups, so they keep the last one. */
export function useRole(): Role {
  const group = (useSegments() as string[])[0];
  const last = useApp((s) => s.role);
  return GROUP_ROLE[group] ?? last;
}

/** Drives the whole demo: one tick per second advances jobs, bays and KPIs. */
export function useSimulationEngine() {
  useEffect(() => {
    const id = setInterval(() => useApp.getState().tick(), 1000);
    return () => clearInterval(id);
  }, []);
}

/** One car's repair history: the workshop's records for a returning customer, then this demo's visits. */
export function useCarHistory(vehicleId: string) {
  const visits = useApp((s) => s.visits);
  const returning = useApp((s) => s.returning);
  return useMemo(() => carHistory(returning ? [...PAST_VISITS, ...visits] : visits, vehicleId), [visits, returning, vehicleId]);
}

/** Re-render every `ms`, for "12s ago" labels. */
export function useNow(ms = 5000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(id);
  }, [ms]);
  return now;
}
