import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Icon } from '@/components/ui/Icon';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Status } from '@/components/ui/Status';
import { Txt } from '@/components/ui/Txt';
import { SEVERITY } from '@/lib/status';
import type { Finding } from '@/types';
import { InspectionArt } from './InspectionArt';

const STEP_MS = 250;
const time = (s: number) => `0:${String(Math.floor(s)).padStart(2, '0')}`;

/** Simulated playback position for a video clip. */
function usePlayback(total: number) {
  const [playing, setPlaying] = useState(false);
  const [at, setAt] = useState(0);
  const ended = total > 0 && at >= total;

  useEffect(() => {
    if (!playing || ended) return;
    const id = setInterval(() => setAt((t) => Math.min(total, t + STEP_MS / 1000)), STEP_MS);
    return () => clearInterval(id);
  }, [playing, ended, total]);

  const toggle = () => {
    if (ended) setAt(0);
    setPlaying(ended || !playing);
  };
  return { at, playing: playing && !ended, ended, toggle };
}

export function FindingPage({ finding, width }: { finding: Finding; width: number }) {
  const look = SEVERITY[finding.severity];
  const isVideo = finding.media === 'video';
  const total = finding.durationSec ?? 0;
  const clip = usePlayback(total);
  const mediaWidth = width - 40;

  return (
    <View style={{ width, paddingHorizontal: 20 }}>
      <Pressable
        disabled={!isVideo}
        accessibilityRole={isVideo ? 'button' : 'image'}
        accessibilityLabel={isVideo ? `${clip.playing ? 'Pause' : 'Play'} video of ${finding.title}` : `Photo of ${finding.title}`}
        onPress={clip.toggle}
        className="overflow-hidden rounded-lg bg-ink"
        style={{ width: mediaWidth, height: Math.round(mediaWidth * 0.6) }}
      >
        <InspectionArt kind={finding.art} />
        {isVideo && !clip.playing ? (
          <View pointerEvents="none" className="absolute inset-0 items-center justify-center">
            <View className="h-16 w-16 items-center justify-center rounded-full bg-surface">
              <Icon name={clip.ended ? 'replay' : 'play'} size={34} />
            </View>
          </View>
        ) : null}
        {isVideo ? (
          <View pointerEvents="none" className="absolute bottom-3 left-3 right-3 flex-row items-center" style={{ gap: 10 }}>
            <View className="flex-1">
              <ProgressBar value={clip.at / total} color="accent" height={4} />
            </View>
            <Txt v="smallStrong" tone="inverse" tabular>
              {time(clip.at)} / {time(total)}
            </Txt>
          </View>
        ) : null}
      </Pressable>

      <View className="mt-4 flex-row items-start justify-between" style={{ gap: 12 }}>
        <View className="flex-1">
          <Status label={look.label} icon={look.icon} color={look.color} />
          <Txt v="heading" className="mt-1">
            {finding.title}
          </Txt>
          <Txt v="small" tone="muted">
            {finding.location}
          </Txt>
        </View>
        <View className="max-w-[45%] items-end">
          <Txt v="title" tabular>
            {finding.measurement}
          </Txt>
          <Txt v="small" tone="muted" className="text-right">
            {finding.reference}
          </Txt>
        </View>
      </View>
      <Txt className="mt-3">{finding.explanation}</Txt>
      {finding.ifWait ? (
        <Txt tone="muted" className="mt-2">
          <Txt v="label">If you wait: </Txt>
          {finding.ifWait}
        </Txt>
      ) : null}
    </View>
  );
}
