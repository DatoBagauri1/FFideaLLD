import { router } from 'expo-router';
import { View } from 'react-native';
import { SheetFrame } from '@/components/shell/SheetFrame';
import { closeSheet } from '@/components/shell/SheetHeader';
import { Button } from '@/components/ui/Button';
import { Fact, Group, Row, Section } from '@/components/ui/Group';
import { Plate } from '@/components/ui/Plate';
import { Notice } from '@/components/ui/Status';
import { Txt } from '@/components/ui/Txt';
import { VEHICLE_MAP } from '@/data/vehicles';
import { dayDate, gel, num, partsAndLabour } from '@/lib/format';
import { visitTotal } from '@/lib/history';
import { useCarHistory } from '@/lib/hooks';
import { SEVERITY } from '@/lib/status';
import { useApp } from '@/store/useAppStore';
import type { AdvisedItem, PastVisit } from '@/types';

/** Every visit one car has had with us: what was done, what it cost, and what was advised but left. */
export function HistorySheet({ vehicleId }: { vehicleId: string }) {
  const car = VEHICLE_MAP[vehicleId];
  const { visits, spent } = useCarHistory(vehicleId);
  const inWorkshop = useApp((s) => s.job?.vehicleId === vehicleId && s.job.stage !== 'collected');
  const canBook = useApp((s) => !s.job);
  const setVehicle = useApp((s) => s.setVehicle);

  if (!car) {
    return (
      <SheetFrame title="Car not found">
        <Txt tone="muted">There is no car like that in your garage.</Txt>
      </SheetFrame>
    );
  }

  return (
    <SheetFrame title="Repair history">
      <View className="flex-row items-center" style={{ gap: 12 }}>
        <Plate value={car.plate} size="lg" />
        <Txt tone="muted" className="flex-1">
          {car.make} {car.model}, {car.year}
        </Txt>
      </View>
      {visits.length ? (
        <Txt tone="muted" tabular className="mt-3">
          {visits.length === 1 ? '1 visit' : `${visits.length} visits`} with us, {gel(spent)} in total.
        </Txt>
      ) : null}
      {inWorkshop ? (
        <View className="mt-4">
          <Notice icon="information-outline">Today&apos;s visit is added here when you collect the car.</Notice>
        </View>
      ) : null}

      {visits.length ? (
        visits.map((v) => <Visit key={v.id} visit={v} />)
      ) : (
        <View className="mt-8">
          <Txt v="heading" accessibilityRole="header">
            No repairs yet
          </Txt>
          <Txt tone="muted" className="mt-1">
            After its first visit with us, you will find here the work done, what it cost and anything the mechanic advised.
          </Txt>
          {canBook ? (
            <Button
              title="Book its first service"
              style={{ marginTop: 20, alignSelf: 'flex-start' }}
              onPress={() => {
                setVehicle(vehicleId);
                closeSheet();
                router.navigate('/booking');
              }}
            />
          ) : null}
        </View>
      )}
    </SheetFrame>
  );
}

function Visit({ visit }: { visit: PastVisit }) {
  return (
    <Section title={dayDate(visit.date)} aside={`${num(visit.mileageKm)} km`}>
      <Group>
        {visit.lines.map((l, i) => (
          <Fact key={i} label={l.title} note={partsAndLabour(l.parts, l.labor)} value={gel(l.parts + l.labor)} />
        ))}
        {visit.discount ? <Fact label="Afternoon discount" value={gel(-visit.discount)} /> : null}
        <Row>
          <View className="flex-1">
            <Txt v="label">Total</Txt>
            <Txt v="small" tone="muted">
              Work by {visit.mechanic}
            </Txt>
          </View>
          <Txt v="label" tabular>
            {gel(visitTotal(visit))}
          </Txt>
        </Row>
      </Group>
      {visit.advised.length ? <Advised items={visit.advised} /> : null}
    </Section>
  );
}

/** Advice the customer did not take, so the next booking can pick it up. */
function Advised({ items }: { items: AdvisedItem[] }) {
  const look = SEVERITY[items.some((a) => a.severity === 'critical') ? 'critical' : 'recommended'];
  const list = items.map((a) => a.title.charAt(0).toLowerCase() + a.title.slice(1)).join(', ');
  return (
    <View className="mt-3">
      <Notice icon={look.icon} color={look.color}>
        Advised, not done: {list}.
      </Notice>
    </View>
  );
}
