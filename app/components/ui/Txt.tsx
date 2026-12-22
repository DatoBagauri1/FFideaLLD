import { Text, type TextProps } from 'react-native';
import type { ColorName } from '@/theme';

/**
 * Typography. A variant sets family and size, a tone sets colour, so className never has to
 * fight either. Numbers that change in place use tabular figures.
 */
const VARIANTS = {
  hero: 'font-bold text-[44px] leading-[50px] tracking-[-1px]',
  title: 'font-bold text-[28px] leading-[34px] tracking-[-0.4px]',
  heading: 'font-bold text-[19px] leading-[25px]',
  label: 'font-semibold text-[16px] leading-[22px]',
  body: 'font-regular text-[16px] leading-[23px]',
  small: 'font-regular text-[14px] leading-[20px]',
  smallStrong: 'font-semibold text-[14px] leading-[20px]',
} as const;

const TONES = {
  ink: 'text-ink',
  muted: 'text-muted',
  faint: 'text-faint',
  inverse: 'text-inverse',
  rust: 'text-rust',
  go: 'text-go',
  wait: 'text-wait',
  stop: 'text-stop',
  info: 'text-info',
  check: 'text-check',
} as const satisfies Partial<Record<ColorName, string>>;

export type TxtVariant = keyof typeof VARIANTS;
export type TxtTone = keyof typeof TONES;

export function Txt({
  v = 'body',
  tone = 'ink',
  tabular,
  className = '',
  style,
  ...rest
}: TextProps & { v?: TxtVariant; tone?: TxtTone; tabular?: boolean; className?: string }) {
  return (
    <Text
      className={`${VARIANTS[v]} ${TONES[tone]} ${className}`}
      style={[tabular ? { fontVariant: ['tabular-nums'] } : null, style]}
      {...rest}
    />
  );
}
