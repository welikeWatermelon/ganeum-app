import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { formatLeft } from '@/copy';
import type { DayRecord } from '@/game/record';
import { SPACE, useSizes } from '@/theme/theme';
import { Button } from './Button';
import { PencilCat } from './PencilCat';
import { HandTxt, Txt } from './Txt';

type Props = { record: DayRecord; nextPuzzleAt: string; onResult: () => void; onNewDay: () => void };

/** 오늘 문제를 다 푼 사람의 홈. 더 할 일이 없다는 것과 다음 단어까지 남은 시간을 알려준다. */
export function HomeView({ record, nextPuzzleAt, onResult, onNewDay }: Props) {
  const { startCat, small } = useSizes();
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
    <View style={styles.home}>
      <PencilCat percent={100} size={startCat} duration={0} />
      <Txt size={24} line={34} weight={600} center accessibilityRole="header" style={{ marginTop: small ? 12 : 34 }}>오늘은 다 그렸어요</Txt>
      <Txt size={16} line={24} weight={400} color="sub" center style={styles.body}>{formatLeft(left)}</Txt>
      <HandTxt size={27} line={36} center style={{ marginTop: small ? 12 : 26 }}>내일 또 만나요</HandTxt>
      <View style={styles.bottom}>
        <Button label={`${record.guesses.length}번 만에 맞힌 결과 보기`} onPress={onResult} />
      </View>
    </View>
  );
}

const DAY = 25 * 60 * 60 * 1000;
const styles = StyleSheet.create({
  home: { flex: 1, alignItems: 'center', paddingTop: 8, paddingHorizontal: SPACE - 1 },
  body: { marginTop: 6 },
  bottom: { alignSelf: 'stretch', marginTop: 'auto', paddingBottom: 48 },
});
