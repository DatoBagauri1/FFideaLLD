import { View } from 'react-native';
import { Txt } from '@/components/ui/Txt';

/** First column is the row name, the rest are right-aligned figures. */
export function Table({ head, rows, strong = [] }: { head: string[]; rows: string[][]; strong?: string[] }) {
  return (
    <View className="rounded-lg bg-surface px-4 py-1">
      <View className="flex-row border-b border-ink py-2.5">
        {head.map((h, i) => (
          <Txt key={i} v="smallStrong" className={i ? 'flex-1 text-right' : 'flex-[1.3]'}>
            {h}
          </Txt>
        ))}
      </View>
      {rows.map(([name, ...cells], r) => {
        const v = strong.includes(name) ? 'smallStrong' : 'small';
        return (
          <View key={name} className={`flex-row py-2.5 ${r < rows.length - 1 ? 'border-b border-line' : ''}`}>
            <Txt v={v} className="flex-[1.3]">
              {name}
            </Txt>
            {cells.map((c, i) => (
              <Txt key={i} v={v} tabular tone={c.startsWith('−') ? 'stop' : 'ink'} className="flex-1 text-right">
                {c}
              </Txt>
            ))}
          </View>
        );
      })}
    </View>
  );
}
