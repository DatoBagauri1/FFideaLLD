import { View } from 'react-native';
import { Group, Row, Section } from '@/components/ui/Group';
import { Plate } from '@/components/ui/Plate';
import { Txt } from '@/components/ui/Txt';
import { UP_NEXT } from '@/data/bays';

export function UpNext() {
  return (
    <Section title="Up next">
      <Group>
        {UP_NEXT.map((u) => (
          <Row key={u.plate}>
            <Txt v="label" tabular>
              {u.time}
            </Txt>
            <View className="flex-1">
              <Txt>{u.car}</Txt>
              <Txt v="small" tone="muted">
                {u.job}
              </Txt>
            </View>
            <Plate value={u.plate} />
          </Row>
        ))}
      </Group>
    </Section>
  );
}
