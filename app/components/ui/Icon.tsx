import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { IconName } from '@/lib/status';
import { colors, type ColorName } from '@/theme';

/** The app's only icon family. Decorative by default: the words beside it carry the meaning. */
export function Icon({ name, size = 20, color = 'ink' }: { name: IconName; size?: number; color?: ColorName }) {
  return (
    <MaterialCommunityIcons
      name={name}
      size={size}
      color={colors[color]}
      accessibilityElementsHidden
      importantForAccessibility="no"
    />
  );
}
