import { useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, View } from 'react-native';

import { api, type Neighbor } from '@/api/client';
import { Button } from '@/components/Button';
import { BackHeader } from '@/components/Header';
import { Screen } from '@/components/Screen';
import { Txt } from '@/components/Txt';
import { Underline } from '@/components/Underline';
import { toPercent } from '@/game/score';
import { getInstallId } from '@/storage/storage';
import { SPACE, useColors } from '@/theme/theme';

const ROW = 56;

export default function Near() {
  const { puzzleNo, answer } = useLocalSearchParams<{ puzzleNo: string; answer: string }>();
  const colors = useColors();
  const [words, setWords] = useState<Neighbor[] | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(
    () =>
      getInstallId()
        .then((id) => api.neighbors(id, Number(puzzleNo), answer))
        .then((r) => setWords(r.words))
        .catch(() => setFailed(true)),
    [puzzleNo, answer],
  );
  useEffect(() => {
    void load();
  }, [load]);

  return (
    <Screen bottom={false}>
      <BackHeader title="가까운 단어 1000개" />
      {words ? (
        <FlatList
          data={words}
          keyExtractor={(w) => w.word}
          getItemLayout={(_, index) => ({ length: ROW, offset: HEAD + ROW * index, index })}
          initialNumToRender={14}
          windowSize={7}
          ListHeaderComponent={<Txt size={16} line={24} weight={400} color="sub" style={styles.head}>정답과 뜻이 가까운 순서예요</Txt>}
          renderItem={({ item, index }) => <Row item={item} index={index} />}
          contentContainerStyle={styles.list}
        />
      ) : (
        <View style={styles.wait}>
          {failed ? (
            <>
              <Txt size={16} line={24} weight={600} center style={styles.failed}>단어를 가져오지 못했어요</Txt>
              <Button label="다시 시도" onPress={() => { setFailed(false); void load(); }} />
            </>
          ) : (
            <ActivityIndicator color={colors.ink} />
          )}
        </View>
      )}
    </Screen>
  );
}

function Row({ item, index }: { item: Neighbor; index: number }) {
  const percent = toPercent(item.score, false);
  return (
    <View accessible accessibilityLabel={`${item.rank}위, ${item.word}, ${percent}%`} style={styles.row}>
      <Txt size={14} color="sub" style={styles.rank}>{item.rank}</Txt>
      <Txt size={18} numberOfLines={1} style={styles.word}>{item.word}</Txt>
      <Txt size={18} weight={600} style={styles.percent}>{percent}%</Txt>
      <Underline percent={percent} index={index} />
    </View>
  );
}

const HEAD = 48;
const styles = StyleSheet.create({
  list: { paddingHorizontal: SPACE, paddingBottom: 40 },
  head: { height: HEAD, paddingTop: 8 },
  row: { height: ROW, flexDirection: 'row', alignItems: 'center' },
  rank: { width: 46 },
  word: { flex: 1 },
  percent: { width: 66, textAlign: 'right' },
  wait: { flex: 1, justifyContent: 'center', paddingHorizontal: SPACE },
  failed: { marginBottom: 20 },
});
