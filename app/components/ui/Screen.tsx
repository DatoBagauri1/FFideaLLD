import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { Button } from './Button';
import { Txt } from './Txt';

/** Every scrolling screen: one side margin, one title style, content from the top. */
export function Screen({ title, lead, children, footer }: { title: string; lead?: string; children: ReactNode; footer?: ReactNode }) {
  return (
    <View className="flex-1 bg-ground">
      <ScrollView className="flex-1" contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 20, paddingBottom: 40 }}>
        <Txt v="title" accessibilityRole="header">
          {title}
        </Txt>
        {lead ? (
          <Txt tone="muted" className="mt-1">
            {lead}
          </Txt>
        ) : null}
        {children}
      </ScrollView>
      {footer ? <View className="border-t border-line bg-surface px-5 py-3">{footer}</View> : null}
    </View>
  );
}

/** A screen with nothing to show yet: says what will be here and how to get it. */
export function EmptyScreen({ title, body, action, onAction }: { title: string; body: string; action: string; onAction: () => void }) {
  return (
    <View className="flex-1 justify-center bg-ground px-8">
      <Txt v="title" accessibilityRole="header">
        {title}
      </Txt>
      <Txt tone="muted" className="mt-2">
        {body}
      </Txt>
      <Button title={action} onPress={onAction} style={{ marginTop: 24, alignSelf: 'flex-start' }} />
    </View>
  );
}
