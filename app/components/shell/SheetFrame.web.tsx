import { useEffect, type ReactNode } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { SheetHeader, closeSheet } from './SheetHeader';

/** Browsers have no form sheet, so the web build draws the scrim and the panel itself. */
export function SheetFrame({ title, children }: { title: string; children: ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeSheet();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <View className="flex-1 justify-end bg-scrim">
      <Pressable accessibilityLabel="Close" className="absolute inset-0" onPress={closeSheet} />
      <View role="dialog" aria-label={title} className="max-h-[88%] w-full max-w-[520px] self-center overflow-hidden rounded-t-lg bg-ground">
        <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 28 }}>
          <SheetHeader title={title} />
          {children}
        </ScrollView>
      </View>
    </View>
  );
}
