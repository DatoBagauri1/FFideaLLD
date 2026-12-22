import { Switch, View } from 'react-native';
import { haptic } from '@/lib/haptics';
import { colors } from '@/theme';
import { Row } from './Group';
import { Txt } from './Txt';

/** A setting with the platform's own switch. */
export function ToggleRow({ label, note, value, onChange }: { label: string; note?: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <Row>
      <View className="flex-1">
        <Txt v="label">{label}</Txt>
        {note ? (
          <Txt v="small" tone="muted">
            {note}
          </Txt>
        ) : null}
      </View>
      <Switch
        accessibilityLabel={label}
        value={value}
        onValueChange={(v) => {
          haptic.select();
          onChange(v);
        }}
        trackColor={{ false: colors.line, true: colors.go }}
        thumbColor={colors.surface}
        ios_backgroundColor={colors.line}
        // react-native-web only: its default "on" thumb is teal.
        {...{ activeThumbColor: colors.surface }}
      />
    </Row>
  );
}
