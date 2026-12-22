import { Slot } from 'expo-router';
import { AppShell } from '@/components/shell/AppShell';

export default function MechanicLayout() {
  return (
    <AppShell role="mechanic">
      <Slot />
    </AppShell>
  );
}
