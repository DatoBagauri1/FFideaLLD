import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { Icon } from '@/components/ui/Icon';
import { Txt } from '@/components/ui/Txt';

/** A sheet opened straight from a link has nothing beneath it, so it closes to the start screen. */
export function closeSheet() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

export function SheetHeader({ title }: { title: string }) {
  return (
    <View className="mb-4 flex-row items-center">
      <Txt v="title" accessibilityRole="header" className="flex-1">
        {title}
      </Txt>
      <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={closeSheet} className="-mr-3 h-11 w-11 items-center justify-center rounded-md active:bg-sunken">
        <Icon name="close" size={24} />
      </Pressable>
    </View>
  );
}
