import { router } from 'expo-router';
import { memo } from 'react';
import { Pressable, View } from 'react-native';
import { Icon } from '@/components/ui/Icon';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Txt } from '@/components/ui/Txt';
import { BAY_STATUS } from '@/lib/status';
import type { Bay } from '@/types';

/** Free bays are outlines, like painted lines on the floor. A car fills the space. */
export const BayTile = memo(function BayTile({ bay }: { bay: Bay }) {
  const look = BAY_STATUS[bay.status];
  const free = bay.status === 'idle';
  const box = free ? 'border border-dashed border-faint' : bay.isCustomer ? 'border-2 border-accent bg-surface' : 'border border-surface bg-surface';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Bay ${bay.id}, ${look.label}${bay.car ? `, ${bay.car}` : ''}${bay.isCustomer ? ', demo customer' : ''}`}
      onPress={() => router.push(`/bay/${bay.id}`)}
      className={`min-h-[104px] justify-between rounded-md p-2.5 active:opacity-70 ${box}`}
    >
      <View className="flex-row items-center justify-between">
        <Txt v="label" tabular tone={free ? 'faint' : 'ink'}>
          {bay.id}
        </Txt>
        <Icon name={look.icon} size={18} color={look.color} />
      </View>
      {free ? (
        <Txt v="small" tone="faint">
          Free
        </Txt>
      ) : (
        <View style={{ gap: 6 }}>
          <Txt v="small" numberOfLines={2} style={{ fontSize: 13, lineHeight: 17 }}>
            {bay.car}
          </Txt>
          <ProgressBar value={bay.progress} color={look.color} height={4} />
        </View>
      )}
    </Pressable>
  );
});
