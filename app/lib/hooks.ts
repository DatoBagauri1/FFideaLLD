import { useSegments } from 'expo-router';
import { useEffect, useState } from 'react';
import { useApp } from '@/store/useAppStore';
import type { Role } from '@/types';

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

/** Re-render every `ms`, for "12s ago" labels. */
export function useNow(ms = 5000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(id);
  }, [ms]);
  return now;
}
