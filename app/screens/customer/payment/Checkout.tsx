import { useEffect, useState } from 'react';
import { Platform, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Group, PressRow, Section } from '@/components/ui/Group';
import { Icon } from '@/components/ui/Icon';
import { Txt } from '@/components/ui/Txt';
import { gel } from '@/lib/format';
import type { IconName } from '@/lib/status';
import { useApp } from '@/store/useAppStore';

const METHODS: { id: string; icon: IconName }[] = [
  ...(Platform.OS === 'android' ? [] : [{ id: 'Apple Pay', icon: 'apple' as const }]),
  ...(Platform.OS === 'ios' ? [] : [{ id: 'Google Pay', icon: 'google' as const }]),
  { id: 'Card ending 4821', icon: 'credit-card-outline' },
];

/** Long enough to read as a real payment. Nothing is charged. */
const SIMULATED_MS = 1400;

export function Checkout({ total }: { total: number }) {
  const pay = useApp((s) => s.pay);
  const [method, setMethod] = useState(METHODS[0].id);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (!processing) return;
    const t = setTimeout(() => pay(method), SIMULATED_MS);
    return () => clearTimeout(t);
  }, [processing, method, pay]);

  return (
    <Section title="Pay with">
      <Group>
        {METHODS.map((m) => {
          const on = m.id === method;
          return (
            <PressRow key={m.id} role="radio" state={{ checked: on }} disabled={processing} label={m.id} onPress={() => setMethod(m.id)}>
              <Icon name={on ? 'radiobox-marked' : 'radiobox-blank'} size={24} color={on ? 'ink' : 'faint'} />
              <Txt v="label" className="flex-1">
                {m.id}
              </Txt>
              <Icon name={m.icon} size={24} color="muted" />
            </PressRow>
          );
        })}
      </Group>
      <View className="mt-4">
        <Button title={`Pay ${gel(total)}`} size="lg" loading={processing} haptic="tap" onPress={() => setProcessing(true)} />
        <Txt v="small" tone="muted" className="mt-2 text-center">
          This is a demo. No money is taken.
        </Txt>
      </View>
    </Section>
  );
}
