import { useWindowDimensions, View } from 'react-native';
import { Section } from '@/components/ui/Group';
import { Screen } from '@/components/ui/Screen';
import { Status } from '@/components/ui/Status';
import { CENTER } from '@/data/case';
import { BAY_STATUS } from '@/lib/status';
import { useApp } from '@/store/useAppStore';
import type { Bay, BayStatus } from '@/types';
import { BayTile } from './BayTile';

const STATUSES = Object.keys(BAY_STATUS) as BayStatus[];

export function BaysScreen() {
  const bays = useApp((s) => s.bays);
  const count = (status: BayStatus) => bays.filter((b) => b.status === status).length;
  return (
    <Screen title="Bays" lead={`${CENTER.bays - count('idle')} of ${CENTER.bays} in use.`}>
      <View className="mt-4 flex-row flex-wrap" style={{ columnGap: 16, rowGap: 6 }}>
        {STATUSES.map((s) => (
          <Status key={s} {...BAY_STATUS[s]} label={`${BAY_STATUS[s].label} ${count(s)}`} />
        ))}
      </View>
      <Section title="Express" aside="Jobs up to 1 hour">
        <Floor bays={bays.filter((b) => b.zone === 'express')} />
      </Section>
      <Section title="Complex" aside="Longer repairs">
        <Floor bays={bays.filter((b) => b.zone === 'complex')} />
      </Section>
    </Screen>
  );
}

function Floor({ bays }: { bays: Bay[] }) {
  const { width } = useWindowDimensions();
  const cols = width >= 900 ? 8 : width >= 600 ? 5 : 3;
  return (
    <View className="flex-row flex-wrap" style={{ margin: -4 }}>
      {bays.map((b) => (
        <View key={b.id} style={{ width: `${100 / cols}%`, padding: 4 }}>
          <BayTile bay={b} />
        </View>
      ))}
    </View>
  );
}
