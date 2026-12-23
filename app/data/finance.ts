/**
 * Two-year base case for the new operating model (section V of the case).
 * 2026 column is the case baseline; Year 1 / Year 2 are our projections,
 * matching slide 10 of the pitch deck (assets/presentation).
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
  { label: 'Year 1', visits: 34_000, avgCheck: 248, revenue: 8_432_000, grossMargin: 31.5, opex: 2_590_000 },
  { label: 'Year 2', visits: 36_000, avgCheck: 258, revenue: 9_288_000, grossMargin: 34, opex: 2_400_000 },
];

export const ebitdaOf = (y: PnlYear) => (y.revenue * y.grossMargin) / 100 - y.opex;
export const ebitdaMarginOf = (y: PnlYear) => (ebitdaOf(y) / y.revenue) * 100;

/** Investment plan (₾285,000) — must fit the ₾300,000 ceiling. Months 1–3 spend ₾240,000 before go-live. */
export const INVESTMENT: { label: string; amount: number; phase: 'Months 1–3' | 'Months 4–6'; icon: string }[] = [
  { label: 'Customer app and web booking', amount: 65_000, phase: 'Months 1–3', icon: 'cellphone' },
  { label: 'Space: lanes, signs, key lockers', amount: 55_000, phase: 'Months 1–3', icon: 'key-chain' },
  { label: 'Integrations: CRM, parts, payments', amount: 50_000, phase: 'Months 1–3', icon: 'transit-connection-variant' },
  { label: 'Tablets and inspection cameras', amount: 35_000, phase: 'Months 1–3', icon: 'tablet' },
  { label: 'Ready-time and demand forecasting', amount: 30_000, phase: 'Months 4–6', icon: 'creation' },
  { label: 'Training and change management', amount: 20_000, phase: 'Months 1–3', icon: 'school-outline' },
  { label: 'Launch marketing', amount: 15_000, phase: 'Months 1–3', icon: 'bullhorn-outline' },
  { label: 'Reserve', amount: 15_000, phase: 'Months 4–6', icon: 'shield-outline' },
];

export const INVESTMENT_TOTAL = INVESTMENT.reduce((a, b) => a + b.amount, 0);

/** The deck puts payback at about 8 months, with the new model live on all 25 bays from month 3. */
export const PAYBACK_MONTHS = 8;

export const ASSUMPTIONS: string[] = [
  'Visits rise from 32,000 to 34,000 in year 1 and 36,000 in year 2 as waits fall and empty afternoon bays fill. Online booking grows from 22% to 60%.',
  'Average bill rises from ₾234 to ₾248, then ₾258. Every car gets a video inspection, and approved extras go from 12% to 16%, then 18%.',
  'Gross margin rises from 28% to 31.5%, then 34%, as bays are used more evenly through the day.',
  'Operating costs are ₾2.59M in year 1, then fall to ₾2.40M in year 2 with less overtime, paper and phone calls. No staff or space is added.',
  'The 10% afternoon discount covers the booked service only, not extras, and is already in the revenue figures.',
];
