import { Pressable, View } from 'react-native';
import { Icon } from '@/components/ui/Icon';
import { Txt } from '@/components/ui/Txt';
import type { IconName } from '@/lib/status';

export interface TabItem {
  label: string;
  icon: IconName;
  iconActive: IconName;
  /** A number to show, or true for a plain dot. */
  badge?: number | boolean;
}

/** The part of Expo Router's tab bar props this bar uses. */
export interface TabBarLike {
  state: { index: number; routes: { key: string; name: string }[] };
  navigateToTab: (routeKey: string) => void;
  insets: { bottom: number };
}

export function RoleTabBar({ state, navigateToTab, insets, items }: TabBarLike & { items: Record<string, TabItem> }) {
  return (
    <View accessibilityRole="tablist" className="flex-row border-t border-line bg-surface" style={{ paddingBottom: insets.bottom }}>
      {state.routes.map((route, i) => {
        const item = items[route.name];
        if (!item) return null;
        const on = state.index === i;
        const badge = item.badge;
        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            aria-selected={on}
            accessibilityLabel={badge ? `${item.label}, ${badge === true ? 'needs attention' : `${badge} new`}` : item.label}
            onPress={() => {
              if (!on) navigateToTab(route.key);
            }}
            className="min-h-[56px] flex-1 items-center justify-center pb-1.5 pt-2 active:bg-sunken"
          >
            <View>
              <Icon name={on ? item.iconActive : item.icon} size={24} color={on ? 'ink' : 'faint'} />
              {badge ? (
                <View className={`absolute items-center justify-center rounded-full bg-accent ${badge === true ? '-right-1 top-0 h-2.5 w-2.5' : '-right-3 -top-1 h-[18px] min-w-[18px] px-1'}`}>
                  {badge === true ? null : (
                    <Txt v="smallStrong" allowFontScaling={false} style={{ fontSize: 12, lineHeight: 16 }}>
                      {badge}
                    </Txt>
                  )}
                </View>
              ) : null}
            </View>
            <Txt v={on ? 'smallStrong' : 'small'} tone={on ? 'ink' : 'faint'} maxFontSizeMultiplier={1.3} style={{ fontSize: 13, lineHeight: 18 }}>
              {item.label}
            </Txt>
          </Pressable>
        );
      })}
    </View>
  );
}
