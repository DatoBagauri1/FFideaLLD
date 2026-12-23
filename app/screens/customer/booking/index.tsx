import { router } from 'expo-router';
import { View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Section } from '@/components/ui/Group';
import { Screen } from '@/components/ui/Screen';
import { Txt } from '@/components/ui/Txt';
import { SLOT_MAP } from '@/data/slots';
import { VEHICLE_MAP } from '@/data/vehicles';
import { dayLabel, gel } from '@/lib/format';
import { bestOffPeak, predictEta, priceSummary } from '@/lib/logic';
import { STAGE_LABEL } from '@/lib/status';
import { useApp } from '@/store/useAppStore';
import { Estimate } from './Estimate';
import { HistoryLink } from './HistoryLink';
import { ServiceList } from './ServiceList';
import { SlotPicker } from './SlotPicker';
import { SwitchOffer } from './SwitchOffer';
import { VehicleList } from './VehicleList';

export function BookingScreen() {
  const draft = useApp((s) => s.draft);
  const stage = useApp((s) => s.job?.stage);
  const jobVehicleId = useApp((s) => s.job?.vehicleId);
  const setVehicle = useApp((s) => s.setVehicle);
  const toggleService = useApp((s) => s.toggleService);
  const selectSlot = useApp((s) => s.selectSlot);
  const confirmBooking = useApp((s) => s.confirmBooking);
  const clearJob = useApp((s) => s.clearJob);

  if (stage && jobVehicleId) {
    return <ActiveVisit stage={STAGE_LABEL[stage]} finished={stage === 'collected'} vehicleId={jobVehicleId} onBookAgain={clearJob} />;
  }

  const { serviceIds, slotId } = draft;
  const vehicle = VEHICLE_MAP[draft.vehicleId];
  const slot = slotId ? SLOT_MAP[slotId] : null;
  const chosen = serviceIds.length > 0;
  const offPeak = slot?.demand === 'offpeak';
  const price = priceSummary(serviceIds, offPeak);
  const eta = slot && chosen ? predictEta(vehicle, serviceIds, slot) : null;
  const better = slot && chosen && !offPeak ? bestOffPeak(vehicle, serviceIds) : null;

  return (
    <Screen
      title="Book a service"
      lead="Drop your car off and follow the work from your phone."
      footer={
        <View className="flex-row items-center" style={{ gap: 16 }}>
          <View className="flex-1">
            <Txt v="small" tone="muted">
              {price.discount ? `Total, ${gel(price.discount)} off` : 'Total'}
            </Txt>
            <Txt v="title" tabular>
              {gel(price.total)}
            </Txt>
          </View>
          <Button
            title={slot ? `Book ${slot.id}` : chosen ? 'Pick a time' : 'Pick a service'}
            size="lg"
            haptic="success"
            disabled={!eta}
            style={{ minWidth: 150 }}
            onPress={() => {
              confirmBooking();
              router.navigate('/status');
            }}
          />
        </View>
      }
    >
      <Section title="Your car">
        <VehicleList value={vehicle.id} onChange={setVehicle} />
        <HistoryLink vehicleId={vehicle.id} />
      </Section>
      <Section title="What it needs">
        <ServiceList selected={serviceIds} onToggle={toggleService} />
      </Section>
      <Section title="Drop-off time" aside={dayLabel(1)}>
        {chosen ? (
          <SlotPicker vehicle={vehicle} serviceIds={serviceIds} value={slotId} onSelect={selectSlot} />
        ) : (
          <Txt tone="muted">Pick at least one service to see free times.</Txt>
        )}
        {better && slot ? (
          <SwitchOffer
            to={better.id}
            minutesSaved={predictEta(vehicle, serviceIds, slot).total - predictEta(vehicle, serviceIds, better).total}
            moneySaved={priceSummary(serviceIds, true).discount}
            onSwitch={() => selectSlot(better.id)}
          />
        ) : null}
      </Section>
      {eta ? (
        <Section title="When it will be ready">
          <Estimate eta={eta} />
        </Section>
      ) : null}
    </Screen>
  );
}

function ActiveVisit({
  stage,
  finished,
  vehicleId,
  onBookAgain,
}: {
  stage: string;
  finished: boolean;
  vehicleId: string;
  onBookAgain: () => void;
}) {
  return (
    <View className="flex-1 justify-center px-8">
      <Txt v="title" accessibilityRole="header">
        {finished ? 'Your last visit is finished' : 'Your car is with us'}
      </Txt>
      <Txt tone="muted" className="mt-2">
        {finished ? 'You can book the next one whenever you like.' : `Current step: ${stage.toLowerCase()}. You can book again after pickup.`}
      </Txt>
      <Button
        title={finished ? 'Book a new service' : 'See status'}
        style={{ marginTop: 24, alignSelf: 'flex-start' }}
        onPress={finished ? onBookAgain : () => router.navigate('/status')}
      />
      {finished ? (
        <Button
          title="See repair history"
          variant="quiet"
          style={{ marginTop: 8, alignSelf: 'flex-start' }}
          onPress={() => router.push(`/history/${vehicleId}`)}
        />
      ) : null}
    </View>
  );
}
