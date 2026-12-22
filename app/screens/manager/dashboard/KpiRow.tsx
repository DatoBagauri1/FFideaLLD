import { View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { Txt } from '@/components/ui/Txt';
import { isAlerting } from '@/data/kpis';
import type { KpiDef, KpiState } from '@/types';

export function KpiRow({ def, state, onAction }: { def: KpiDef; state: KpiState; onAction: () => void }) {
  const alerting = isAlerting(def, state.value);
  const unit = (n: number) => (def.unit === '%' ? `${n}%` : `${n} min`);
  return (
    <View className="px-4 py-4">
      <View className="flex-row items-center" style={{ gap: 16 }}>
        <View className="flex-1">
          <Txt v="label">{def.label}</Txt>
          <Txt v="small" tone="muted" tabular>
            Target {unit(def.target)}, was {unit(def.baseline2026)} in 2026
          </Txt>
          {def.note ? (
            <Txt v="small" tone="faint">
              {def.note}
            </Txt>
          ) : null}
        </View>
        <Txt v="title" tabular className="min-w-[64px] text-right" tone={alerting ? 'stop' : 'ink'}>
          {Math.round(state.value)}
          <Txt v="small" tone="muted">
            {def.unit === '%' ? '%' : ' min'}
          </Txt>
        </Txt>
      </View>
      {state.actionDone ? (
        <View className="mt-3 flex-row items-center" style={{ gap: 6 }}>
          <Icon name="check" size={18} color="go" />
          <Txt v="small" tone="go" className="flex-1">
            {def.actionDone}
          </Txt>
        </View>
      ) : alerting ? (
        <Button title={def.action} variant="quiet" haptic="tap" style={{ marginTop: 12 }} onPress={onAction} />
      ) : null}
    </View>
  );
}
