import type { ReactNode } from 'react';
import { ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SheetHeader } from './SheetHeader';

/** Contents of a sheet route. On phones the native form sheet draws the surface and the grabber. */
export function SheetFrame({ title, children }: { title: string; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 20, paddingBottom: insets.bottom + 24 }}>
      <SheetHeader title={title} />
      {children}
    </ScrollView>
  );
}
