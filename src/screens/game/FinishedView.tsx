import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import type { DayRecord } from '@/game/record';
import { bestPercent } from '@/game/score';
import { shareResult } from '@/share/share';
import { MOTION, SPACE, useSizes } from '@/theme/theme';
import { Button } from '@/components/Button';
import { PencilCat } from '@/components/PencilCat';
import { HandTxt, Txt } from '@/components/Txt';

/** 정답을 맞힌 뒤의 화면. 방금 맞혔으면 그림이 완성된 다음 단어가 나타난다. */
export function FinishedView({ record, justFinished, onHome }: { record: DayRecord; justFinished: boolean; onHome: () => void }) {
  const { resultCat, small } = useSizes();
  const before = bestPercent(record.guesses.slice(0, -1));
  const reveal = justFinished ? FadeIn.delay(MOTION.solve).duration(MOTION.reveal) : undefined;

  return (
    <ScrollView alwaysBounceVertical={false} contentContainerStyle={styles.content}>
      <View style={{ marginTop: small ? 8 : 22 }}>
        <PencilCat percent={100} size={resultCat} from={justFinished ? before : 100} duration={justFinished ? MOTION.solve : 0} />
      </View>
      <Animated.View entering={reveal} style={[styles.answer, { marginTop: small ? 8 : 26 }]}>
        <Txt size={48} line={60} weight={600} center numberOfLines={1} adjustsFontSizeToFit accessibilityRole="header">{record.answer}</Txt>
        <Txt size={24} line={34} weight={600} center>100%</Txt>
        <HandTxt size={27} line={36} center style={styles.hand}>{`${record.guesses.length}번 만에 다 그렸어요`}</HandTxt>
      </Animated.View>
      <View style={styles.bottom}>
        <Button
          label="가까운 단어 1000개 보기"
          onPress={() => router.push({ pathname: '/near', params: { puzzleNo: record.puzzleNo, answer: record.answer } })}
        />
        <Button label="결과 자랑하기" onPress={() => void shareResult(record).catch(() => {})} />
        <Button filled label="홈으로" onPress={onHome} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, alignItems: 'center', paddingHorizontal: SPACE - 1 },
  answer: { alignSelf: 'stretch' },
  hand: { marginTop: 12 },
  bottom: { alignSelf: 'stretch', marginTop: 'auto', paddingTop: 24, paddingBottom: 48, gap: 16 },
});
