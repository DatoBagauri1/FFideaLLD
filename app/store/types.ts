import type { ActivityEvent, AppNotification, Bay, Decision, Job, KpiId, KpiState, Role, ServiceId, SyncItem } from '@/types';

export interface Draft {
  vehicleId: string;
  serviceIds: ServiceId[];
  slotId: string | null;
}

export interface Pulse {
  revenue: number;
  cars: number;
  onlineBooked: number;
  totalBooked: number;
  promoters: number;
  passives: number;
  detractors: number;
}

export interface AppData {
  role: Role;
  draft: Draft;
  job: Job | null;
  seenFindings: number;
  bays: Bay[];
  occTarget: number;
  kpis: Record<KpiId, KpiState>;
  goals: { wait: number; onTime: number; parts: number };
  upsellBoost: number;
  upsellStats: { offered: number; approved: number };
  pulse: Pulse;
  flowLive: number[];
  notifications: AppNotification[];
  activity: ActivityEvent[];
  online: boolean;
  syncing: boolean;
  queue: SyncItem[];
  lastSyncAt: number | null;
  autopilot: boolean;
  tickCount: number;
}

export interface AppActions {
  setRole: (role: Role) => void;
  setVehicle: (id: string) => void;
  toggleService: (id: ServiceId) => void;
  selectSlot: (id: string) => void;
  confirmBooking: () => void;
  clearJob: () => void;
  markFindingsSeen: () => void;
  setDecision: (recId: string, d: Decision) => void;
  signApproval: () => void;
  pay: (method: string) => void;
  collectCar: () => void;
  rateNps: (score: number) => void;
  captureFinding: (fid: string) => void;
  advanceStage: () => void;
  setAutopilot: (v: boolean) => void;
  setOnline: (v: boolean) => void;
  triggerAction: (id: KpiId) => void;
  dismissNotification: (id: string) => void;
  resetDemo: () => void;
  tick: () => void;
}

export type AppState = AppData & AppActions;
