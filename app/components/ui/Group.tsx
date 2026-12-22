import { Children, type ReactNode } from 'react';
import { Pressable, View, type AccessibilityRole, type AccessibilityState } from 'react-native';
import { haptic } from '@/lib/haptics';
import { Txt } from './Txt';

/** A titled block of a screen. The title sits on the ground, the content decides its own surface. */
export function Section({ title, aside, children }: { title: string; aside?: string; children: ReactNode }) {
  return (
    <View className="mt-8">
      <View className="mb-3 flex-row items-baseline justify-between" style={{ gap: 12 }}>
        <Txt v="heading" accessibilityRole="header" className="shrink">
          {title}
        </Txt>
        {aside ? (
          <Txt v="small" tone="muted" tabular>
            {aside}
          </Txt>
        ) : null}
      </View>
      {children}
    </View>
  );
}

/** Rows that belong together: one surface, hairlines between, no box per row. */
export function Group({ children }: { children: ReactNode }) {
  const rows = Children.toArray(children);
  return (
    <View className="overflow-hidden rounded-lg bg-surface" style={{ borderCurve: 'continuous' }}>
      {rows.map((row, i) => (
        <View key={i}>
          {i > 0 ? <View className="ml-4 h-px bg-line" /> : null}
          {row}
        </View>
      ))}
    </View>
  );
}

/** A plain surface for content that is not rows, such as a chart. */
export function Panel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <View className={`rounded-lg bg-surface p-4 ${className}`} style={{ borderCurve: 'continuous' }}>
      {children}
    </View>
  );
}

export function Row({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <View className={`min-h-[52px] flex-row items-center px-4 py-3 ${className}`} style={{ gap: 12 }}>
      {children}
    </View>
  );
}

/** A row that does something. It highlights when pressed rather than shrinking. */
export function PressRow({
  children,
  onPress,
  label,
  role = 'button',
  state,
  disabled = false,
}: {
  children: ReactNode;
  onPress: () => void;
  label: string;
  role?: AccessibilityRole;
  state?: AccessibilityState;
  disabled?: boolean;
}) {
  const picks = role === 'radio' || role === 'checkbox';
  return (
    <Pressable
      accessibilityRole={role}
      accessibilityLabel={label}
      accessibilityState={{ ...state, disabled }}
      aria-checked={picks ? !!state?.checked : undefined}
      disabled={disabled}
      onPress={() => {
        if (picks) haptic.select();
        onPress();
      }}
    >
      {({ pressed }) => <Row className={pressed ? 'bg-sunken' : ''}>{children}</Row>}
    </Pressable>
  );
}

/** Label on the left, value on the right. */
export function Fact({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <Row>
      <View className="flex-1">
        <Txt tone="muted">{label}</Txt>
        {note ? (
          <Txt v="small" tone="faint">
            {note}
          </Txt>
        ) : null}
      </View>
      <Txt v="label" tabular className="shrink text-right">
        {value}
      </Txt>
    </Row>
  );
}
