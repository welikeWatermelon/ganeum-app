import { ScrollView, StyleSheet } from 'react-native';

import { Calendar } from '@/components/Calendar';
import { BackHeader } from '@/components/Header';
import { Screen } from '@/components/Screen';
import { useRecords } from '@/storage/useRecords';
import { SPACE } from '@/theme/theme';

export default function CalendarPage() {
  const records = useRecords();
  return (
    <Screen>
      <BackHeader title="기록 달력" />
      <ScrollView alwaysBounceVertical={false} contentContainerStyle={styles.content}>
        {records && <Calendar records={records} today={todayInKorea()} />}
      </ScrollView>
    </Screen>
  );
}

/** 문제가 한국 자정에 바뀌므로 날짜도 한국 기준으로 맞춘다. */
const todayInKorea = () => new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);

const styles = StyleSheet.create({ content: { paddingTop: 8, paddingHorizontal: SPACE - 1, paddingBottom: 32 } });
