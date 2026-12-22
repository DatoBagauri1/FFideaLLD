import { router } from 'expo-router';
import { useEffect, type ReactNode } from 'react';
import { Platform, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '@/components/ui/Icon';
import { Txt } from '@/components/ui/Txt';
import { useApp } from '@/store/useAppStore';
import { maxWidth } from '@/theme';
import type { Role } from '@/types';
import { ConnectionStrip } from './ConnectionStrip';
import { Logo } from './Logo';
import { NotificationBanner } from './NotificationBanner';

const ROLE_NAME: Record<Role, string> = { customer: 'Customer', manager: 'Manager', mechanic: 'Mechanic' };

/** The frame around one role's screens: brand bar, connection state, content, notifications. */
export function AppShell({ role, children }: { role: Role; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const setRole = useApp((s) => s.setRole);

  useEffect(() => setRole(role), [role, setRole]);

  const cap = role === 'customer' ? maxWidth.customer : maxWidth.workshop;
  return (
    <View className="flex-1 bg-ground">
      <View className="w-full flex-1 self-center" style={{ maxWidth: Platform.OS === 'web' ? cap : undefined }}>
        <View style={{ paddingTop: insets.top }} className="border-b border-line">
          <View className="h-14 flex-row items-center pl-5 pr-2" style={{ gap: 10 }}>
            <Logo />
            <Txt v="label" className="flex-1">
              MotionCare
            </Txt>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Viewing as ${ROLE_NAME[role]}. Open demo controls`}
              onPress={() => router.push('/demo')}
              className="h-11 flex-row items-center rounded-md px-3 active:bg-sunken"
              style={{ gap: 4 }}
            >
              <Txt v="smallStrong" tone="muted">
                {ROLE_NAME[role]}
              </Txt>
              <Icon name="chevron-down" size={18} color="muted" />
            </Pressable>
          </View>
        </View>
        <ConnectionStrip />
        <View className="flex-1">
          {children}
          <NotificationBanner role={role} />
        </View>
      </View>
    </View>
  );
}
