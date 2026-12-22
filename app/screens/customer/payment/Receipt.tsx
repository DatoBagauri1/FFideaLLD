import { View } from 'react-native';
import { Fact, Group, Row, Section } from '@/components/ui/Group';
import { Txt } from '@/components/ui/Txt';
import { RECOMMENDATIONS } from '@/data/findings';
import { gel } from '@/lib/format';
import { baseLines, priceSummary } from '@/lib/logic';
import type { Job } from '@/types';

const split = (parts: number, labor: number) => (parts ? `Parts ${gel(parts)}, labour ${gel(labor)}` : 'Labour only');

export function Receipt({ job, title }: { job: Job; title: string }) {
  const price = priceSummary(job.serviceIds, job.offPeak, job.decisions);
  const extras = RECOMMENDATIONS.filter((r) => job.decisions[r.id] === 'approved');
  return (
    <Section title={title} aside={job.id}>
      <Group>
        {baseLines(job.serviceIds).map((l) => (
          <Fact key={l.id} label={l.title} note={split(l.parts, l.labor)} value={gel(l.total)} />
        ))}
        {price.discount ? <Fact label="Afternoon discount" value={gel(-price.discount)} /> : null}
        {extras.map((r) => (
          <Fact key={r.id} label={r.title} note={split(r.parts, r.labor)} value={gel(r.parts + r.labor)} />
        ))}
        <Row>
          <View className="flex-1">
            <Txt v="label">Total</Txt>
            <Txt v="small" tone="muted" tabular>
              Includes {gel(price.vat)} VAT
            </Txt>
          </View>
          <Txt v="title" tabular>
            {gel(price.total)}
          </Txt>
        </Row>
      </Group>
    </Section>
  );
}
