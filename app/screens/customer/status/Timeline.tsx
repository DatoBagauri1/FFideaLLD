import { View } from 'react-native';
import { Icon } from '@/components/ui/Icon';
import { Txt } from '@/components/ui/Txt';
import { FINDINGS, RECOMMENDATIONS } from '@/data/findings';
import { clock } from '@/lib/format';
import { stageStartMin } from '@/lib/logic';
import { STAGE_LABEL } from '@/lib/status';
import type { Job, JobStage } from '@/types';

const STEPS: JobStage[] = ['checkin', 'diagnostics', 'in_progress', 'qc', 'ready'];

/** Waiting for approval happens inside the inspection step; after pickup every step is done. */
const currentStep = (s: JobStage) => (s === 'awaiting' ? 1 : s === 'collected' ? STEPS.length : STEPS.indexOf(s));

function detail(job: Job): string {
  switch (job.stage) {
    case 'checkin':
      return job.plan.checkin > 10 ? `Waiting for bay ${job.bayId}` : `On its way to bay ${job.bayId}`;
    case 'diagnostics':
      return `${job.mechanic} has checked ${job.deliveredIds.length} of ${FINDINGS.length} areas`;
    case 'awaiting':
      return 'Finished. Nothing extra is done until you decide.';
    case 'in_progress': {
      const extras = RECOMMENDATIONS.filter((r) => job.decisions[r.id] === 'approved');
      return extras.length ? `Includes ${extras.map((r) => r.title.toLowerCase()).join(', ')}` : 'The service you booked';
    }
    case 'qc':
      return 'A second technician checks the work';
    default:
      return 'Lane B, keys in locker B-07';
  }
}

export function Timeline({ job }: { job: Job }) {
  const now = currentStep(job.stage);
  return (
    <View>
      {STEPS.map((stage, i) => {
        const current = i === now;
        const done = i < now || job.stage === 'ready';
        const at = job.history[stage];
        const last = i === STEPS.length - 1;
        return (
          <View key={stage} className="flex-row" style={{ gap: 14 }}>
            <View className="items-center">
              <View className={`h-6 w-6 items-center justify-center rounded-full ${done ? 'bg-ink' : current ? 'bg-accent' : 'border-2 border-line'}`}>
                {done ? <Icon name="check" size={16} color="inverse" /> : null}
              </View>
              {last ? null : <View className={`w-0.5 flex-1 ${i < now ? 'bg-ink' : 'bg-line'}`} />}
            </View>
            <View className={`flex-1 ${last ? '' : 'pb-5'}`}>
              <View className="flex-row justify-between" style={{ gap: 12 }}>
                <Txt v={current || done ? 'label' : 'body'} tone={current || done ? 'ink' : 'faint'}>
                  {STAGE_LABEL[stage]}
                </Txt>
                <Txt v="small" tone={at === undefined ? 'faint' : 'muted'} tabular>
                  {at === undefined ? `about ${clock(stageStartMin(job, stage))}` : clock(at)}
                </Txt>
              </View>
              {current ? (
                <Txt v="small" tone="muted">
                  {detail(job)}
                </Txt>
              ) : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}
