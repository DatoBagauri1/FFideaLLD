import { router } from 'expo-router';
import { View } from 'react-native';
import { Group, PressRow } from '@/components/ui/Group';
import { Icon } from '@/components/ui/Icon';
import { Txt } from '@/components/ui/Txt';
import { VEHICLE_MAP } from '@/data/vehicles';
import { dayDate } from '@/lib/format';
import { useCarHistory } from '@/lib/hooks';

/** Opens the chosen car's repair history, and says up front whether it has any. */
export function HistoryLink({ vehicleId }: { vehicleId: string }) {
  const car = VEHICLE_MAP[vehicleId];
  const { visits } = useCarHistory(vehicleId);
  const last = visits[0];
  const title = `${car.model} repair history`;
  const note = last
    ? `${visits.length === 1 ? '1 visit' : `${visits.length} visits`}, last on ${dayDate(last.date)}`
    : 'No repairs with us yet';

  return (
    <View className="mt-3">
      <Group>
        <PressRow label={`${title}. ${note}`} onPress={() => router.push(`/history/${vehicleId}`)}>
          <Icon name="history" size={24} color="muted" />
          <View className="flex-1">
            <Txt v="label">{title}</Txt>
            <Txt v="small" tone="muted" tabular>
              {note}
            </Txt>
          </View>
          <Icon name="chevron-right" size={24} color="faint" />
        </PressRow>
      </Group>
    </View>
  );
}
