import { router } from 'expo-router';
import { View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { EmptyScreen, Screen } from '@/components/ui/Screen';
import { Notice } from '@/components/ui/Status';
import { priceSummary } from '@/lib/logic';
import { useApp } from '@/store/useAppStore';
import type { Job } from '@/types';
import { Checkout } from './Checkout';
import { PickupPass } from './PickupPass';
import { Rating } from './Rating';
import { Receipt } from './Receipt';

export function PaymentScreen() {
  const job = useApp((s) => s.job);
  if (!job) {
    return (
      <EmptyScreen
        title="Nothing to pay"
        body="After your visit you pay here and get a code that opens the key locker."
        action="Book a service"
        onAction={() => router.navigate('/booking')}
      />
    );
  }
  if (!job.signedAt) return <BeforeQuote job={job} />;
  if (!job.paid) return <Due job={job} />;
  return <Paid job={job} />;
}

function BeforeQuote({ job }: { job: Job }) {
  const waiting = job.stage === 'awaiting';
  return (
    <Screen title="Payment" lead="You can pay once you have signed the quote.">
      <Receipt job={job} title="So far" />
      <View className="mt-6">
        {waiting ? (
          <Button title="Go to the quote" size="lg" onPress={() => router.navigate('/approve')} />
        ) : (
          <Notice icon="information-outline">The quote is ready when the inspection is finished.</Notice>
        )}
      </View>
    </Screen>
  );
}

function Due({ job }: { job: Job }) {
  const { total } = priceSummary(job.serviceIds, job.offPeak, job.decisions);
  const ready = job.stage === 'ready';
  return (
    <Screen title="Payment" lead={ready ? 'Pay to get your pickup code.' : 'Pay now and your code will be waiting when the car is ready.'}>
      <Receipt job={job} title="Your bill" />
      <Checkout total={total} />
    </Screen>
  );
}

function Paid({ job }: { job: Job }) {
  const collectCar = useApp((s) => s.collectCar);
  if (job.stage === 'collected') {
    return (
      <Screen title="Thanks for your visit" lead={`Paid by ${job.paymentMethod}.`}>
        <Rating job={job} />
        <Receipt job={job} title="Receipt" />
      </Screen>
    );
  }
  const ready = job.stage === 'ready';
  return (
    <Screen title={ready ? 'Collect your car' : 'Paid'} lead={ready ? 'Scan the code at the key locker in Lane B.' : 'Your code starts working when the car passes its final check.'}>
      <PickupPass job={job} active={ready} />
      {ready ? <Button title="Simulate scan at locker" variant="quiet" haptic="success" style={{ marginTop: 12 }} onPress={collectCar} /> : null}
      <Receipt job={job} title="Receipt" />
    </Screen>
  );
}
