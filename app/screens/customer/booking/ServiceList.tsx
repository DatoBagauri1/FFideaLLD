import { View } from 'react-native';
import { Group, PressRow } from '@/components/ui/Group';
import { Icon } from '@/components/ui/Icon';
import { Txt } from '@/components/ui/Txt';
import { SERVICES } from '@/data/services';
import { dur, gel } from '@/lib/format';
import type { ServiceId } from '@/types';

export function ServiceList({ selected, onToggle }: { selected: ServiceId[]; onToggle: (id: ServiceId) => void }) {
  return (
    <Group>
      {SERVICES.map((s) => {
        const on = selected.includes(s.id);
        return (
          <PressRow key={s.id} role="checkbox" state={{ checked: on }} label={`${s.name}, ${gel(s.price)}, ${dur(s.durationMin)}`} onPress={() => onToggle(s.id)}>
            <Icon name={on ? 'checkbox-marked' : 'checkbox-blank-outline'} size={24} color={on ? 'ink' : 'faint'} />
            <View className="flex-1">
              <Txt v="label">{s.name}</Txt>
              <Txt v="small" tone="muted" tabular>
                {dur(s.durationMin)}, {s.parts ? `parts ${gel(s.parts)} + labour ${gel(s.labor)}` : 'labour only'}
              </Txt>
            </View>
            <Txt v="label" tabular>
              {gel(s.price)}
            </Txt>
          </PressRow>
        );
      })}
    </Group>
  );
}
