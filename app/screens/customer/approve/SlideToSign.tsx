import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { Icon } from '@/components/ui/Icon';
import { Txt } from '@/components/ui/Txt';
import { haptic } from '@/lib/haptics';
import { colors, spring } from '@/theme';

const KNOB = 52;
const PAD = 4;
/** How far along the track counts as a signature. */
const COMMIT = 0.82;

/**
 * Signing takes a deliberate drag, so a quote is never signed by a stray tap. Screen readers and
 * keyboards, which cannot drag, get the same thing as a single activate action.
 */
export function SlideToSign({ label, disabled = false, onConfirm }: { label: string; disabled?: boolean; onConfirm: () => void }) {
  const [width, setWidth] = useState(0);
  const x = useSharedValue(0);
  const max = useSharedValue(0);

  useEffect(() => {
    max.set(Math.max(0, width - KNOB - PAD * 2));
  }, [width, max]);

  const confirm = () => {
    haptic.success();
    onConfirm();
  };

  const pan = usePanGesture({
    enabled: !disabled,
    activeOffsetX: [-6, 6],
    onUpdate: (e) => {
      'worklet';
      x.set(Math.min(Math.max(0, e.translationX), max.get()));
    },
    onDeactivate: () => {
      'worklet';
      const end = max.get();
      const signed = end > 0 && x.get() > end * COMMIT;
      x.set(withSpring(signed ? end : 0, spring));
      if (signed) scheduleOnRN(confirm);
    },
  });

  const knob = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));
  const text = useAnimatedStyle(() => ({
    opacity: max.get() > 0 ? interpolate(x.get(), [0, max.get() * 0.6], [1, 0], 'clamp') : 1,
  }));

  return (
    <View
      accessible
      focusable={!disabled}
      tabIndex={disabled ? -1 : 0}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      accessibilityActions={[{ name: 'activate', label: 'Sign the quote' }]}
      onAccessibilityAction={() => {
        if (!disabled) confirm();
      }}
      onKeyDown={(e) => {
        if (!disabled && e.nativeEvent.key === 'Enter') confirm();
      }}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      className={`justify-center overflow-hidden rounded-lg ${disabled ? 'bg-sunken' : 'bg-ink'}`}
      style={{ height: KNOB + PAD * 2 }}
    >
      <Animated.View style={[{ alignItems: 'center', paddingHorizontal: disabled ? PAD : KNOB + PAD * 2 }, text]}>
        <Txt v="label" tone={disabled ? 'faint' : 'inverse'} maxFontSizeMultiplier={1.4}>
          {label}
        </Txt>
      </Animated.View>
      {disabled ? null : (
        <GestureDetector gesture={pan}>
          <Animated.View
            style={[
              { position: 'absolute', left: PAD, width: KNOB, height: KNOB, borderRadius: 10, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
              knob,
            ]}
          >
            <Icon name="arrow-right" size={26} />
          </Animated.View>
        </GestureDetector>
      )}
    </View>
  );
}
