import { Tabs } from 'expo-router/js-tabs';
import { AppShell } from '@/components/shell/AppShell';
import { RoleTabBar, type TabItem } from '@/components/shell/RoleTabBar';
import { useApp } from '@/store/useAppStore';
import { colors } from '@/theme';

export default function CustomerLayout() {
  const stage = useApp((s) => s.job?.stage);
  const paid = useApp((s) => s.job?.paid ?? false);
  const unseen = useApp((s) => (s.job ? s.job.deliveredIds.length - s.seenFindings : 0));

  const items: Record<string, TabItem> = {
    booking: { label: 'Book', icon: 'calendar-outline', iconActive: 'calendar' },
    status: { label: 'Status', icon: 'car-outline', iconActive: 'car' },
    report: { label: 'Report', icon: 'clipboard-text-outline', iconActive: 'clipboard-text', badge: Math.max(0, unseen) },
    approve: { label: 'Approve', icon: 'check-circle-outline', iconActive: 'check-circle', badge: stage === 'awaiting' },
    payment: { label: 'Pay', icon: 'credit-card-outline', iconActive: 'credit-card', badge: stage === 'ready' && !paid },
  };

  return (
    <AppShell role="customer">
      <Tabs screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.ground } }} tabBar={(p) => <RoleTabBar {...p} items={items} />}>
        <Tabs.Screen name="booking" />
        <Tabs.Screen name="status" />
        <Tabs.Screen name="report" />
        <Tabs.Screen name="approve" />
        <Tabs.Screen name="payment" />
      </Tabs>
    </AppShell>
  );
}
