import { RECOMMENDATIONS } from '@/data/findings';
import { gel } from '@/lib/format';
import { isTimed, priceSummary } from '@/lib/logic';
import type { StoreContext } from '../context';
import { vehicleOf, type JobEngine } from '../engine/job';
import type { AppActions } from '../types';

type JobActions = Pick<
  AppActions,
  'markFindingsSeen' | 'setDecision' | 'signApproval' | 'pay' | 'collectCar' | 'rateNps' | 'captureFinding' | 'advanceStage'
>;

export function createJobActions({ set, get, notify, log }: StoreContext, { applyStage, captureInternal, completeStage }: JobEngine): JobActions {
  return {
    markFindingsSeen: () => {
      const j = get().job;
      if (j && get().seenFindings !== j.deliveredIds.length) set({ seenFindings: j.deliveredIds.length });
    },

    setDecision: (recId, d) => {
      const j = get().job;
      if (!j || j.stage !== 'awaiting' || j.signedAt) return;
      set({ job: { ...j, decisions: { ...j.decisions, [recId]: d } } });
    },

    signApproval: () => {
      const s = get();
      const j = s.job;
      if (!j || j.stage !== 'awaiting' || j.signedAt) return;
      const decisions = { ...j.decisions };
      for (const r of RECOMMENDATIONS) if (decisions[r.id] === 'pending') decisions[r.id] = 'deferred';
      const price = priceSummary(j.serviceIds, j.offPeak, decisions);
      const approved = RECOMMENDATIONS.filter((r) => decisions[r.id] === 'approved');
      set({
        job: { ...j, decisions, signedAt: Date.now(), plan: { ...j.plan, in_progress: j.baseInProgress + price.addMin } },
        upsellStats: {
          offered: s.upsellStats.offered + RECOMMENDATIONS.length,
          approved: s.upsellStats.approved + approved.length,
        },
        pulse: { ...s.pulse, revenue: s.pulse.revenue + price.additions },
      });
      applyStage('in_progress');
      log(
        `${vehicleOf(j).plate} signed the quote: ${approved.length} of ${RECOMMENDATIONS.length} extras approved, ${gel(price.additions)}`,
        'customer',
        approved.length ? 'success' : 'info',
      );
      notify({
        audience: 'manager',
        tone: 'success',
        title: approved.length ? `Customer approved ${gel(price.additions)} of extra work` : 'Quote signed, booked service only',
        body: `${approved.length} of ${RECOMMENDATIONS.length} recommendations approved for bay ${j.bayId}.`,
        route: '/dashboard',
      });
      notify({
        audience: 'mechanic',
        tone: 'success',
        title: `Customer approved ${approved.length} of ${RECOMMENDATIONS.length}`,
        body: approved.length ? approved.map((r) => r.title).join(', ') : 'Carry on with the booked service only.',
        route: '/tablet',
      });
    },

    pay: (method) => {
      const j = get().job;
      if (!j || j.paid) return;
      const price = priceSummary(j.serviceIds, j.offPeak, j.decisions);
      set({ job: { ...j, paid: true, paymentMethod: method } });
      log(`${j.id} paid ${gel(price.total)} by ${method}`, 'customer', 'success');
      notify({
        audience: 'manager',
        tone: 'success',
        title: 'Payment received',
        body: `${gel(price.total)} by ${method}.`,
        route: '/dashboard',
      });
    },

    collectCar: () => {
      const j = get().job;
      if (!j || j.stage !== 'ready' || !j.paid) return;
      applyStage('collected');
    },

    rateNps: (score) => {
      const s = get();
      const j = s.job;
      if (!j || j.nps !== null) return;
      const p = { ...s.pulse };
      if (score >= 9) p.promoters += 1;
      else if (score >= 7) p.passives += 1;
      else p.detractors += 1;
      set({ job: { ...j, nps: score }, pulse: p });
      log(`${vehicleOf(j).plate} rated the visit ${score} out of 10`, 'customer', score >= 9 ? 'success' : score >= 7 ? 'info' : 'warning');
    },

    captureFinding: (fid) => {
      const j = get().job;
      if (!j || j.stage !== 'diagnostics') return;
      captureInternal(fid);
    },

    advanceStage: () => {
      const j = get().job;
      if (!j || !isTimed(j.stage) || j.queuedStage) return;
      completeStage();
    },
  };
}
