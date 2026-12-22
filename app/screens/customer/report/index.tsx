import { router, useIsFocused } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { FlatList, View, type ListViewToken } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Group, PressRow, Section } from '@/components/ui/Group';
import { Icon } from '@/components/ui/Icon';
import { EmptyScreen, Screen } from '@/components/ui/Screen';
import { Notice } from '@/components/ui/Status';
import { Txt } from '@/components/ui/Txt';
import { FINDINGS } from '@/data/findings';
import { SEVERITY } from '@/lib/status';
import { useApp } from '@/store/useAppStore';
import type { Finding, Job } from '@/types';
import { FindingPage } from './FindingPage';

const VIEWABLE = { itemVisiblePercentThreshold: 60 };

export function ReportScreen() {
  const job = useApp((s) => s.job);
  const markSeen = useApp((s) => s.markFindingsSeen);
  const focused = useIsFocused();
  const delivered = job?.deliveredIds.length ?? 0;

  useEffect(() => {
    if (focused) markSeen();
  }, [focused, delivered, markSeen]);

  if (!job) {
    return (
      <EmptyScreen
        title="No inspection yet"
        body="Every visit includes an inspection. You see the same photos and videos as the mechanic."
        action="Book a service"
        onAction={() => router.navigate('/booking')}
      />
    );
  }
  return <Report job={job} />;
}

function Report({ job }: { job: Job }) {
  const online = useApp((s) => s.online);
  const [width, setWidth] = useState(0);
  const [index, setIndex] = useState(0);
  const list = useRef<FlatList<Finding>>(null);
  // FINDINGS runs from most to least urgent; results can arrive in any order.
  const findings = FINDINGS.filter((f) => job.deliveredIds.includes(f.id));
  const complete = findings.length === FINDINGS.length;

  const onViewable = useCallback(({ viewableItems }: { viewableItems: ListViewToken[] }) => {
    const first = viewableItems[0]?.index;
    if (typeof first === 'number') setIndex(first);
  }, []);

  const lead = complete
    ? `${job.mechanic} checked ${FINDINGS.length} areas in bay ${job.bayId}.`
    : job.stage === 'checkin'
      ? `The inspection starts when your car reaches bay ${job.bayId}.`
      : online
        ? `${job.mechanic} is still working. New results appear here.`
        : 'The workshop tablet is offline. Results will arrive when it reconnects.';

  return (
    <Screen title="Inspection report" lead={lead}>
      {findings.length ? (
        <View className="-mx-5 mt-5" onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
          {width ? (
            <FlatList
              ref={list}
              horizontal
              pagingEnabled
              data={findings}
              keyExtractor={(f) => f.id}
              showsHorizontalScrollIndicator={false}
              getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
              viewabilityConfig={VIEWABLE}
              onViewableItemsChanged={onViewable}
              renderItem={({ item }) => <FindingPage finding={item} width={width} />}
            />
          ) : null}
        </View>
      ) : null}

      <Section title="All areas" aside={`${findings.length} of ${FINDINGS.length}`}>
        <Group>
          {FINDINGS.map((f) => {
            const at = findings.indexOf(f);
            const ready = at >= 0;
            const look = SEVERITY[f.severity];
            return (
              <PressRow
                key={f.id}
                disabled={!ready}
                state={{ selected: ready && at === index }}
                label={ready ? `${f.title}, ${look.label}` : `${f.title}, not checked yet`}
                onPress={() => list.current?.scrollToOffset({ offset: at * width, animated: true })}
              >
                <Icon name={ready ? look.icon : 'circle-outline'} color={ready ? look.color : 'faint'} />
                <Txt className="flex-1" v={ready && at === index ? 'label' : 'body'} tone={ready ? 'ink' : 'faint'}>
                  {f.title}
                </Txt>
                <Txt v="small" tone="muted" tabular>
                  {ready ? f.measurement : 'Not checked yet'}
                </Txt>
              </PressRow>
            );
          })}
        </Group>
      </Section>

      <View className="mt-6">
        {job.stage === 'awaiting' ? (
          <Button title="Decide on repairs" size="lg" onPress={() => router.navigate('/approve')} />
        ) : job.signedAt ? (
          <Button title="See what you approved" variant="quiet" onPress={() => router.navigate('/approve')} />
        ) : (
          <Notice icon="lock-outline">You get prices once the inspection is finished. We do no extra work without your approval.</Notice>
        )}
      </View>
    </Screen>
  );
}
