import { View } from 'react-native';
import { Group, PressRow } from '@/components/ui/Group';
import { Icon } from '@/components/ui/Icon';
import { Plate } from '@/components/ui/Plate';
import { Txt } from '@/components/ui/Txt';
import { VEHICLES } from '@/data/vehicles';

export function VehicleList({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  return (
    <Group>
      {VEHICLES.map((v) => {
        const on = v.id === value;
        return (
          <PressRow key={v.id} role="radio" state={{ checked: on }} label={`${v.make} ${v.model}, ${v.plate}`} onPress={() => onChange(v.id)}>
            <Icon name={on ? 'radiobox-marked' : 'radiobox-blank'} size={24} color={on ? 'ink' : 'faint'} />
            <View className="flex-1">
              <Txt v="label">
                {v.make} {v.model}
              </Txt>
              <Txt v="small" tone="muted">
                {v.year} {v.powertrain.toLowerCase()}
              </Txt>
            </View>
            <Plate value={v.plate} />
          </PressRow>
        );
      })}
    </Group>
  );
}
