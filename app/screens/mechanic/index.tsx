import { router } from 'expo-router';
import { useWindowDimensions, View } from 'react-native';
import { EmptyScreen, Screen } from '@/components/ui/Screen';
import { useApp } from '@/store/useAppStore';
import { CustomerDecision } from './CustomerDecision';
import { InspectionList } from './InspectionList';
import { JobPanel } from './JobPanel';
import { SavedUpdates } from './SavedUpdates';
import { UpNext } from './UpNext';

const TWO_COLUMNS = 760;

export function TabletScreen() {
  const job = useApp((s) => s.job);
  const wide = useWindowDimensions().width >= TWO_COLUMNS;

  if (!job) {
    return (
      <EmptyScreen
        title="No car in this bay"
        body="A booking made in the customer app shows up here straight away."
        action="Book as a customer"
        onAction={() => router.replace('/booking')}
      />
    );
  }

  return (
    <Screen title={`Bay ${job.bayId}`} lead={`${job.mechanic}, ${job.zone === 'express' ? 'express' : 'complex'} zone`}>
      <View className={wide ? 'flex-row' : ''} style={{ columnGap: 32 }}>
        <View className={wide ? 'flex-1' : ''}>
          <JobPanel job={job} />
          <CustomerDecision job={job} />
          {wide ? <UpNext /> : null}
        </View>
        <View className={wide ? 'flex-1' : ''}>
          <InspectionList job={job} />
          <SavedUpdates />
          {wide ? null : <UpNext />}
        </View>
      </View>
    </Screen>
  );
}
