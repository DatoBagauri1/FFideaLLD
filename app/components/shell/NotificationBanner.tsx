import { router, type Href } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { FadeOutUp, SlideInUp } from 'react-native-reanimated';
import { Icon } from '@/components/ui/Icon';
import { Txt } from '@/components/ui/Txt';
import { useNow } from '@/lib/hooks';
import { haptic } from '@/lib/haptics';
import { useApp } from '@/store/useAppStore';
import { motion, shadows } from '@/theme';
import type { Role } from '@/types';

const FRESH_MS = 6000;
const SHOW_MS = 5200;

/** Stands in for a push notification: the newest fresh one addressed to this role. */
export function NotificationBanner({ role }: { role: Role }) {
  const notifications = useApp((s) => s.notifications);
  const dismiss = useApp((s) => s.dismissNotification);
  const now = useNow(1000);
  const n = notifications.filter((x) => !x.dismissed && x.audience === role && now - x.ts < FRESH_MS).at(-1);
  const id = n?.id;
  const tone = n?.tone;

  useEffect(() => {
    if (!id) return;
    if (tone === 'critical' || tone === 'warning') haptic.warning();
    else if (tone === 'success') haptic.success();
    const t = setTimeout(() => dismiss(id), SHOW_MS);
    return () => clearTimeout(t);
  }, [id, tone, dismiss]);

  if (!n) return null;
  return (
    <View pointerEvents="box-none" className="absolute left-3 right-3 top-2 z-50">
      <Animated.View key={n.id} entering={SlideInUp.duration(motion.base)} exiting={FadeOutUp.duration(motion.fast)}>
        <View accessibilityLiveRegion="polite" className="flex-row items-center rounded-lg bg-ink" style={{ boxShadow: shadows.overlay }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${n.title}. ${n.body}`}
            onPress={() => {
              dismiss(n.id);
              if (n.route) router.navigate(n.route as Href);
            }}
            className="flex-1 py-3 pl-4"
          >
            <Txt v="label" tone="inverse">
              {n.title}
            </Txt>
            <Txt v="small" tone="inverse" style={{ opacity: 0.8 }}>
              {n.body}
            </Txt>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Dismiss" onPress={() => dismiss(n.id)} className="h-12 w-12 items-center justify-center">
            <Icon name="close" color="inverse" />
          </Pressable>
        </View>
      </Animated.View>
    </View>
  );
}
