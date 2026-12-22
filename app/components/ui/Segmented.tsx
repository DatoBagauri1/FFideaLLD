import { Pressable, View } from 'react-native';
import { haptic } from '@/lib/haptics';
import { Txt } from './Txt';

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} className="flex-row rounded-md bg-sunken p-1">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="radio"
            accessibilityLabel={o.label}
            accessibilityState={{ checked: on }}
            aria-checked={on}
            onPress={() => {
              if (on) return;
              haptic.select();
              onChange(o.value);
            }}
            className={`min-h-[44px] flex-1 items-center justify-center rounded-sm px-2 ${on ? 'bg-surface' : ''}`}
          >
            <Txt v="smallStrong" tone={on ? 'ink' : 'muted'} maxFontSizeMultiplier={1.4}>
              {o.label}
            </Txt>
          </Pressable>
        );
      })}
    </View>
  );
}
