import type { Bay, Zone } from '@/types';

/**
 * 25 bays split into an Express Zone (8) for short, predictable jobs and a Complex Zone (17).
 * Initial state: 15 of 25 bays active ≈ 60% — matching the case's 61% utilization.
 * Bays #4 (express) and #12 (complex) are reserved for the live demo customer.
 */
export const EXPRESS_BAY_FOR_CUSTOMER = 4;
export const COMPLEX_BAY_FOR_CUSTOMER = 12;

export const MECHANIC_FOR_ZONE: Record<Zone, string> = {
  express: 'Giorgi B.',
  complex: 'Levan K.',
};

type Seed = [status: Bay['status'], car?: string, plate?: string, service?: string, mechanic?: string, progress?: number];

const SEED: Seed[] = [
  ['occupied', 'Toyota Camry', 'TB-118-QA', 'Oil and filters', 'Nika T.', 0.55],
  ['qc', 'Honda Fit', 'RK-406-PL', 'Tyres and balancing', 'Sandro P.', 1],
  ['occupied', 'Kia Sportage', 'GG-730-SM', 'Brake pads', 'Beka S.', 0.3],
  ['idle'],
  ['awaiting', 'Subaru Forester', 'AA-552-ZZ', 'Oil and filters', 'Irakli G.', 0.4],
  ['idle'],
  ['occupied', 'VW Jetta', 'LO-219-KT', 'Tyres and balancing', 'Zura N.', 0.8],
  ['idle'],
  ['occupied', 'Lexus RX 350', 'BM-640-XX', 'Full diagnostics', 'Dato M.', 0.4],
  ['occupied', 'BMW 530i', 'VA-903-NN', 'Suspension repair', 'Lasha D.', 0.65],
  ['awaiting', 'Nissan X-Trail', 'KO-311-RE', 'Full diagnostics', 'Gela Ch.', 0.5],
  ['idle'],
  ['occupied', 'Ford Fusion Hybrid', 'ER-874-TT', 'Timing belt', 'Vakho R.', 0.2],
  ['qc', 'Toyota Land Cruiser', 'LC-200-GE', 'Suspension repair', 'Tornike A.', 1],
  ['idle'],
  ['occupied', 'Mercedes C 200', 'MS-505-QQ', 'A/C service', 'Temo Kh.', 0.5],
  ['idle'],
  ['occupied', 'Hyundai Elantra', 'HE-128-DA', 'Clutch replacement', 'Misha O.', 0.7],
  ['idle'],
  ['awaiting', 'Mazda CX-5', 'MZ-455-CX', 'Full diagnostics', 'Ana L.', 0.45],
  ['idle'],
  ['occupied', 'Chevrolet Malibu', 'CH-707-ML', 'Suspension repair', 'Saba G.', 0.35],
  ['idle'],
  ['idle'],
  ['occupied', 'Mitsubishi Outlander PHEV', 'PH-990-EV', 'Hybrid system check', 'Nodar B.', 0.15],
];

export const INITIAL_BAYS: Bay[] = SEED.map(([status, car, plate, service, mechanic, progress], i) => ({
  id: i + 1,
  zone: i < 8 ? 'express' : 'complex',
  status,
  car,
  plate,
  service,
  mechanic,
  progress: progress ?? 0,
}));

export const CAR_POOL = [
  'Toyota Corolla',
  'Toyota RAV4',
  'Honda CR-V',
  'Hyundai Sonata',
  'Kia Optima',
  'Subaru Outback',
  'Lexus ES 300h',
  'VW Passat',
  'Ford Escape',
  'Mercedes E 220d',
  'BMW X3',
  'Nissan Qashqai',
  'Toyota Prius',
  'Mazda 6',
];

export const SERVICE_POOL: Record<Zone, string[]> = {
  express: ['Oil and filters', 'Tyres and balancing', 'Brake pads', 'Battery swap', 'Wipers and fluids'],
  complex: ['Full diagnostics', 'Suspension repair', 'Timing belt', 'A/C service', 'Clutch replacement', 'Hybrid system check'],
};

export const MECHANIC_POOL = [
  'Nika T.',
  'Sandro P.',
  'Beka S.',
  'Irakli G.',
  'Zura N.',
  'Dato M.',
  'Lasha D.',
  'Gela Ch.',
  'Vakho R.',
  'Tornike A.',
  'Temo Kh.',
  'Misha O.',
  'Ana L.',
  'Saba G.',
  'Nodar B.',
  'Revaz J.',
  'Shota K.',
  'Mari D.',
];

const L = 'ABEGIKLMNORSTVZ';
export function randomPlate() {
  const pick = () => L[Math.floor(Math.random() * L.length)];
  const n = String(100 + Math.floor(Math.random() * 900));
  return `${pick()}${pick()}-${n}-${pick()}${pick()}`;
}

/** The rest of the demo mechanic's afternoon. */
export const UP_NEXT = [
  { time: '15:00', car: 'Kia Sportage', plate: 'GG-118-LT', job: 'Tyres and balancing' },
  { time: '16:00', car: 'Honda CR-V', plate: 'RS-562-OA', job: 'Oil and filters' },
  { time: '17:00', car: 'Lexus ES 300h', plate: 'ZT-903-KM', job: 'Brake pads' },
];
