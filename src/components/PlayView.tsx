import { useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';

import { canSeeHint, sortByScore, type DayRecord } from '@/game/record';
import { SPACE, useColors, useSizes } from '@/theme/theme';
import { GuessRow } from './GuessRow';
import { PencilCat } from './PencilCat';
import { ScoreBoard } from './ScoreBoard';
import { Txt } from './Txt';
import { useKeyboardVisible } from './useKeyboardVisible';

export function StartView({ yesterdayAnswer }: { yesterdayAnswer: string | null }) {
  const sizes = useSizes();
  return (
    <View style={styles.start}>
      <PencilCat percent={0} size={sizes.startCat} duration={0} />
      <Txt size={24} line={34} weight={600} center maxFontSizeMultiplier={1.2} accessibilityRole="header" style={{ marginTop: sizes.small ? 12 : 34 }}>오늘의 단어를 맞혀보세요</Txt>
      <Txt size={16} line={24} weight={400} color="sub" center style={styles.startBody}>뜻이 가까울수록 그림이 완성돼요</Txt>
      {yesterdayAnswer && (
        <View accessible accessibilityLabel={`어제의 단어, ${yesterdayAnswer}`} style={[styles.yesterday, { marginTop: sizes.small ? 8 : 20 }]}>
          <Txt size={16} line={24} weight={400} color="sub">어제의 단어</Txt>
          <Txt size={16} line={24} weight={600}>{yesterdayAnswer}</Txt>
        </View>
      )}
    </View>
  );
}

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
      <ScoreBoard guess={current} />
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
  start: { flex: 1, alignItems: 'center', paddingTop: 8, paddingHorizontal: SPACE, overflow: 'hidden' },
  startBody: { marginTop: 6 },
  yesterday: { flexDirection: 'row', gap: 8 },
  play: { flex: 1 },
  tools: { minHeight: 44, paddingHorizontal: SPACE, flexDirection: 'row', justifyContent: 'space-between' },
  list: { paddingHorizontal: SPACE, paddingBottom: 12 },
});
