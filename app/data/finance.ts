/**
 * Two-year base case for the new operating model (section V of the case).
 * 2026 column is the case baseline; Year 1 / Year 2 are our projections.
 */

export interface PnlYear {
  label: string;
  visits: number;
  avgCheck: number;
  revenue: number;
  grossMargin: number; // %
  opex: number;
}

export const PNL: PnlYear[] = [
  { label: '2026', visits: 32_000, avgCheck: 234, revenue: 7_500_000, grossMargin: 28, opex: 2_550_000 },
  { label: 'Year 1', visits: 33_600, avgCheck: 245, revenue: 8_232_000, grossMargin: 31, opex: 2_480_000 },
  { label: 'Year 2', visits: 35_900, avgCheck: 258, revenue: 9_262_200, grossMargin: 33, opex: 2_300_000 },
];

export const ebitdaOf = (y: PnlYear) => (y.revenue * y.grossMargin) / 100 - y.opex;
export const ebitdaMarginOf = (y: PnlYear) => (ebitdaOf(y) / y.revenue) * 100;

/** Investment plan — must fit the ₾300,000 ceiling. */
export const INVESTMENT: { label: string; amount: number; phase: 'Months 0–3' | 'Months 4–12'; icon: string }[] = [
  { label: 'Customer app and booking', amount: 80_000, phase: 'Months 0–3', icon: 'cellphone' },
  { label: 'Integrations: CRM, parts, bay planning, payments', amount: 55_000, phase: 'Months 0–3', icon: 'transit-connection-variant' },
  { label: '30 tablets and 25 inspection cameras', amount: 56_000, phase: 'Months 0–3', icon: 'tablet' },
  { label: 'Drop-off and pickup lanes, key lockers, signs', amount: 44_000, phase: 'Months 0–3', icon: 'key-chain' },
  { label: 'Ready-time and demand forecasting (pilot)', amount: 25_000, phase: 'Months 4–12', icon: 'creation' },
  { label: 'Staff training', amount: 20_000, phase: 'Months 0–3', icon: 'school-outline' },
  { label: 'Contingency (about 7%)', amount: 20_000, phase: 'Months 4–12', icon: 'shield-outline' },
];

export const INVESTMENT_TOTAL = INVESTMENT.reduce((a, b) => a + b.amount, 0);

/** Incremental EBITDA vs 2026 is ~₾58k/month once live (months 4–12) → payback in month 9. */
export const PAYBACK_MONTHS = 9;

export const ASSUMPTIONS: string[] = [
  'Visits grow 5% in year 1 and 12% by year 2, using empty afternoon bays and moving online booking from 22% to 60%.',
  'Average bill rises from ₾234 to ₾245, then ₾258. Every car gets a video inspection, and approved extras go from 12% to 16%, then 18%.',
  'Gross margin rises from 28% to 31%, then 33%, with fewer idle hours, fewer repeat repairs and faster parts picking.',
  'Operating costs fall ₾70k in year 1 and ₾250k by year 2: less overtime, no lounge, and 65 staff becoming 60 as people leave. Software adds ₾70k a year.',
  'The 10% afternoon discount covers the booked service only, not extras.',
];
