import { View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Txt } from '@/components/ui/Txt';
import { gel } from '@/lib/format';

/** The load-balancing nudge, put as what the customer gets out of it. */
export function SwitchOffer({ to, minutesSaved, moneySaved, onSwitch }: { to: string; minutesSaved: number; moneySaved: number; onSwitch: () => void }) {
  return (
    <View className="mt-5 flex-row flex-wrap items-center rounded-lg border-2 border-accent bg-surface p-4" style={{ gap: 12 }}>
      <View className="min-w-[150px] flex-1">
        <Txt v="label">
          Come at {to} and save {gel(moneySaved)}
        </Txt>
        <Txt v="small" tone="muted">
          Your visit is also {minutesSaved} min shorter.
        </Txt>
      </View>
      <Button title={`Switch to ${to}`} variant="secondary" onPress={onSwitch} />
    </View>
  );
}
