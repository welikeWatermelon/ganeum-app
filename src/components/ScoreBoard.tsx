import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

import { formatRank } from '@/copy';
import type { Guess } from '@/game/record';
import { toPercent } from '@/game/score';
import { MOTION, SPACE, useSizes } from '@/theme/theme';
import { PencilCat } from './PencilCat';
import { Txt } from './Txt';

/** 방금 적은 단어의 점수. 단어가 바뀌면 처음부터 다시 그린다. */
export function ScoreBoard({ guess }: { guess: Guess }) {
  const sizes = useSizes();
  const percent = toPercent(guess.score, guess.correct);
  return (
    <View style={[styles.board, { height: sizes.cat + 6 }]}>
      <View style={[styles.cat, { pointerEvents: 'none' }]}>
        <PencilCat key={guess.word} percent={percent} size={sizes.cat} />
      </View>
      <View accessible accessibilityLabel={`${guess.word}, ${percent}%, ${formatRank(guess.rank)}`} style={styles.text}>
        <Txt size={24} line={32} weight={600} numberOfLines={1} adjustsFontSizeToFit>{guess.word}</Txt>
        <View style={styles.score}>
          <CountUp key={guess.word} to={percent} size={sizes.score} line={sizes.scoreLine} />
          <Txt size={sizes.percent} weight={600} maxFontSizeMultiplier={1.2} style={styles.percent}>%</Txt>
        </View>
        <Txt size={16} line={24} weight={400} color="sub">{formatRank(guess.rank)}</Txt>
      </View>
    </View>
  );
}

function CountUp({ to, size, line }: { to: number; size: number; line: number }) {
  const still = useReducedMotion();
  const [value, setValue] = useState(still ? to : 0);
  useEffect(() => {
    if (still) return;
    const start = Date.now();
    let frame = requestAnimationFrame(function tick() {
      const t = Math.min(1, (Date.now() - start) / MOTION.score);
      setValue(Math.round(to * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [to, still]);
  return (
    <Txt size={size} line={line} weight={600} maxFontSizeMultiplier={1.2} style={styles.number}>{value}</Txt>
  );
}

const styles = StyleSheet.create({
  board: { marginTop: -4 },
  cat: { position: 'absolute', right: 14, top: 0 },
  text: { width: 190, paddingLeft: SPACE, paddingTop: 20 },
  score: { flexDirection: 'row', alignItems: 'baseline', marginLeft: -4 },
  number: { letterSpacing: -3 },
  percent: { marginLeft: 5 },
});
