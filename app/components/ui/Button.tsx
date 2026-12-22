import { ActivityIndicator, Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import { haptic, type HapticKind } from '@/lib/haptics';
import type { IconName } from '@/lib/status';
import { colors, type ColorName } from '@/theme';
import { Icon } from './Icon';
import { Txt, type TxtTone } from './Txt';

const VARIANTS = {
  /** The one thing to do on this screen. */
  primary: { box: 'bg-accent', tone: 'ink' },
  secondary: { box: 'bg-ink', tone: 'inverse' },
  quiet: { box: 'bg-sunken', tone: 'ink' },
} as const satisfies Record<string, { box: string; tone: TxtTone & ColorName }>;

const SIZES = { md: 'min-h-[48px] px-4', lg: 'min-h-[56px] px-5' } as const;

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  disabled = false,
  loading = false,
  haptic: kind,
  style,
}: {
  title: string;
  onPress?: () => void;
  variant?: keyof typeof VARIANTS;
  size?: keyof typeof SIZES;
  icon?: IconName;
  disabled?: boolean;
  loading?: boolean;
  /** Only for actions with a consequence. Plain navigation stays silent. */
  haptic?: HapticKind;
  style?: StyleProp<ViewStyle>;
}) {
  const v = VARIANTS[variant];
  const off = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: off, busy: loading }}
      disabled={off}
      onPress={() => {
        if (kind) haptic[kind]();
        onPress?.();
      }}
      style={style}
    >
      {({ pressed }) => (
        <View
          className={`flex-row items-center justify-center rounded-md ${SIZES[size]} ${disabled ? 'bg-sunken' : v.box}`}
          style={{ gap: 8, opacity: pressed ? 0.75 : 1, borderCurve: 'continuous' }}
        >
          {loading ? (
            <ActivityIndicator color={colors[v.tone]} />
          ) : (
            <>
              {icon ? <Icon name={icon} color={disabled ? 'faint' : v.tone} /> : null}
              <Txt v="label" tone={disabled ? 'faint' : v.tone} className="shrink text-center" maxFontSizeMultiplier={1.5}>
                {title}
              </Txt>
            </>
          )}
        </View>
      )}
    </Pressable>
  );
}
