import type { Service, ServiceId } from '@/types';

/** Transparent, margin-aware price list (parts + labour shown separately). */
export const SERVICES: Service[] = [
  {
    id: 'oil',
    name: 'Oil and filters',
    durationMin: 45,
    price: 180,
    parts: 120,
    labor: 60,
    zone: 'express',
    icon: 'oil',
    blurb: 'Synthetic oil, oil + air filter, 23-point digital check',
  },
  {
    id: 'tires',
    name: 'Tyres and balancing',
    durationMin: 45,
    price: 100,
    parts: 0,
    labor: 100,
    zone: 'express',
    icon: 'tire',
    blurb: 'Seasonal swap, balancing, pressure & tread scan',
  },
  {
    id: 'diagnostics',
    name: 'Full diagnostics',
    durationMin: 90,
    price: 100,
    parts: 0,
    labor: 100,
    zone: 'complex',
    icon: 'stethoscope',
    blurb: 'OBD scan, road test, photo/video report',
  },
  {
    id: 'suspension',
    name: 'Suspension repair',
    durationMin: 240,
    price: 500,
    parts: 320,
    labor: 180,
    zone: 'complex',
    icon: 'car-cog',
    blurb: 'Shocks, bushings, links + alignment check',
  },
];

export const SERVICE_MAP = Object.fromEntries(SERVICES.map((s) => [s.id, s])) as Record<ServiceId, Service>;
