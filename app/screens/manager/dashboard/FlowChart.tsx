import { View } from 'react-native';
import { Panel } from '@/components/ui/Group';
import { Txt } from '@/components/ui/Txt';
import { FLOW_BASELINE, FLOW_WINDOWS, WINDOW_WAIT_AFTER, WINDOW_WAIT_BASELINE, peakShare } from '@/data/case';
import { useApp } from '@/store/useAppStore';
import type { ColorName } from '@/theme';

const HEIGHT = 140;
const TOP = 40;

/** Cars per two-hour window: 2026 against the same day spread out by smart booking. */
export function FlowChart() {
  const flow = useApp((s) => s.flowLive);
  return (
    <Panel>
      <Txt v="label">Mornings drop from {Math.round(peakShare(FLOW_BASELINE))}% to {Math.round(peakShare(flow))}% of the day</Txt>
      <Txt v="small" tone="muted">
        Cars per two hours. Peak wait goes from {WINDOW_WAIT_BASELINE[0]} to {WINDOW_WAIT_AFTER[0]} min.
      </Txt>
      <View className="mt-3 flex-row" style={{ gap: 16 }}>
        <Key color="chartBefore" label="2026" />
        <Key color="chartNow" label="With smart booking (plan)" />
      </View>
      <View className="mt-4 flex-row border-b border-line" style={{ height: HEIGHT + 20 }}>
        {FLOW_WINDOWS.map((w, i) => (
          <View
            key={w}
            accessible
            accessibilityLabel={`${w}: ${FLOW_BASELINE[i]} cars in 2026, ${flow[i]} with smart booking`}
            className="flex-1 flex-row items-end justify-center"
            style={{ gap: 2 }}
          >
            <Bar value={FLOW_BASELINE[i]} color="chartBefore" />
            <Bar value={flow[i]} color="chartNow" />
          </View>
        ))}
      </View>
      <View className="mt-1 flex-row">
        {FLOW_WINDOWS.map((w) => (
          <Txt key={w} v="small" tone="muted" tabular className="flex-1 text-center">
            {w}
          </Txt>
        ))}
      </View>
    </Panel>
  );
}

const FILL = { chartBefore: 'bg-chartBefore', chartNow: 'bg-chartNow' } as const satisfies Partial<Record<ColorName, string>>;

function Bar({ value, color }: { value: number; color: keyof typeof FILL }) {
  return (
    <View className="items-center">
      <Txt v="small" tone="muted" tabular style={{ fontSize: 12, lineHeight: 16 }}>
        {value}
      </Txt>
      <View className={`w-5 rounded-t ${FILL[color]}`} style={{ height: (value / TOP) * HEIGHT }} />
    </View>
  );
}

function Key({ color, label }: { color: keyof typeof FILL; label: string }) {
  return (
    <View className="flex-row items-center" style={{ gap: 6 }}>
      <View className={`h-3 w-3 rounded-sm ${FILL[color]}`} />
      <Txt v="small">{label}</Txt>
    </View>
  );
}
