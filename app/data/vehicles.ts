import type { Vehicle } from '@/types';

/** The demo customer's garage. */
export const VEHICLES: Vehicle[] = [
  {
    id: 'v1',
    make: 'Toyota',
    model: 'Prius',
    year: 2017,
    plate: 'MC-482-KA',
    powertrain: 'Hybrid',
    complexity: 1.1,
    mileageKm: 148_200,
  },
  {
    id: 'v2',
    make: 'Mercedes-Benz',
    model: 'E 300',
    year: 2018,
    plate: 'NB-271-TT',
    powertrain: 'Petrol',
    complexity: 1.2,
    mileageKm: 96_400,
  },
  {
    id: 'v3',
    make: 'Hyundai',
    model: 'Tucson',
    year: 2021,
    plate: 'GE-905-RS',
    powertrain: 'Diesel',
    complexity: 1.0,
    mileageKm: 61_200,
  },
];

export const VEHICLE_MAP = Object.fromEntries(VEHICLES.map((v) => [v.id, v])) as Record<string, Vehicle>;
