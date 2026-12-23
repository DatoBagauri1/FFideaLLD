// ─── Roles & routing ──────────────────────────────────────────────
export type Role = 'customer' | 'manager' | 'mechanic';

// ─── Catalogue ────────────────────────────────────────────────────
export type ServiceId = 'oil' | 'tires' | 'diagnostics' | 'suspension';
export type Zone = 'express' | 'complex';

export interface Service {
  id: ServiceId;
  name: string;
  durationMin: number;
  price: number;
  parts: number;
  labor: number;
  zone: Zone;
  icon: string;
  blurb: string;
}

export type Demand = 'peak' | 'busy' | 'offpeak';

export interface TimeSlot {
  id: string; // "14:00"
  hour: number;
  window: number; // index into the 5 two-hour windows of the case (09–11 … 17–19)
  demand: Demand;
  loadFactor: number; // bay-load multiplier used by the ETA model
  capacityLeft: number;
}

export interface Vehicle {
  id: string;
  make: string;
  model: string;
  year: number;
  plate: string;
  powertrain: 'Petrol' | 'Hybrid' | 'Diesel';
  complexity: number; // labour multiplier (1.0 = reference)
  mileageKm: number;
}

// ─── Inspection & quote ───────────────────────────────────────────
export type Severity = 'critical' | 'recommended' | 'healthy';
export type InspectionArt = 'brake' | 'leak' | 'tire' | 'battery' | 'shock';

export interface Finding {
  id: string;
  title: string;
  location: string;
  severity: Severity;
  measurement: string;
  reference: string;
  explanation: string;
  ifWait?: string;
  media: 'photo' | 'video';
  durationSec?: number;
  art: InspectionArt;
  recId?: string;
}

export interface QuoteItem {
  id: string;
  title: string;
  findingId: string;
  severity: Severity;
  parts: number;
  labor: number;
  addMin: number;
  stock: string;
}

export type Decision = 'pending' | 'approved' | 'deferred';

// ─── Job lifecycle ────────────────────────────────────────────────
export type JobStage =
  | 'checkin'
  | 'diagnostics'
  | 'awaiting'
  | 'in_progress'
  | 'qc'
  | 'ready'
  | 'collected';

export type TimedStage = 'checkin' | 'diagnostics' | 'in_progress' | 'qc';

export interface StagePlan {
  checkin: number; // drop-off intake + bay queue
  diagnostics: number; // digital inspection
  in_progress: number; // labour (+ approved additions)
  qc: number;
}

export interface Job {
  id: string;
  vehicleId: string;
  serviceIds: ServiceId[];
  slotId: string;
  startMin: number; // minutes from midnight
  offPeak: boolean;
  zone: Zone;
  bayId: number;
  mechanic: string;
  stage: JobStage;
  stageElapsed: number; // demo minutes in current timed stage
  plan: StagePlan;
  baseInProgress: number;
  promisedReadyMin: number;
  capturedIds: string[]; // captured on the mechanic tablet
  deliveredIds: string[]; // visible to the customer
  decisions: Record<string, Decision>;
  signedAt: number | null;
  queuedStage: JobStage | null; // stage change cached on an offline tablet
  history: Partial<Record<JobStage, number>>; // stage → clock minute
  paid: boolean;
  paymentMethod: string | null;
  nps: number | null;
}

// ─── Repair history ───────────────────────────────────────────────
/** One piece of work done on a visit, parts and labour itemised. */
export interface VisitLine {
  title: string;
  parts: number;
  labor: number;
}

/** Something the mechanic advised that the customer chose not to have done then. */
export interface AdvisedItem {
  title: string;
  severity: Severity;
}

/** A finished visit in a car's repair history. */
export interface PastVisit {
  id: string;
  vehicleId: string;
  date: string; // calendar day, "2026-06-14"
  mileageKm: number;
  mechanic: string;
  lines: VisitLine[];
  discount: number;
  advised: AdvisedItem[];
}

// ─── Workshop ─────────────────────────────────────────────────────
export type BayStatus = 'occupied' | 'awaiting' | 'qc' | 'idle';

export interface Bay {
  id: number;
  zone: Zone;
  status: BayStatus;
  car?: string;
  plate?: string;
  service?: string;
  mechanic?: string;
  progress: number; // 0..1
  isCustomer?: boolean;
}

// ─── Manager KPIs ─────────────────────────────────────────────────
export type KpiId = 'utilization' | 'wait' | 'onTime' | 'upsell' | 'parts';

export interface KpiDef {
  id: KpiId;
  label: string;
  unit: '%' | 'min';
  baseline2026: number;
  target: number;
  threshold: number;
  direction: 'higher' | 'lower';
  action: string;
  actionDone: string;
  note?: string;
}

export interface KpiState {
  value: number;
  actionDone: boolean;
}

// ─── Messaging ────────────────────────────────────────────────────
export type Tone = 'info' | 'success' | 'warning' | 'critical';

export interface AppNotification {
  id: string;
  audience: Role;
  title: string;
  body: string;
  tone: Tone;
  route?: string;
  ts: number;
  dismissed: boolean;
}

export interface ActivityEvent {
  id: string;
  ts: number;
  text: string;
  source: 'customer' | 'mechanic' | 'manager' | 'system';
  tone: Tone;
}

export interface SyncItem {
  id: string;
  kind: 'finding' | 'stage';
  refId: string;
  label: string;
  at: number;
}
