import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { formatLeft } from '@/copy';
import type { DayRecord } from '@/game/record';
import { ReminderOffer } from '@/reminder/ReminderOffer';
import { currentStreak } from '@/game/stats';
import { useRecords } from '@/storage/useRecords';
import { SPACE, useSizes } from '@/theme/theme';
import { Button } from '@/components/Button';
import { Calendar } from '@/components/Calendar';
import { catFor } from '@/cats/cats';
import { CatDrawing } from '@/components/CatDrawing';
import { HandTxt, Txt } from '@/components/Txt';

type Props = { record: DayRecord; nextPuzzleAt: string; onResult: () => void; onNewDay: () => void };

/** 오늘 문제를 다 푼 사람의 홈. 다음 단어까지 남은 시간과 지금까지의 기록을 보여준다. */
export function HomeView({ record, nextPuzzleAt, onResult, onNewDay }: Props) {
  const { homeCat } = useSizes();
  const records = useRecords(record);
  const streak = currentStreak(records ?? [], record.puzzleNo);
  const [now, setNow] = useState(() => Date.now());
  const left = Date.parse(nextPuzzleAt) - now;

  useEffect(() => {
    // 1초마다 서버를 부르지 않도록, 자정이 되면 한 번만 새 문제를 연다
    const wait = Date.parse(nextPuzzleAt) - Date.now() + 1000;
    const midnight = wait > 0 && wait < DAY ? setTimeout(onNewDay, wait) : undefined;
    const clock = setInterval(() => setNow(Date.now()), 1000);
    return () => {
      clearTimeout(midnight);
      clearInterval(clock);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- onNewDay는 그릴 때마다 새로 만들어진다
  }, [nextPuzzleAt]);

  return (
    <ScrollView alwaysBounceVertical={false} showsVerticalScrollIndicator={false} contentContainerStyle={styles.home}>
      <CatDrawing cat={catFor(record)} percent={100} size={homeCat} duration={0} named />
      <Txt size={24} line={34} weight={600} center accessibilityRole="header" style={styles.title}>오늘은 다 그렸어요</Txt>
      <Txt size={16} line={24} weight={400} color="sub" center>{formatLeft(left)}</Txt>
      {/* 하루는 '이어서'라고 할 수 없어 이틀부터 보여준다. 기록을 읽는 동안에도 자리를 지킨다 */}
      <View style={styles.streak}>{streak > 1 && <HandTxt size={27} line={36} center>{`${streak}일째 이어서 그렸어요`}</HandTxt>}</View>
      <ReminderOffer />
      {records && <Calendar records={records} today={record.date} />}
      <View style={styles.bottom}>
        <Button label="오늘 결과 보기" onPress={onResult} />
      </View>
    </ScrollView>
  );
}

const DAY = 25 * 60 * 60 * 1000;
const styles = StyleSheet.create({
  home: { flexGrow: 1, alignItems: 'center', paddingHorizontal: SPACE - 1 },
  title: { marginTop: 8 },
  streak: { minHeight: 16, marginTop: 8, marginBottom: 4 },
  bottom: { alignSelf: 'stretch', marginTop: 'auto', paddingTop: 16, paddingBottom: 32 },
});
