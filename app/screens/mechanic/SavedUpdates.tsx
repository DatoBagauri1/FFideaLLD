import { Group, Row, Section } from '@/components/ui/Group';
import { Icon } from '@/components/ui/Icon';
import { Txt } from '@/components/ui/Txt';
import { useApp } from '@/store/useAppStore';

/** Work done while offline, in the order it will be sent. Hidden when there is none. */
export function SavedUpdates() {
  const queue = useApp((s) => s.queue);
  if (!queue.length) return null;
  return (
    <Section title="Saved on this tablet" aside="Sends when online">
      <Group>
        {queue.map((q) => (
          <Row key={q.id}>
            <Icon name={q.kind === 'finding' ? 'image' : 'arrow-right-circle'} color="muted" />
            <Txt className="flex-1">{q.label}</Txt>
          </Row>
        ))}
      </Group>
    </Section>
  );
}
