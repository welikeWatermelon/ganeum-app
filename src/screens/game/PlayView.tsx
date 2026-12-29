import { useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';

import { catFor } from '@/cats/cats';
import { canSeeHint, sortByScore, type DayRecord } from '@/game/record';
import { bestPercent } from '@/game/score';
import { SPACE, useColors, useSizes } from '@/theme/theme';
import { GuessRow } from './GuessRow';
import { ScoreBoard } from './ScoreBoard';
import { Txt } from '@/components/Txt';
import { useKeyboardVisible } from './useKeyboardVisible';

type Props = { record: DayRecord; currentWord: string | null; onHint: () => void };

export function PlayView({ record, currentWord, onHint }: Props) {
  const { row } = useSizes();
  const colors = useColors();
  const typing = useKeyboardVisible();
  const { guesses } = record;
  const sorted = useMemo(() => sortByScore(guesses), [guesses]);
  const current = guesses.find((g) => g.word === currentWord) ?? guesses[guesses.length - 1];

  // 앱을 다시 켰을 때 있던 기록은 움직이지 않고, 이번에 새로 적은 줄만 움직인다
  const [restored] = useState(() => new Set(guesses.map((g) => g.word)));

  const list = useRef<FlatList>(null);
  const position = sorted.indexOf(current);
  const lastTop = useRef(0);
  useEffect(() => {
    const top = Math.max(0, position - 1);
    const near = Math.abs(top - lastTop.current) < 10; // 멀면 지나는 줄을 다 그리느라 느려서 바로 옮긴다
    lastTop.current = top;
    list.current?.scrollToOffset({ offset: top * row, animated: near });
  }, [guesses.length, position, row]);

  return (
    <View style={styles.play}>
      <ScoreBoard guess={current} cat={catFor(record)} best={bestPercent(guesses)} />
      {!typing && (
        <View style={styles.tools}>
          <Txt size={16} line={44} weight={600}>추측 {guesses.length}개</Txt>
          {canSeeHint(record) && (
            <Pressable accessibilityRole="button" onPress={onHint}>
              <Txt size={16} line={44} weight={400} color="sub">힌트 보기</Txt>
            </Pressable>
          )}
        </View>
      )}
      <FlatList
        ref={list}
        data={sorted}
        keyExtractor={(g) => g.word}
        renderItem={({ item, index }) => (
          <GuessRow guess={item} index={index} height={row} current={item === current} fresh={item === current && !restored.has(item.word)} />
        )}
        getItemLayout={(_, index) => ({ length: row, offset: row * index, index })}
        extraData={current}
        initialNumToRender={12}
        windowSize={7}
        alwaysBounceVertical
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        style={{ backgroundColor: colors.bg }}
        contentContainerStyle={styles.list}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  play: { flex: 1 },
  tools: { minHeight: 44, paddingHorizontal: SPACE, flexDirection: 'row', justifyContent: 'space-between' },
  list: { paddingHorizontal: SPACE, paddingBottom: 12 },
});
