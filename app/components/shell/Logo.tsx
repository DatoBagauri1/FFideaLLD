import Svg, { Path, Rect } from 'react-native-svg';
import { colors } from '@/theme';

/** Hex nut and check mark. */
export function Logo({ size = 30 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <Rect width="40" height="40" rx="9" fill={colors.accent} />
      <Path d="M20 7.5 L31 13.75 V26.25 L20 32.5 L9 26.25 V13.75 Z" fill="none" stroke={colors.ink} strokeWidth="2.8" strokeLinejoin="round" />
      <Path d="M14.6 20.4 L18.4 24.2 L25.6 16.6" fill="none" stroke={colors.ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
