import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Icon } from '@/components/ui/Icon';
import { Txt } from '@/components/ui/Txt';
import type { IconName } from '@/lib/status';
import { useApp } from '@/store/useAppStore';
import type { ColorName } from '@/theme';

const SYNCED_MS = 2600;

/** Shown only while the workshop tablets are offline, catching up, or have just caught up. */
export function ConnectionStrip() {
  const online = useApp((s) => s.online);
  const syncing = useApp((s) => s.syncing);
  const saved = useApp((s) => s.queue.length);
  const lastSyncAt = useApp((s) => s.lastSyncAt);
  const [seenSyncAt, setSeenSyncAt] = useState(lastSyncAt);

  useEffect(() => {
    if (!lastSyncAt) return;
    const t = setTimeout(() => setSeenSyncAt(lastSyncAt), SYNCED_MS);
    return () => clearTimeout(t);
  }, [lastSyncAt]);

  const updates = `${saved} update${saved === 1 ? '' : 's'}`;
  let state: { color: ColorName; icon: IconName; text: string } | null = null;
  if (!online) {
    state = { color: 'wait', icon: 'wifi-off', text: saved ? `Workshop tablets offline, ${updates} saved` : 'Workshop tablets offline, saving updates locally' };
  } else if (syncing) {
    state = { color: 'info', icon: 'cloud-sync', text: `Back online, sending ${updates}` };
  } else if (lastSyncAt && lastSyncAt !== seenSyncAt) {
    state = { color: 'go', icon: 'cloud-check', text: 'All saved updates sent' };
  }

  if (!state) return null;
  return (
    <View accessibilityLiveRegion="polite" className="flex-row items-center bg-sunken px-5 py-2" style={{ gap: 8 }}>
      <Icon name={state.icon} size={18} color={state.color} />
      <Txt v="small" className="flex-1">
        {state.text}
      </Txt>
    </View>
  );
}
