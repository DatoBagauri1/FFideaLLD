import { router } from 'expo-router';
import { View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Section } from '@/components/ui/Group';
import { Plate } from '@/components/ui/Plate';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { EmptyScreen, Screen } from '@/components/ui/Screen';
import { Txt } from '@/components/ui/Txt';
import { RECOMMENDATIONS } from '@/data/findings';
import { VEHICLE_MAP } from '@/data/vehicles';
import { clock, dur } from '@/lib/format';
import { jobTimes } from '@/lib/logic';
import { useApp } from '@/store/useAppStore';
import type { Job, JobStage } from '@/types';
import { LaneMap } from './LaneMap';
import { Timeline } from './Timeline';

const HEADLINE: Record<JobStage, string> = {
  checkin: 'Your car is dropped off',
  diagnostics: 'We are inspecting your car',
  awaiting: 'We need your decision',
  in_progress: 'We are working on your car',
  qc: 'Final check under way',
  ready: 'Your car is ready',
  collected: 'All done, drive safely',
};

export function StatusScreen() {
  const job = useApp((s) => s.job);
  if (!job) {
    return (
      <EmptyScreen
        title="No car with us right now"
        body="After you book, each step from drop-off to pickup shows here."
        action="Book a service"
        onAction={() => router.navigate('/booking')}
      />
    );
  }

  const car = VEHICLE_MAP[job.vehicleId];
  return (
    <Screen title={HEADLINE[job.stage]}>
      <View className="mt-4 flex-row items-center" style={{ gap: 12 }}>
        <Plate value={car.plate} size="lg" />
        <Txt tone="muted" className="flex-1">
          {car.make} {car.model}
        </Txt>
      </View>
      <ReadyTime job={job} />
      <NextAction job={job} />
      <Section title="Progress">
        <Timeline job={job} />
      </Section>
      {job.stage === 'collected' ? null : (
        <Section title="Where your car is">
          <LaneMap job={job} />
        </Section>
      )}
    </Screen>
  );
}

function ReadyTime({ job }: { job: Job }) {
  const t = jobTimes(job);
  const late = t.readyMin - job.promisedReadyMin;
  const done = job.stage === 'ready' || job.stage === 'collected';
  return (
    <View className="mt-6">
      <Txt tone="muted">{done ? 'Ready since' : 'Ready by'}</Txt>
      <Txt v="hero" tabular>
        {clock(t.readyMin)}
      </Txt>
      <View className="mt-2">
        <ProgressBar value={t.progress} color="accent" height={8} label="Visit progress" />
      </View>
      <Txt v="small" tone="muted" tabular className="mt-2">
        {done ? '' : `${dur(t.remaining)} left. `}
        {late > 0 ? `${late} min later than booked, for the extra work you approved.` : 'On time.'}
      </Txt>
    </View>
  );
}

/** At most one thing for the customer to do, and only when there is one. */
function NextAction({ job }: { job: Job }) {
  if (job.stage === 'awaiting') {
    return (
      <View className="mt-5" style={{ gap: 8 }}>
        <Button title={`Review ${RECOMMENDATIONS.length} repairs`} size="lg" onPress={() => router.navigate('/approve')} />
        <Button title="See the inspection first" variant="quiet" onPress={() => router.navigate('/report')} />
      </View>
    );
  }
  if (job.stage === 'ready') {
    return (
      <Button title={job.paid ? 'Show pickup code' : 'Pay and collect'} size="lg" style={{ marginTop: 20 }} onPress={() => router.navigate('/payment')} />
    );
  }
  return null;
}
