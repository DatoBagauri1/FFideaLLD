import { Pressable, View } from 'react-native';
import { Txt } from '@/components/ui/Txt';
import { SLOTS } from '@/data/slots';
import { haptic } from '@/lib/haptics';
import { slotFits } from '@/lib/logic';
import type { ServiceId, TimeSlot, Vehicle } from '@/types';

const MORNING = SLOTS.filter((s) => s.demand !== 'offpeak');
const AFTERNOON = SLOTS.filter((s) => s.demand === 'offpeak');

interface PickerProps {
  vehicle: Vehicle;
  serviceIds: ServiceId[];
  value: string | null;
  onSelect: (id: string) => void;
}

export function SlotPicker(props: PickerProps) {
  return (
    <View style={{ gap: 20 }}>
      <SlotRow title="Morning" note="Busy, expect a queue" slots={MORNING} {...props} />
      <SlotRow title="Afternoon" note="10% off, no queue" slots={AFTERNOON} {...props} />
    </View>
  );
}

function SlotRow({ title, note, slots, vehicle, serviceIds, value, onSelect }: PickerProps & { title: string; note: string; slots: TimeSlot[] }) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={`${title} times`}>
      <View className="mb-2 flex-row justify-between">
        <Txt v="smallStrong">{title}</Txt>
        <Txt v="small" tone="muted">
          {note}
        </Txt>
      </View>
      <View className="flex-row flex-wrap" style={{ margin: -4 }}>
        {slots.map((slot) => {
          const full = slot.capacityLeft === 0;
          const tooLate = !full && !slotFits(vehicle, serviceIds, slot);
          return (
            <SlotButton
              key={slot.id}
              time={slot.id}
              reason={full ? 'Full' : tooLate ? 'Too late' : undefined}
              selected={slot.id === value}
              onPress={() => onSelect(slot.id)}
            />
          );
        })}
      </View>
    </View>
  );
}

function SlotButton({ time, reason, selected, onPress }: { time: string; reason?: string; selected: boolean; onPress: () => void }) {
  return (
    <View className="w-1/4 p-1">
      <Pressable
        accessibilityRole="radio"
        accessibilityLabel={reason ? `${time}, ${reason}` : time}
        accessibilityState={{ checked: selected, disabled: !!reason }}
        aria-checked={selected}
        disabled={!!reason}
        onPress={() => {
          haptic.select();
          onPress();
        }}
        className={`min-h-[52px] items-center justify-center rounded-md ${selected ? 'bg-ink' : reason ? 'bg-sunken' : 'bg-surface active:bg-sunken'}`}
      >
        <Txt v="label" tabular tone={selected ? 'inverse' : reason ? 'faint' : 'ink'}>
          {time}
        </Txt>
        {reason ? (
          <Txt v="small" tone="faint" style={{ fontSize: 12, lineHeight: 15 }}>
            {reason}
          </Txt>
        ) : null}
      </Pressable>
    </View>
  );
}
