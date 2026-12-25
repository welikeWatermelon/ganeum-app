import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import type { DayRecord } from '@/game/record';
import { bestPercent } from '@/game/score';
import { shareResult } from '@/share/share';
import { MOTION, SPACE, useSizes } from '@/theme/theme';
import { Button } from '@/components/Button';
import { catFor } from '@/cats/cats';
import { CatDrawing } from '@/components/CatDrawing';
import { HandTxt, Txt } from '@/components/Txt';

/** 정답을 맞힌 뒤의 화면. 방금 맞혔으면 그림이 완성된 다음 단어가 나타난다. */
export function FinishedView({ record, justFinished, onHome }: { record: DayRecord; justFinished: boolean; onHome: () => void }) {
  const { resultCat, small } = useSizes();
  const cat = catFor(record);
  const before = bestPercent(record.guesses.slice(0, -1));
  const reveal = justFinished ? FadeIn.delay(MOTION.solve).duration(MOTION.reveal) : undefined;

  return (
    <ScrollView alwaysBounceVertical={false} contentContainerStyle={styles.content}>
      <View style={{ marginTop: small ? 8 : 22 }}>
        <CatDrawing named cat={cat} percent={100} size={resultCat} from={justFinished ? before : 100} duration={justFinished ? MOTION.solve : 0} />
      </View>
      <Animated.View entering={reveal} style={[styles.answer, { marginTop: small ? 8 : 24 }]}>
        <Txt size={48} line={60} weight={600} center numberOfLines={1} adjustsFontSizeToFit accessibilityRole="header">{record.answer}</Txt>
        <Txt size={24} line={34} weight={600} center>100%</Txt>
        {/* 긴 한마디는 '에요'만 다음 줄로 넘어가지 않게 조금 줄인다 */}
        <HandTxt size={cat.caption.length > 18 ? 24 : 27} line={36} center style={styles.hand}>{cat.caption}</HandTxt>
        <Txt size={16} line={24} weight={400} color="sub" center style={styles.count}>{`${record.guesses.length}번 만에 맞혔어요`}</Txt>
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
  count: { marginTop: 6 },
  bottom: { alignSelf: 'stretch', marginTop: 'auto', paddingTop: 24, paddingBottom: 48, gap: 16 },
});
