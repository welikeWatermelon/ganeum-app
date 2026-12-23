import { StyleSheet, View } from 'react-native';

import { PencilCat } from '@/components/PencilCat';
import { Txt } from '@/components/Txt';
import { SPACE, useSizes } from '@/theme/theme';

/** 아직 한 번도 추측하지 않은 화면. */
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

const styles = StyleSheet.create({
  start: { flex: 1, alignItems: 'center', paddingTop: 8, paddingHorizontal: SPACE, overflow: 'hidden' },
  startBody: { marginTop: 6 },
  yesterday: { flexDirection: 'row', gap: 8 },
});
