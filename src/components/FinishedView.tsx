import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import type { DayRecord } from '@/game/record';
import { bestPercent } from '@/game/score';
import { MOTION, SPACE, useSizes } from '@/theme/theme';
import { Button } from './Button';
import { PencilCat } from './PencilCat';
import { HandTxt, Txt } from './Txt';

/** 정답을 맞혔거나 포기한 뒤의 화면. 방금 맞혔으면 그림이 완성된 다음 단어가 나타난다. */
export function FinishedView({ record, justFinished }: { record: DayRecord; justFinished: boolean }) {
  const { resultCat, small } = useSizes();
  const solved = record.result === 'solved';
  const best = bestPercent(record.guesses);
  const before = bestPercent(record.guesses.slice(0, -1));
  const reveal = solved && justFinished ? FadeIn.delay(MOTION.solve).duration(MOTION.reveal) : undefined;

  return (
    <ScrollView alwaysBounceVertical={false} contentContainerStyle={styles.content}>
      <View style={{ marginTop: small ? 8 : 22 }}>
        <PencilCat percent={best} size={resultCat} from={solved ? before : best} duration={solved && justFinished ? MOTION.solve : 0} />
      </View>
      <Animated.View entering={reveal} style={[styles.answer, { marginTop: small ? 8 : 26 }]}>
        {!solved && <Txt size={16} line={24} weight={400} color="sub" center>정답은</Txt>}
        <Txt size={48} line={60} weight={600} center numberOfLines={1} adjustsFontSizeToFit accessibilityRole="header">{record.answer}</Txt>
        {solved && <Txt size={24} line={34} weight={600} center>100%</Txt>}
        <HandTxt size={27} line={36} center style={styles.hand}>
          {solved ? `${record.guesses.length}번 만에 다 그렸어요` : `오늘은 ${best}%까지 그렸어요`}
        </HandTxt>
      </Animated.View>
      <View style={styles.bottom}>
        <Button
          label="가까운 단어 1000개 보기"
          onPress={() => router.push({ pathname: '/near', params: { puzzleNo: record.puzzleNo, answer: record.answer } })}
        />
        <Txt size={15} line={24} weight={400} color="sub" center style={styles.next}>다음 단어는 자정에 나와요</Txt>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, alignItems: 'center', paddingHorizontal: SPACE - 1 },
  answer: { alignSelf: 'stretch' },
  hand: { marginTop: 12 },
  bottom: { alignSelf: 'stretch', marginTop: 'auto', paddingTop: 24, paddingBottom: 48 },
  next: { marginTop: 20 },
});
