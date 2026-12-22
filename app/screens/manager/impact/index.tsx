import { useState } from 'react';
import { View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Fact, Group, Panel, Row, Section } from '@/components/ui/Group';
import { Icon } from '@/components/ui/Icon';
import { Screen } from '@/components/ui/Screen';
import { Txt } from '@/components/ui/Txt';
import { CASE_TABLE, CENTER } from '@/data/case';
import { ASSUMPTIONS, INVESTMENT, INVESTMENT_TOTAL, PAYBACK_MONTHS, PNL, ebitdaMarginOf, ebitdaOf } from '@/data/finance';
import { gel, gelShort, num } from '@/lib/format';
import { npsOf, useApp } from '@/store/useAppStore';
import { EbitdaChart } from './EbitdaChart';
import { Table } from './Table';

export function ImpactScreen() {
  const [, y1, y2] = PNL;
  return (
    <Screen title="Back to profit in the first year" lead="Same 25 bays, with work spread across the whole day.">
      {/* Reading width: a figure should stay near its label on a wide screen. */}
      <View className="w-full max-w-[720px]">
        <View className="mt-5">
          <Panel>
            <EbitdaChart />
          </Panel>
        </View>

        <Section title="Targets from the case">
          <Group>
            <Target label="Year 1 EBITDA" rule="Zero or better" value={gelShort(ebitdaOf(y1))} met={ebitdaOf(y1) >= 0} />
            <Target label="Year 2 EBITDA margin" rule="At least 8%" value={`${ebitdaMarginOf(y2).toFixed(1)}%`} met={ebitdaMarginOf(y2) >= 8} />
            <Target label="Investment" rule={`Up to ${gelShort(CENTER.budget)}`} value={gelShort(INVESTMENT_TOTAL)} met={INVESTMENT_TOTAL <= CENTER.budget} />
            <Fact label="Pays for itself" value={`Month ${PAYBACK_MONTHS}`} />
          </Group>
        </Section>

        <Section title="Two-year forecast">
          <Table
            head={['', ...PNL.map((y) => y.label)]}
            rows={[
              ['Visits', ...PNL.map((y) => num(y.visits))],
              ['Average bill', ...PNL.map((y) => gel(y.avgCheck))],
              ['Revenue', ...PNL.map((y) => gelShort(y.revenue))],
              ['Gross margin', ...PNL.map((y) => `${y.grossMargin}%`)],
              ['Operating costs', ...PNL.map((y) => gelShort(y.opex))],
              ['EBITDA', ...PNL.map((y) => gelShort(ebitdaOf(y)))],
              ['EBITDA margin', ...PNL.map((y) => `${num(ebitdaMarginOf(y), 1)}%`)],
            ]}
            strong={['EBITDA', 'EBITDA margin']}
          />
        </Section>

        <Section title="Where the money goes" aside={gel(INVESTMENT_TOTAL)}>
          <Group>
            {INVESTMENT.map((it) => (
              <Fact key={it.label} label={it.label} note={it.phase} value={gelShort(it.amount)} />
            ))}
          </Group>
        </Section>

        <LiveAgainstPlan />

        <Section title="What we assumed">
          <View style={{ gap: 12 }}>
            {ASSUMPTIONS.map((a) => (
              <Txt key={a} tone="muted" className="max-w-[640px]">
                {a}
              </Txt>
            ))}
          </View>
        </Section>
        <CaseBaseline />
      </View>
    </Screen>
  );
}

function Target({ label, rule, value, met }: { label: string; rule: string; value: string; met: boolean }) {
  return (
    <Row>
      <Icon name={met ? 'check-circle' : 'close-circle'} size={24} color={met ? 'go' : 'stop'} />
      <View className="flex-1">
        <Txt>{label}</Txt>
        <Txt v="small" tone="muted">
          {rule}, {met ? 'met' : 'missed'}
        </Txt>
      </View>
      <Txt v="label" tabular>
        {value}
      </Txt>
    </Row>
  );
}

function LiveAgainstPlan() {
  const upsell = useApp((s) => s.kpis.upsell.value);
  const pulse = useApp((s) => s.pulse);
  const online = (pulse.onlineBooked / pulse.totalBooked) * 100;
  return (
    <Section title="Today against the year 1 plan">
      <Group>
        <Fact label="Extras approved" note="Plan 16%" value={`${Math.round(upsell)}%`} />
        <Fact label="Booked online" note="Plan 45%" value={`${Math.round(online)}%`} />
        <Fact label="Customer score (NPS)" note="Plan 80" value={String(Math.round(npsOf(pulse)))} />
      </Group>
    </Section>
  );
}

function CaseBaseline() {
  const [open, setOpen] = useState(false);
  return (
    <View className="mt-8">
      <Button title={open ? 'Hide the starting point' : 'Show the starting point, 2024 and 2026'} variant="quiet" onPress={() => setOpen(!open)} />
      {open ? (
        <View className="mt-3">
          <Table head={['', '2024', '2026']} rows={CASE_TABLE.map((r) => [r.label, r.y2024, r.y2026])} />
        </View>
      ) : null}
    </View>
  );
}
