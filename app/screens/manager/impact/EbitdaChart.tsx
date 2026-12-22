import { View } from 'react-native';
import { Txt } from '@/components/ui/Txt';
import { PNL, ebitdaOf } from '@/data/finance';
import { gelShort } from '@/lib/format';

const BARS = [
  { label: '2024', value: 700_000, plan: false },
  { label: '2026', value: ebitdaOf(PNL[0]), plan: false },
  { label: 'Year 1', value: ebitdaOf(PNL[1]), plan: true },
  { label: 'Year 2', value: ebitdaOf(PNL[2]), plan: true },
];
const PX_PER_GEL = 110 / 800_000;
const LABEL = 22;
const UP = Math.max(...BARS.map((b) => b.value)) * PX_PER_GEL + LABEL;
const DOWN = -Math.min(...BARS.map((b) => b.value)) * PX_PER_GEL + LABEL;

/** Yearly EBITDA above and below zero. Plan years are orange, past years charcoal. */
export function EbitdaChart() {
  return (
    <View>
      <Txt v="label">EBITDA by year</Txt>
      <Txt v="small" tone="muted">
        Past years in black, our plan in orange
      </Txt>
      <View className="mt-4 flex-row">
        {BARS.map((b) => {
          const height = Math.max(2, Math.abs(b.value) * PX_PER_GEL);
          const fill = b.plan ? 'bg-chartNow' : 'bg-ink';
          const value = (
            <Txt v="smallStrong" tabular style={{ lineHeight: LABEL }}>
              {gelShort(b.value)}
            </Txt>
          );
          return (
            <View key={b.label} accessible accessibilityLabel={`${b.label}: ${gelShort(b.value)}`} className="flex-1 items-center">
              <View className="items-center justify-end" style={{ height: UP }}>
                {b.value >= 0 ? (
                  <>
                    {value}
                    <View className={`w-10 rounded-t ${fill}`} style={{ height }} />
                  </>
                ) : null}
              </View>
              <View className="h-px self-stretch bg-faint" />
              <View className="items-center" style={{ height: DOWN }}>
                {b.value < 0 ? (
                  <>
                    <View className={`w-10 rounded-b ${fill}`} style={{ height }} />
                    {value}
                  </>
                ) : null}
              </View>
              <Txt v="small" tone="muted">
                {b.label}
              </Txt>
            </View>
          );
        })}
      </View>
    </View>
  );
}
