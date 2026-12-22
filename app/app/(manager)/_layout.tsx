import { Tabs } from 'expo-router/js-tabs';
import { AppShell } from '@/components/shell/AppShell';
import { RoleTabBar, type TabItem } from '@/components/shell/RoleTabBar';
import { KPI_DEFS, isAlerting } from '@/data/kpis';
import { useApp } from '@/store/useAppStore';
import { colors } from '@/theme';

export default function ManagerLayout() {
  const alerts = useApp((s) => KPI_DEFS.filter((d) => isAlerting(d, s.kpis[d.id].value) && !s.kpis[d.id].actionDone).length);

  const items: Record<string, TabItem> = {
    dashboard: { label: 'Today', icon: 'chart-box-outline', iconActive: 'chart-box', badge: alerts },
    bays: { label: 'Bays', icon: 'garage-open', iconActive: 'garage-open' },
    impact: { label: 'Plan', icon: 'file-chart-outline', iconActive: 'file-chart' },
  };

  return (
    <AppShell role="manager">
      <Tabs screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.ground } }} tabBar={(p) => <RoleTabBar {...p} items={items} />}>
        <Tabs.Screen name="dashboard" />
        <Tabs.Screen name="bays" />
        <Tabs.Screen name="impact" />
      </Tabs>
    </AppShell>
  );
}
