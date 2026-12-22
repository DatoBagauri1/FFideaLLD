import { COMPLEX_BAY_FOR_CUSTOMER, EXPRESS_BAY_FOR_CUSTOMER, MECHANIC_FOR_ZONE } from '@/data/bays';
import { RECOMMENDATIONS } from '@/data/findings';
import { SERVICE_MAP } from '@/data/services';
import { SLOT_MAP } from '@/data/slots';
import { VEHICLE_MAP } from '@/data/vehicles';
import { planFromEta, predictEta, priceSummary, slotFits } from '@/lib/logic';
import type { Decision, Job, Zone } from '@/types';
import type { StoreContext } from '../context';
import { IDLE_PATCH } from '../engine/bays';
import type { AppActions } from '../types';

type BookingActions = Pick<AppActions, 'setVehicle' | 'toggleService' | 'selectSlot' | 'confirmBooking' | 'clearJob'>;

export function createBookingActions({ set, get, notify, log }: StoreContext): BookingActions {
  return {
    setVehicle: (id) => {
      const s = get();
      const v = VEHICLE_MAP[id];
      const slot = s.draft.slotId ? SLOT_MAP[s.draft.slotId] : null;
      const slotId = slot && slotFits(v, s.draft.serviceIds, slot) ? slot.id : null;
      set({ draft: { ...s.draft, vehicleId: id, slotId } });
    },

    toggleService: (id) => {
      const s = get();
      const has = s.draft.serviceIds.includes(id);
      const serviceIds = has ? s.draft.serviceIds.filter((x) => x !== id) : [...s.draft.serviceIds, id];
      const v = VEHICLE_MAP[s.draft.vehicleId];
      const slot = s.draft.slotId ? SLOT_MAP[s.draft.slotId] : null;
      const slotId = slot && slotFits(v, serviceIds, slot) ? slot.id : null;
      set({ draft: { ...s.draft, serviceIds, slotId } });
    },

    selectSlot: (id) => set((s) => ({ draft: { ...s.draft, slotId: id } })),

    confirmBooking: () => {
      const s = get();
      const { draft } = s;
      if (!draft.slotId || draft.serviceIds.length === 0) return;
      const slot = SLOT_MAP[draft.slotId];
      const vehicle = VEHICLE_MAP[draft.vehicleId];
      if (!slotFits(vehicle, draft.serviceIds, slot)) return;

      const eta = predictEta(vehicle, draft.serviceIds, slot);
      const zone: Zone = draft.serviceIds.some((id) => SERVICE_MAP[id].zone === 'complex') ? 'complex' : 'express';
      const bayId = zone === 'express' ? EXPRESS_BAY_FOR_CUSTOMER : COMPLEX_BAY_FOR_CUSTOMER;
      const mechanic = MECHANIC_FOR_ZONE[zone];
      const offPeak = slot.demand === 'offpeak';
      const plan = planFromEta(eta);
      const job: Job = {
        id: `MC-${slot.id.replace(':', '')}-${Math.floor(1000 + Math.random() * 9000)}`,
        vehicleId: vehicle.id,
        serviceIds: [...draft.serviceIds],
        slotId: slot.id,
        startMin: eta.startMin,
        offPeak,
        zone,
        bayId,
        mechanic,
        stage: 'checkin',
        stageElapsed: 0,
        plan,
        baseInProgress: plan.in_progress,
        promisedReadyMin: eta.readyMin,
        capturedIds: [],
        deliveredIds: [],
        decisions: Object.fromEntries(RECOMMENDATIONS.map((r) => [r.id, 'pending' as Decision])),
        signedAt: null,
        queuedStage: null,
        history: { checkin: eta.startMin },
        paid: false,
        paymentMethod: null,
        nps: null,
      };
      const price = priceSummary(job.serviceIds, offPeak);
      const serviceNames = job.serviceIds.map((id) => SERVICE_MAP[id].name).join(' + ');
      const flowLive = [...s.flowLive];
      flowLive[slot.window] += 1;
      set({
        job,
        seenFindings: 0,
        flowLive,
        bays: s.bays.map((b) =>
          b.id === bayId
            ? {
                ...b,
                status: 'occupied',
                car: `${vehicle.make} ${vehicle.model}`,
                plate: vehicle.plate,
                service: serviceNames,
                mechanic,
                progress: 0,
                isCustomer: true,
              }
            : b,
        ),
        goals: { ...s.goals, wait: offPeak ? Math.max(12, s.goals.wait - 1.5) : s.goals.wait + 0.8 },
        pulse: {
          ...s.pulse,
          revenue: s.pulse.revenue + price.total,
          onlineBooked: s.pulse.onlineBooked + 1,
          totalBooked: s.pulse.totalBooked + 1,
        },
      });
      log(
        `${vehicle.plate} booked online for ${slot.id}${offPeak ? ', off-peak' : ', peak hour'}: ${serviceNames}`,
        'customer',
        offPeak ? 'success' : 'warning',
      );
      notify({
        audience: 'manager',
        tone: offPeak ? 'success' : 'warning',
        title: offPeak ? 'New off-peak booking' : 'New peak-hour booking',
        body: `${vehicle.make} ${vehicle.model} at ${slot.id}, going to bay ${bayId}.`,
        route: '/dashboard',
      });
      notify({
        audience: 'mechanic',
        tone: 'info',
        title: `New job for bay ${bayId}`,
        body: `${vehicle.make} ${vehicle.model}: ${serviceNames}`,
        route: '/tablet',
      });
      notify({
        audience: 'customer',
        tone: 'success',
        title: 'Booking confirmed',
        body: `Drop off at Lane A at ${slot.id}. The demo starts the visit now.`,
        route: '/status',
      });
    },

    clearJob: () => {
      const s = get();
      set({
        job: null,
        seenFindings: 0,
        queue: s.queue.filter((q) => q.kind !== 'finding' && q.kind !== 'stage'),
        bays: s.bays.map((b) => (b.isCustomer ? { ...b, ...IDLE_PATCH } : b)),
      });
    },
  };
}
