import { router, type Href } from 'expo-router';
import { View } from 'react-native';
import { SheetFrame } from '@/components/shell/SheetFrame';
import { closeSheet } from '@/components/shell/SheetHeader';
import { Button } from '@/components/ui/Button';
import { Group, PressRow, Section } from '@/components/ui/Group';
import { Icon } from '@/components/ui/Icon';
import { ToggleRow } from '@/components/ui/ToggleRow';
import { Txt } from '@/components/ui/Txt';
import { isTimed } from '@/lib/logic';
import { STAGE_LABEL } from '@/lib/status';
import { DEMO_MIN_PER_TICK } from '@/store/engine/simulation';
import { useApp } from '@/store/useAppStore';
import type { Role } from '@/types';

const VIEWS: { role: Role; name: string; note: string; home: Href }[] = [
  { role: 'customer', name: 'Customer', note: 'Book, follow, approve and pay', home: '/booking' },
  { role: 'manager', name: 'Manager', note: 'The day, the bays and the plan', home: '/dashboard' },
  { role: 'mechanic', name: 'Mechanic', note: 'The tablet at the bay', home: '/tablet' },
];

/** Everything that exists only for presenting the prototype. Product screens carry none of it. */
export function DemoSheet() {
  const current = useApp((s) => s.role);
  const stage = useApp((s) => s.job?.stage);
  const held = useApp((s) => !!s.job?.queuedStage);
  const online = useApp((s) => s.online);
  const autopilot = useApp((s) => s.autopilot);
  const returning = useApp((s) => s.returning);
  const setOnline = useApp((s) => s.setOnline);
  const setAutopilot = useApp((s) => s.setAutopilot);
  const setReturning = useApp((s) => s.setReturning);
  const advanceStage = useApp((s) => s.advanceStage);
  const resetDemo = useApp((s) => s.resetDemo);

  const step = !stage ? 'Book a service first' : `Now: ${STAGE_LABEL[stage].toLowerCase()}`;
  return (
    <SheetFrame title="Demo controls">
      <Txt v="heading" className="mb-3">
        See the app as
      </Txt>
      <Group>
        {VIEWS.map((v) => {
          const on = v.role === current;
          return (
            <PressRow
              key={v.role}
              role="radio"
              state={{ checked: on }}
              label={v.name}
              onPress={() => {
                closeSheet();
                if (!on) router.replace(v.role === 'customer' && stage ? '/status' : v.home);
              }}
            >
              <View className="flex-1">
                <Txt v="label">{v.name}</Txt>
                <Txt v="small" tone="muted">
                  {v.note}
                </Txt>
              </View>
              {on ? <Icon name="check" size={24} /> : null}
            </PressRow>
          );
        })}
      </Group>
      <Section title="Simulation">
        <Group>
          <ToggleRow label="Workshop Wi-Fi" note="Turn off to show tablets working offline" value={online} onChange={setOnline} />
          <ToggleRow label="Move the visit along" note={`One second is ${DEMO_MIN_PER_TICK} workshop minutes`} value={autopilot} onChange={setAutopilot} />
          <ToggleRow label="Returning customer" note="Turn off to show a customer with no past repairs" value={returning} onChange={setReturning} />
        </Group>
        <View className="mt-4 flex-row flex-wrap" style={{ gap: 8 }}>
          <Button title="Next step" variant="secondary" disabled={!stage || !isTimed(stage) || held} style={{ flexGrow: 1 }} onPress={advanceStage} />
          <Button
            title="Start over"
            variant="quiet"
            style={{ flexGrow: 1 }}
            onPress={() => {
              resetDemo();
              closeSheet();
            }}
          />
        </View>
        <Txt v="small" tone="muted" className="mt-2">
          {step}
        </Txt>
      </Section>
    </SheetFrame>
  );
}
