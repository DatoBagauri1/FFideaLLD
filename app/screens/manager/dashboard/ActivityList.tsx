import { Group, Row } from '@/components/ui/Group';
import { Icon } from '@/components/ui/Icon';
import { Txt } from '@/components/ui/Txt';
import { ago } from '@/lib/format';
import { useNow } from '@/lib/hooks';
import { TONE } from '@/lib/status';
import { useApp } from '@/store/useAppStore';

const SHOWN = 6;

export function ActivityList() {
  const events = useApp((s) => s.activity);
  const now = useNow(5000);
  return (
    <Group>
      {events.slice(0, SHOWN).map((e) => (
        <Row key={e.id}>
          <Icon name={TONE[e.tone].icon} color={TONE[e.tone].color} />
          <Txt v="small" className="flex-1">
            {e.text}
          </Txt>
          <Txt v="small" tone="faint" tabular>
            {ago(e.ts, now)}
          </Txt>
        </Row>
      ))}
    </Group>
  );
}
