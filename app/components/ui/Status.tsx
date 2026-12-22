import type { ReactNode } from 'react';
import { View } from 'react-native';
import type { IconName } from '@/lib/status';
import type { ColorName } from '@/theme';
import { Icon } from './Icon';
import { Txt, type TxtTone } from './Txt';

/** A state, said as icon plus words. Replaces tinted pills. */
export function Status({ label, icon, color }: { label: string; icon: IconName; color: ColorName }) {
  return (
    <View className="flex-row items-center" style={{ gap: 5 }}>
      <Icon name={icon} size={16} color={color} />
      <Txt v="smallStrong" tone={color as TxtTone}>
        {label}
      </Txt>
    </View>
  );
}

/** Something the reader should know before going on. */
export function Notice({ icon, color = 'muted', children }: { icon: IconName; color?: ColorName; children: ReactNode }) {
  return (
    <View className="flex-row rounded-md bg-sunken p-3" style={{ gap: 10 }}>
      <Icon name={icon} color={color} />
      <Txt v="small" className="flex-1">
        {children}
      </Txt>
    </View>
  );
}
