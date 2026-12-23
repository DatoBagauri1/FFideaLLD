import type { PastVisit } from '@/types';

/**
 * The demo customer's visits before today, as the workshop's records would have them. Off-peak
 * pricing is new with the app, so none of them has a discount. The Hyundai has never been in, which
 * is how the app shows a car with no repairs yet.
 */
export const PAST_VISITS: PastVisit[] = [
  {
    id: 'MC-0930-2207',
    vehicleId: 'v1',
    date: '2026-06-14',
    mileageKm: 139_800,
    mechanic: 'Giorgi B.',
    lines: [{ title: 'Oil and filters', parts: 120, labor: 60 }],
    discount: 0,
    // Today's inspection finds the same pads at 2 mm.
    advised: [{ title: 'Front brake pads at 4 mm', severity: 'recommended' }],
  },
  {
    id: 'MC-1100-6418',
    vehicleId: 'v1',
    date: '2025-11-08',
    mileageKm: 131_400,
    mechanic: 'Giorgi B.',
    lines: [{ title: 'Tyres and balancing', parts: 0, labor: 100 }],
    discount: 0,
    advised: [],
  },
  {
    id: 'MC-1000-3591',
    vehicleId: 'v1',
    date: '2025-05-17',
    mileageKm: 122_900,
    mechanic: 'Levan K.',
    lines: [
      { title: 'Oil and filters', parts: 120, labor: 60 },
      { title: 'Cabin air filter', parts: 35, labor: 15 },
    ],
    discount: 0,
    advised: [],
  },
  {
    id: 'MC-0900-8836',
    vehicleId: 'v2',
    date: '2026-03-08',
    mileageKm: 91_200,
    mechanic: 'Levan K.',
    lines: [
      { title: 'Full diagnostics', parts: 0, labor: 100 },
      { title: 'Front control arm bushings', parts: 240, labor: 160 },
    ],
    discount: 0,
    advised: [{ title: 'Rear brake discs', severity: 'recommended' }],
  },
  {
    id: 'MC-1200-1754',
    vehicleId: 'v2',
    date: '2025-09-20',
    mileageKm: 84_000,
    mechanic: 'Giorgi B.',
    lines: [{ title: 'Oil and filters', parts: 120, labor: 60 }],
    discount: 0,
    advised: [],
  },
];
