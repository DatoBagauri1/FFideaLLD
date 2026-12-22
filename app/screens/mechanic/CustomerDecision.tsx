import { Group, Row, Section } from '@/components/ui/Group';
import { Status } from '@/components/ui/Status';
import { Txt } from '@/components/ui/Txt';
import { RECOMMENDATIONS } from '@/data/findings';
import type { StatusLook } from '@/lib/status';
import type { Decision, Job } from '@/types';

const LOOK: Record<Decision, StatusLook> = {
  approved: { label: 'Do it', icon: 'check-circle', color: 'go' },
  deferred: { label: 'Leave it', icon: 'close', color: 'muted' },
  pending: { label: 'Waiting', icon: 'clock-outline', color: 'wait' },
};

export function CustomerDecision({ job }: { job: Job }) {
  if (job.stage !== 'awaiting' && !job.signedAt) return null;
  return (
    <Section title="Extra work" aside={job.signedAt ? 'Signed by customer' : 'Not signed yet'}>
      <Group>
        {RECOMMENDATIONS.map((r) => (
          <Row key={r.id}>
            <Txt className="flex-1">{r.title}</Txt>
            <Status {...LOOK[job.decisions[r.id]]} />
          </Row>
        ))}
      </Group>
    </Section>
  );
}
