import { Pressable, View } from 'react-native';
import { Section } from '@/components/ui/Group';
import { Notice } from '@/components/ui/Status';
import { Txt } from '@/components/ui/Txt';
import { haptic } from '@/lib/haptics';
import { useApp } from '@/store/useAppStore';
import type { Job } from '@/types';

const SCORES = Array.from({ length: 11 }, (_, i) => i);

export function Rating({ job }: { job: Job }) {
  const rate = useApp((s) => s.rateNps);
  if (job.nps !== null) {
    return (
      <View className="mt-5">
        <Notice icon="check-circle" color="go">
          You rated this visit {job.nps} out of 10. Thank you.
        </Notice>
      </View>
    );
  }
  return (
    <Section title="Would you recommend us to a friend?">
      <View className="flex-row flex-wrap" style={{ margin: -3 }}>
        {SCORES.map((n) => (
          <View key={n} style={{ width: `${100 / 6}%`, padding: 3 }}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${n} out of 10`}
              onPress={() => {
                haptic.success();
                rate(n);
              }}
              className="h-12 items-center justify-center rounded-md bg-surface active:bg-sunken"
            >
              <Txt v="label" tabular>
                {n}
              </Txt>
            </Pressable>
          </View>
        ))}
      </View>
      <View className="mt-2 flex-row justify-between">
        <Txt v="small" tone="muted">
          0 is not at all
        </Txt>
        <Txt v="small" tone="muted">
          10 is definitely
        </Txt>
      </View>
    </Section>
  );
}
