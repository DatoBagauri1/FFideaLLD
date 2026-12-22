import tokens from './tokens.json';

/**
 * Design tokens. tokens.json is the only place values are defined: tailwind.config.js reads the
 * same file, so `bg-ground` and `colors.ground` can never drift apart.
 */
export const colors = tokens.colors;
export const radius = tokens.radius;

export type ColorName = keyof typeof colors;

/** One file per weight, so weight is chosen by family name and never by fontWeight. */
export const fonts = {
  regular: 'Overpass_400Regular',
  semibold: 'Overpass_600SemiBold',
  bold: 'Overpass_700Bold',
} as const;

/** Floating layers only. Everything else is separated by background, not shadow. */
export const shadows = {
  overlay: '0 8px 24px rgba(29, 29, 29, 0.18)',
} as const;

export const motion = { fast: 150, base: 250, slow: 400 } as const;

/** Snap without wobble, for direct manipulation. */
export const spring = { damping: 26, stiffness: 260, mass: 0.8 } as const;

/** Widest a customer screen, and a workshop screen, may grow on web and tablets. */
export const maxWidth = { customer: 520, workshop: 1120 } as const;
