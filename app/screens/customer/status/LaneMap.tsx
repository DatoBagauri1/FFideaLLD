import { View } from 'react-native';
import { Icon } from '@/components/ui/Icon';
import { Txt } from '@/components/ui/Txt';
import type { Job, JobStage } from '@/types';

const AREA: Record<JobStage, number> = { checkin: 0, diagnostics: 1, awaiting: 1, in_progress: 1, qc: 2, ready: 3, collected: 3 };

/** The building as four areas in driving order. The customer only ever stands in the first and last. */
export function LaneMap({ job }: { job: Job }) {
  const areas = [
    { name: 'Lane A', use: 'Drop-off' },
    { name: `Bay ${job.bayId}`, use: 'Workshop' },
    { name: 'Check', use: 'Workshop' },
    { name: 'Lane B', use: 'Pickup' },
  ];
  const here = job.stage === 'collected' ? -1 : AREA[job.stage];
  return (
    <View>
      <View
        accessible
        accessibilityLabel={here < 0 ? 'Your car has been collected' : `Your car is in ${areas[here].name}, ${areas[here].use}`}
        className="flex-row overflow-hidden rounded-lg bg-ink px-1 py-1"
      >
        {areas.map((a, i) => (
          <View key={a.name} className={`flex-1 items-center rounded-md py-3 ${i === here ? 'bg-accent' : ''}`}>
            <View className="h-6">{i === here ? <Icon name="car-side" size={24} /> : null}</View>
            <Txt v="smallStrong" tone={i === here ? 'ink' : 'inverse'}>
              {a.name}
            </Txt>
            <Txt v="small" tone={i === here ? 'ink' : 'inverse'} style={{ fontSize: 13, opacity: i === here ? 1 : 0.75 }}>
              {a.use}
            </Txt>
          </View>
        ))}
      </View>
      <Txt v="small" tone="muted" className="mt-2">
        You only need to visit Lane A and Lane B. The workshop is for staff.
      </Txt>
    </View>
  );
}
