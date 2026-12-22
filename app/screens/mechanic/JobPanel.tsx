import { View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Plate } from '@/components/ui/Plate';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Notice } from '@/components/ui/Status';
import { Txt } from '@/components/ui/Txt';
import { RECOMMENDATIONS } from '@/data/findings';
import { SERVICE_MAP } from '@/data/services';
import { VEHICLE_MAP } from '@/data/vehicles';
import { clock } from '@/lib/format';
import { isTimed, jobTimes, stageProgress } from '@/lib/logic';
import { STAGE_LABEL } from '@/lib/status';
import { useApp } from '@/store/useAppStore';
import type { Job, JobStage, TimedStage } from '@/types';

/** The mechanic's one button. Stages without an entry are waiting on somebody else. */
const FINISH: Record<TimedStage, string> = {
  checkin: 'Start inspection',
  diagnostics: 'Send report to customer',
  in_progress: 'Send to final check',
  qc: 'Pass and send to pickup',
};
const WAITING: Record<Exclude<JobStage, TimedStage>, string> = {
  awaiting: 'Waiting for the customer to approve extra work.',
  ready: 'The car is in Lane B, ready for pickup.',
  collected: 'The customer has collected the car.',
};

export function JobPanel({ job }: { job: Job }) {
  const advance = useApp((s) => s.advanceStage);
  const car = VEHICLE_MAP[job.vehicleId];
  const work = [
    ...job.serviceIds.map((id) => SERVICE_MAP[id].name),
    ...RECOMMENDATIONS.filter((r) => job.decisions[r.id] === 'approved').map((r) => r.title),
  ];
  const stage = job.stage;
  return (
    <View className="mt-5" style={{ gap: 16 }}>
      <View className="flex-row flex-wrap items-center" style={{ gap: 12 }}>
        <Plate value={car.plate} size="lg" />
        <Txt tone="muted">
          {car.make} {car.model}, {car.year} {car.powertrain.toLowerCase()}
        </Txt>
      </View>
      <View>
        {work.map((w) => (
          <Txt key={w} v="heading">
            {w}
          </Txt>
        ))}
      </View>
      <View>
        <View className="mb-2 flex-row justify-between">
          <Txt v="smallStrong">{STAGE_LABEL[stage]}</Txt>
          <Txt v="small" tone="muted" tabular>
            Promised for {clock(jobTimes(job).readyMin)}
          </Txt>
        </View>
        {isTimed(stage) ? <ProgressBar value={stageProgress(job)} color="accent" height={8} label={STAGE_LABEL[stage]} /> : null}
      </View>
      {job.queuedStage ? (
        <Notice icon="content-save" color="wait">
          Saved on this tablet. It sends as soon as you are back online.
        </Notice>
      ) : isTimed(stage) ? (
        <Button title={FINISH[stage]} size="lg" haptic="tap" onPress={advance} />
      ) : (
        <Notice icon="clock-outline">{WAITING[stage]}</Notice>
      )}
    </View>
  );
}
