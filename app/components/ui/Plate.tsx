import { Text, View } from 'react-native';
import { colors, fonts } from '@/theme';

const SIZES = {
  sm: { height: 24, font: 13, band: 9, code: 0, radius: 4, border: 1, pad: 6 },
  lg: { height: 44, font: 25, band: 22, code: 10, radius: 6, border: 2, pad: 10 },
} as const;

/**
 * The car's number plate, drawn as a Georgian plate. It is how the workshop tells cars apart, so it
 * is how the app does too: the same plate appears on every screen that is about that car.
 */
export function Plate({ value, size = 'sm' }: { value: string; size?: keyof typeof SIZES }) {
  const s = SIZES[size];
  return (
    <View
      accessible
      accessibilityLabel={`Number plate ${value}`}
      style={{
        height: s.height,
        // Small plates sit at the end of a row, large ones stand on their own line.
        alignSelf: size === 'sm' ? 'center' : 'flex-start',
        flexDirection: 'row',
        borderRadius: s.radius,
        borderWidth: s.border,
        borderColor: colors.ink,
        backgroundColor: colors.surface,
        overflow: 'hidden',
      }}
    >
      <View style={{ width: s.band, backgroundColor: colors.info, justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 2 }}>
        {s.code ? (
          <Text allowFontScaling={false} style={{ fontFamily: fonts.bold, fontSize: s.code, lineHeight: s.code + 3, color: colors.inverse }}>
            GE
          </Text>
        ) : null}
      </View>
      <View style={{ justifyContent: 'center', paddingHorizontal: s.pad }}>
        {/* A picture of an object, so its lettering does not scale. Screen readers get the label. */}
        <Text allowFontScaling={false} style={{ fontFamily: fonts.bold, fontSize: s.font, lineHeight: s.font * 1.25, letterSpacing: s.font * 0.04, color: colors.ink }}>
          {value}
        </Text>
      </View>
    </View>
  );
}
