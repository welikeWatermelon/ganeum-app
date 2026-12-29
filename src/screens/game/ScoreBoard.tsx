import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

import { formatRank } from '@/copy';
import type { Guess } from '@/game/record';
import { toPercent } from '@/game/score';
import { MOTION, SPACE, useSizes } from '@/theme/theme';
import type { Cat } from '@/cats/cats';
import { CatDrawing } from '@/components/CatDrawing';
import { Txt } from '@/components/Txt';

/** IBM Plex Sans KR의 원래 줄 높이. 글자 크기의 1.5배 (1.085 + 0.415). */
const FONT_HEIGHT = 1.5;

/** 숫자는 방금 적은 단어의 점수, 고양이는 지금까지 가장 높은 점수(best)만큼. 낮은 점수가 나와도 그린 것은 지워지지 않는다. */
export function ScoreBoard({ guess, cat, best }: { guess: Guess; cat: Cat; best: number }) {
  const sizes = useSizes();
  const percent = toPercent(guess.score, guess.correct);
  return (
    <View style={[styles.board, { minHeight: sizes.cat + 6 }]}>
      <View style={[styles.cat, { pointerEvents: 'none' }]}>
        <CatDrawing cat={cat} percent={best} size={sizes.cat} />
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
  // 줄 높이를 글자보다 작게 주면 iOS가 숫자 윗부분을 자른다. 글꼴 원래 높이로 두고, 남는 위아래를 음수 여백으로 줄인다.
  const trim = (line - size * FONT_HEIGHT) / 2;
  return (
    <Txt size={size} weight={600} maxFontSizeMultiplier={1.2} style={[styles.number, { marginVertical: trim }]}>{value}</Txt>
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
