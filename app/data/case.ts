/**
 * MotionCare flagship service center — figures from the BTU 2027 business case
 * (the team calls the concept "Digital Workshop"). All data is a teaching simulation of a fictional company.
 */

export const CENTER = {
  bays: 25,
  expressBays: 8,
  complexBays: 17,
  mechanics: 40,
  staff: 65,
  workingDays: 312,
  hoursPerDay: 10,
  carsPerDay: 103,
  budget: 300_000,
} as const;

export const CASE_TABLE: { label: string; y2024: string; y2026: string; worse: boolean }[] = [
  { label: 'Annual visits', y2024: '35,000', y2026: '32,000', worse: true },
  { label: 'Revenue', y2024: '₾7.0M', y2026: '₾7.5M', worse: false },
  { label: 'Gross margin', y2024: '35%', y2026: '28%', worse: true },
  { label: 'Operating costs', y2024: '₾1.75M', y2026: '₾2.55M', worse: true },
  { label: 'EBITDA', y2024: '₾700k', y2026: '−₾450k', worse: true },
  { label: 'Bays in use', y2024: '78%', y2026: '61%', worse: true },
  { label: 'Average wait', y2024: '25 min', y2026: '52 min', worse: true },
  { label: 'Online booking', y2024: '30%', y2026: '22%', worse: true },
  { label: 'Finished on time', y2024: '85%', y2026: '62%', worse: true },
  { label: 'Extras approved', y2024: '18%', y2026: '12%', worse: true },
  { label: 'NPS', y2024: '85', y2026: '70', worse: true },
];

/** The five two-hour windows of the daily flow table (section 03 of the case). */
export const FLOW_WINDOWS = ['09–11', '11–13', '13–15', '15–17', '17–19'] as const;

/** 2026 baseline — 103 cars/day, 63% of them crammed into 09:00–13:00. */
export const FLOW_BASELINE = [38, 27, 15, 14, 9];
export const WINDOW_UTIL_BASELINE = [95, 85, 50, 45, 30];
export const WINDOW_WAIT_BASELINE = [75, 60, 30, 20, 15];

/** "With the Digital Workshop" — same 103 cars, load-balanced by smart booking + off-peak pricing. */
export const FLOW_AFTER = [22, 22, 21, 20, 18];
export const WINDOW_WAIT_AFTER = [22, 20, 18, 15, 12];

export const peakShare = (flow: number[]) => {
  const total = flow.reduce((a, b) => a + b, 0) || 1;
  return ((flow[0] + flow[1]) / total) * 100;
};
