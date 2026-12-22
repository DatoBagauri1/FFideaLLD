import { Pressable, View } from 'react-native';
import { Group, Row, Section } from '@/components/ui/Group';
import { Icon } from '@/components/ui/Icon';
import { Status } from '@/components/ui/Status';
import { Txt } from '@/components/ui/Txt';
import { FINDINGS } from '@/data/findings';
import { haptic } from '@/lib/haptics';
import { useApp } from '@/store/useAppStore';
import type { Finding, Job } from '@/types';

export function InspectionList({ job }: { job: Job }) {
  const capture = useApp((s) => s.captureFinding);
  return (
    <Section title="Inspection" aside={`${job.capturedIds.length} of ${FINDINGS.length}`}>
      <Group>
        {FINDINGS.map((f) => (
          <Row key={f.id}>
            <View className="flex-1">
              <Txt v="label">{f.title}</Txt>
              <Txt v="small" tone="muted">
                {f.location}
              </Txt>
            </View>
            <CaptureState finding={f} job={job} onCapture={() => capture(f.id)} />
          </Row>
        ))}
      </Group>
    </Section>
  );
}

function CaptureState({ finding, job, onCapture }: { finding: Finding; job: Job; onCapture: () => void }) {
  if (job.deliveredIds.includes(finding.id)) return <Status label="Sent" icon="check" color="go" />;
  if (job.capturedIds.includes(finding.id)) return <Status label="Saved" icon="content-save" color="wait" />;

  const video = finding.media === 'video';
  if (job.stage !== 'diagnostics') {
    return (
      <Txt v="small" tone="faint">
        {video ? 'Video' : 'Photo'}
      </Txt>
    );
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${video ? 'Record video' : 'Take photo'} of ${finding.title}`}
      onPress={() => {
        haptic.tap();
        onCapture();
      }}
      className="min-h-[48px] min-w-[104px] flex-row items-center justify-center rounded-md bg-sunken px-3 active:opacity-75"
      style={{ gap: 6 }}
    >
      <Icon name={video ? 'video' : 'camera'} />
      <Txt v="label">
        {video ? 'Record' : 'Photo'}
      </Txt>
    </Pressable>
  );
}
