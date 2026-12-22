import { View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { Plate } from '@/components/ui/Plate';
import { Status } from '@/components/ui/Status';
import { Txt } from '@/components/ui/Txt';
import { VEHICLE_MAP } from '@/data/vehicles';
import { colors } from '@/theme';
import type { Job } from '@/types';

export function PickupPass({ job, active }: { job: Job; active: boolean }) {
  const car = VEHICLE_MAP[job.vehicleId];
  return (
    <View className="mt-5 items-center rounded-lg bg-surface p-5">
      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel={active ? 'Pickup code for locker B-07' : 'Pickup code, not active yet'}
        style={{ opacity: active ? 1 : 0.15 }}
      >
        <QRCode value={`MOTIONCARE|${job.id}|LOCKER-B07|${car.plate}`} size={200} color={colors.ink} backgroundColor={colors.surface} />
      </View>
      <View className="mt-4">
        {active ? <Status label="Code is active" icon="check-circle" color="go" /> : <Status label="Not active yet" icon="clock-outline" color="wait" />}
      </View>
      <View className="mt-5 w-full flex-row items-end justify-between border-t border-line pt-4">
        <View>
          <Txt v="small" tone="muted">
            Key locker
          </Txt>
          <Txt v="title">B-07</Txt>
        </View>
        <Plate value={car.plate} size="lg" />
      </View>
    </View>
  );
}
