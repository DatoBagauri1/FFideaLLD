import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Panel } from '@/components/ui/Group';
import { Icon } from '@/components/ui/Icon';
import { Txt } from '@/components/ui/Txt';
import { clock, dur } from '@/lib/format';
import type { EtaBreakdown } from '@/lib/logic';

export function Estimate({ eta }: { eta: EtaBreakdown }) {
  const [open, setOpen] = useState(false);
  const steps = [
    { label: 'Drop-off', min: eta.intake },
    { label: 'Waiting for a bay', min: eta.queue },
    { label: 'Inspection', min: eta.inspection },
    { label: 'The work itself', min: eta.labor + eta.complexity },
    { label: 'Final check', min: eta.qc },
  ].filter((s) => s.min > 0);

  return (
    <Panel>
      <Txt v="hero" tabular>
        {clock(eta.readyMin)}
      </Txt>
      <Txt tone="muted">
        Give or take {eta.band} min. {dur(eta.total)} in total.
      </Txt>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        aria-expanded={open}
        onPress={() => setOpen(!open)}
        className="-mb-2 mt-2 min-h-[44px] flex-row items-center self-start active:opacity-60"
        style={{ gap: 4 }}
      >
        <Txt v="smallStrong">{open ? 'Hide the steps' : 'See the steps'}</Txt>
        <Icon name={open ? 'chevron-up' : 'chevron-down'} size={18} />
      </Pressable>
      {open ? (
        <View className="mt-2" style={{ gap: 8 }}>
          {steps.map((s) => (
            <View key={s.label} className="flex-row justify-between">
              <Txt v="small">{s.label}</Txt>
              <Txt v="small" tabular>
                {s.min} min
              </Txt>
            </View>
          ))}
          <Txt v="small" tone="muted" className="mt-1">
            Worked out from your car, the services you picked and how busy the bays are at that hour.
          </Txt>
        </View>
      ) : null}
    </Panel>
  );
}
