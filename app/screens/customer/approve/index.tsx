import { router } from 'expo-router';
import { View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Fact, Group, Section } from '@/components/ui/Group';
import { EmptyScreen, Screen } from '@/components/ui/Screen';
import { Notice } from '@/components/ui/Status';
import { Txt } from '@/components/ui/Txt';
import { RECOMMENDATIONS } from '@/data/findings';
import { clock, gel } from '@/lib/format';
import { baseLines, priceSummary } from '@/lib/logic';
import { useApp } from '@/store/useAppStore';
import type { Job } from '@/types';
import { RepairChoice } from './RepairChoice';
import { SlideToSign } from './SlideToSign';

export function ApproveScreen() {
  const job = useApp((s) => s.job);
  if (!job) {
    return (
      <EmptyScreen
        title="Nothing to approve"
        body="If the inspection finds something, you see the price here and decide what gets done."
        action="Book a service"
        onAction={() => router.navigate('/booking')}
      />
    );
  }
  return <Quote job={job} />;
}

function Quote({ job }: { job: Job }) {
  const setDecision = useApp((s) => s.setDecision);
  const signApproval = useApp((s) => s.signApproval);

  const price = priceSummary(job.serviceIds, job.offPeak, job.decisions);
  const inspecting = job.stage === 'checkin' || job.stage === 'diagnostics';
  const undecided = RECOMMENDATIONS.filter((r) => job.decisions[r.id] === 'pending').length;
  const { checkin, diagnostics, qc } = job.plan;
  const readyMin = job.startMin + checkin + diagnostics + job.baseInProgress + qc + price.addMin;

  const lead = inspecting
    ? 'You can decide on extra repairs once the inspection is finished.'
    : job.signedAt
      ? `You approved ${price.approvedCount} of ${RECOMMENDATIONS.length} repairs.`
      : 'Choose what we should do while your car is here.';

  return (
    <Screen
      title="Your quote"
      lead={lead}
      footer={
        <View>
          <View className="flex-row items-end justify-between">
            <View>
              <Txt v="small" tone="muted">
                Total with VAT
              </Txt>
              <Txt v="title" tabular>
                {gel(price.total)}
              </Txt>
            </View>
            <View className="items-end">
              <Txt v="small" tone="muted">
                Ready by
              </Txt>
              <Txt v="title" tabular>
                {clock(readyMin)}
              </Txt>
            </View>
          </View>
          {job.stage === 'awaiting' ? (
            <View className="mt-3">
              <SlideToSign
                label={undecided ? `${undecided} repair${undecided === 1 ? '' : 's'} left to decide` : 'Slide to sign'}
                disabled={undecided > 0}
                onConfirm={signApproval}
              />
            </View>
          ) : null}
        </View>
      }
    >
      {inspecting ? null : (
        <Section title="Repairs we recommend">
          <View style={{ gap: 12 }}>
            {RECOMMENDATIONS.map((r) => (
              <RepairChoice key={r.id} item={r} decision={job.decisions[r.id]} locked={job.stage !== 'awaiting'} onDecide={(d) => setDecision(r.id, d)} />
            ))}
          </View>
        </Section>
      )}

      <Section title="Service you booked">
        <Group>
          {baseLines(job.serviceIds).map((l) => (
            <Fact key={l.id} label={l.title} note={l.parts ? `Parts ${gel(l.parts)}, labour ${gel(l.labor)}` : 'Labour only'} value={gel(l.total)} />
          ))}
          {price.discount ? <Fact label="Afternoon discount" value={gel(-price.discount)} /> : null}
        </Group>
      </Section>

      {job.signedAt ? (
        <View className="mt-6" style={{ gap: 12 }}>
          <Notice icon="check-circle" color="go">
            Signed and sent to bay {job.bayId}.
            {price.approvedCount < RECOMMENDATIONS.length ? ' Repairs you skipped stay in your report for next time.' : ''}
          </Notice>
          <Button title="Follow the repair" variant="secondary" onPress={() => router.navigate('/status')} />
        </View>
      ) : null}
    </Screen>
  );
}
