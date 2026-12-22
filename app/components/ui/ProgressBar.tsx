import { useEffect, useState } from 'react';
import { View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { colors, motion, type ColorName } from '@/theme';

/** Slides a full-width bar into place, so only a transform is animated. */
export function ProgressBar({ value, color = 'ink', height = 6, label }: { value: number; color?: ColorName; height?: number; label?: string }) {
  const [width, setWidth] = useState(0);
  const clamped = Math.max(0, Math.min(1, value));
  const shown = useSharedValue(clamped);

  useEffect(() => {
    shown.set(withTiming(clamped, { duration: motion.slow, easing: Easing.out(Easing.cubic) }));
  }, [clamped, shown]);

  const bar = useAnimatedStyle(() => ({ transform: [{ translateX: (shown.get() - 1) * width }] }));
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clamped * 100) }}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={{ height, borderRadius: height / 2, backgroundColor: colors.line, overflow: 'hidden' }}
    >
      {width > 0 ? <Animated.View style={[{ width, height, borderRadius: height / 2, backgroundColor: colors[color] }, bar]} /> : null}
    </View>
  );
}
