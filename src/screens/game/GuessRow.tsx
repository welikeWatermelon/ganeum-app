import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { formatRank } from '@/copy';
import type { Guess } from '@/game/record';
import { toPercent } from '@/game/score';
import { MOTION } from '@/theme/theme';
import { Txt } from '@/components/Txt';
import { Underline } from '@/components/Underline';

type Props = { guess: Guess; index: number; height: number; current: boolean; fresh: boolean };

/** 추측이 수백 개여도 바뀐 줄만 다시 그리도록 memo로 둔다. */
export const GuessRow = memo(function GuessRow({ guess, index, height, current, fresh }: Props) {
  const percent = toPercent(guess.score, guess.correct);
  const rank = formatRank(guess.rank);
  return (
    <Animated.View entering={fresh ? FadeIn.duration(MOTION.row) : undefined} style={[styles.row, { height }]}>
      <View accessible accessibilityLabel={`${guess.word}, ${percent}%, ${rank}`} style={styles.cells}>
        <Txt size={18} weight={current ? 600 : 500} numberOfLines={1} style={styles.word}>{guess.word}</Txt>
        <Txt size={14} color="sub">{rank}</Txt>
        <Txt size={18} weight={600} style={styles.percent}>{percent}%</Txt>
      </View>
      <Underline percent={percent} index={index} animate={fresh} />
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  row: { justifyContent: 'center' },
  cells: { flexDirection: 'row', alignItems: 'center' },
  word: { flex: 1, marginRight: 8 },
  percent: { width: 66, textAlign: 'right' },
});
