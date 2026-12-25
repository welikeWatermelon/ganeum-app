import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { CATS } from '@/cats/cats';
import { CatDrawing } from '@/components/CatDrawing';
import { Screen } from '@/components/Screen';
import { Txt } from '@/components/Txt';
import { markRulesSeen } from '@/storage/storage';
import { SPACE } from '@/theme/theme';

/** 설명에 쓰는 그림. 오늘 그림을 미리 보여주지 않게 하나로 정해 둔다. */
const EXAMPLE = CATS[0];
const RULES = [
  { percent: 20, title: '아무 단어나 적어요', body: '몇 번을 적어도 괜찮아요' },
  { percent: 52, title: '가까울수록 그려져요', body: '글자 모양이 아니라 뜻을 비교해요' },
  { percent: 100, title: '다 그려지면 정답이에요', body: '100%는 정답에서만 나와요' },
];

export default function Rules() {
  const { again } = useLocalSearchParams<{ again?: string }>();
  const start = async () => {
    if (again) return router.back();
    await markRulesSeen();
    router.replace('/');
  };
  return (
    <Screen>
      <ScrollView alwaysBounceVertical={false} contentContainerStyle={styles.content}>
        <Txt size={30} line={42} weight={600} accessibilityRole="header">{'하루에 한 단어,\n뜻으로 맞혀요'}</Txt>
        <View style={styles.rules}>
          {RULES.map((rule) => (
            <View key={rule.percent} style={styles.rule}>
              <CatDrawing cat={EXAMPLE} percent={rule.percent} size={84} duration={0} />
              <View style={styles.text}>
                <Txt size={18} line={28} weight={600}>{rule.title}</Txt>
                <Txt size={15} line={22} weight={400} color="sub">{rule.body}</Txt>
              </View>
            </View>
          ))}
        </View>
        <Txt size={15} line={24} weight={400} color="sub">새 단어는 매일 자정에 나와요.</Txt>
        <View style={styles.button}>
          <Button filled label={again ? '돌아가기' : '시작하기'} onPress={start} />
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, paddingTop: 45, paddingHorizontal: SPACE },
  rules: { marginTop: 32, marginBottom: 30, gap: 32 },
  rule: { flexDirection: 'row', alignItems: 'center', gap: 18 },
  text: { flex: 1 },
  button: { marginTop: 'auto', paddingTop: 24, paddingBottom: 34, marginHorizontal: -1 },
});
