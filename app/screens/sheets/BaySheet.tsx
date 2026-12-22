import { View } from 'react-native';
import { SheetFrame } from '@/components/shell/SheetFrame';
import { Fact, Group } from '@/components/ui/Group';
import { Plate } from '@/components/ui/Plate';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Notice, Status } from '@/components/ui/Status';
import { Txt } from '@/components/ui/Txt';
import { BAY_STATUS } from '@/lib/status';
import { useApp } from '@/store/useAppStore';

export function BaySheet({ bayId }: { bayId: number }) {
  const bay = useApp((s) => s.bays.find((b) => b.id === bayId));
  if (!bay) {
    return (
      <SheetFrame title="Bay not found">
        <Txt tone="muted">There is no bay with that number.</Txt>
      </SheetFrame>
    );
  }

  const zone = bay.zone === 'express' ? 'Express' : 'Complex';
  return (
    <SheetFrame title={`Bay ${bay.id}`}>
      <Status {...BAY_STATUS[bay.status]} />
      {bay.status === 'idle' ? (
        <Txt tone="muted" className="mt-3">
          {zone} bay, ready for the next car.
        </Txt>
      ) : (
        <View className="mt-4" style={{ gap: 16 }}>
          {bay.plate ? <Plate value={bay.plate} size="lg" /> : null}
          <View>
            <View className="mb-2 flex-row justify-between">
              <Txt v="small" tone="muted">
                Work done
              </Txt>
              <Txt v="smallStrong" tabular>
                {Math.round(bay.progress * 100)}%
              </Txt>
            </View>
            <ProgressBar value={bay.progress} height={8} label="Work done" />
          </View>
          <Group>
            <Fact label="Car" value={bay.car ?? 'Unknown'} />
            <Fact label="Job" value={bay.service ?? 'Unknown'} />
            <Fact label="Mechanic" value={bay.mechanic ?? 'Unassigned'} />
            <Fact label="Zone" value={zone} />
          </Group>
          {bay.isCustomer ? <Notice icon="account">This is the car from the customer app.</Notice> : null}
        </View>
      )}
    </SheetFrame>
  );
}
