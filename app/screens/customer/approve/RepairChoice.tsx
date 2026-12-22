import { Pressable, View } from 'react-native';
import { Panel } from '@/components/ui/Group';
import { Icon } from '@/components/ui/Icon';
import { Status } from '@/components/ui/Status';
import { Txt } from '@/components/ui/Txt';
import { FINDING_MAP } from '@/data/findings';
import { gel } from '@/lib/format';
import { haptic } from '@/lib/haptics';
import { SEVERITY, type IconName } from '@/lib/status';
import type { Decision, QuoteItem } from '@/types';

export function RepairChoice({ item, decision, locked, onDecide }: { item: QuoteItem; decision: Decision; locked: boolean; onDecide: (d: Decision) => void }) {
  const look = SEVERITY[item.severity];
  const finding = FINDING_MAP[item.findingId];
  return (
    <Panel>
      <Status label={look.label} icon={look.icon} color={look.color} />
      <View className="mt-1 flex-row justify-between" style={{ gap: 12 }}>
        <Txt v="heading" className="flex-1">
          {item.title}
        </Txt>
        <Txt v="heading" tabular>
          {gel(item.parts + item.labor)}
        </Txt>
      </View>
      <Txt v="small" tone="muted" className="mt-1">
        {finding.title} at {finding.measurement}. {finding.ifWait}
      </Txt>
      <Txt v="small" tone="muted" tabular className="mt-1">
        {item.parts ? `Parts ${gel(item.parts)}, labour ${gel(item.labor)}` : 'Labour only'}. Adds {item.addMin} min.
      </Txt>
      <View accessibilityRole="radiogroup" accessibilityLabel={item.title} className="mt-4 flex-row" style={{ gap: 8 }}>
        <Choice label="Not now" icon="close" on={decision === 'deferred'} locked={locked} onPress={() => onDecide('deferred')} />
        <Choice label="Do it" icon="check" on={decision === 'approved'} locked={locked} onPress={() => onDecide('approved')} />
      </View>
    </Panel>
  );
}

function Choice({ label, icon, on, locked, onPress }: { label: string; icon: IconName; on: boolean; locked: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={label}
      accessibilityState={{ checked: on, disabled: locked }}
      aria-checked={on}
      disabled={locked}
      onPress={() => {
        haptic.select();
        onPress();
      }}
      className={`min-h-[48px] flex-1 flex-row items-center justify-center rounded-md ${on ? 'bg-ink' : 'bg-sunken active:opacity-70'}`}
      style={{ gap: 6 }}
    >
      {on ? <Icon name={icon} color="inverse" /> : null}
      <Txt v="label" tone={on ? 'inverse' : locked ? 'faint' : 'ink'}>
        {label}
      </Txt>
    </Pressable>
  );
}
