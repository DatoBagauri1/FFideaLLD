import { useWindowDimensions, View } from 'react-native';
import { Fact, Group, Section } from '@/components/ui/Group';
import { Screen } from '@/components/ui/Screen';
import { Txt } from '@/components/ui/Txt';
import { CENTER } from '@/data/case';
import { KPI_DEFS, isAlerting } from '@/data/kpis';
import { gel } from '@/lib/format';
import { npsOf, useApp } from '@/store/useAppStore';
import { ActivityList } from './ActivityList';
import { FlowChart } from './FlowChart';
import { KpiRow } from './KpiRow';

/** Below this the two columns get too narrow for a KPI row. */
const TWO_COLUMNS = 860;

export function DashboardScreen() {
  const wide = useWindowDimensions().width >= TWO_COLUMNS;
  return (
    <Screen title="Today">
      <View className={wide ? 'flex-row' : ''} style={{ columnGap: 32 }}>
        <View className={wide ? 'flex-1' : ''}>
          <Takings />
          <Kpis />
        </View>
        <View className={wide ? 'flex-1' : ''}>
          <Section title="Cars through the day">
            <FlowChart />
          </Section>
          <Section title="Latest">
            <ActivityList />
          </Section>
        </View>
      </View>
      <Txt v="small" tone="faint" className="mt-8">
        Simulated live data, starting from the 2026 figures in the case.
      </Txt>
    </Screen>
  );
}

function Takings() {
  const pulse = useApp((s) => s.pulse);
  const online = Math.round((pulse.onlineBooked / pulse.totalBooked) * 100);
  return (
    <View className="mt-5">
      <Txt tone="muted">Taken so far</Txt>
      <Txt v="hero" tabular>
        {gel(pulse.revenue)}
      </Txt>
      <View className="mt-4">
        <Group>
          <Fact label="Cars in" note={`${CENTER.carsPerDay} on a usual day`} value={String(pulse.cars)} />
          <Fact label="Booked online" note="22% in 2026" value={`${online}%`} />
          <Fact label="Customer score (NPS)" note="70 in 2026" value={String(Math.round(npsOf(pulse)))} />
        </Group>
      </View>
    </View>
  );
}

function Kpis() {
  const kpis = useApp((s) => s.kpis);
  const act = useApp((s) => s.triggerAction);
  const off = KPI_DEFS.filter((d) => isAlerting(d, kpis[d.id].value));
  const fine = KPI_DEFS.filter((d) => !isAlerting(d, kpis[d.id].value));
  return (
    <>
      {off.length ? (
        <Section title="Needs attention" aside={`${off.length} of ${KPI_DEFS.length}`}>
          <Group>
            {off.map((d) => (
              <KpiRow key={d.id} def={d} state={kpis[d.id]} onAction={() => act(d.id)} />
            ))}
          </Group>
        </Section>
      ) : null}
      {fine.length ? (
        <Section title="On target">
          <Group>
            {fine.map((d) => (
              <KpiRow key={d.id} def={d} state={kpis[d.id]} onAction={() => act(d.id)} />
            ))}
          </Group>
        </Section>
      ) : null}
    </>
  );
}
