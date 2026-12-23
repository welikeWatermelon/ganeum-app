import Constants from 'expo-constants';
import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { BackHeader } from '@/components/Header';
import { Screen } from '@/components/Screen';
import { Txt } from '@/components/Txt';
import { SPACE } from '@/theme/theme';

/** 주소가 정해지면 넣는다. 비어 있으면 줄을 보이지 않는다. 스토어에 내기 전에 꼭 필요하다. */
const PRIVACY_URL = process.env.EXPO_PUBLIC_PRIVACY_URL;

const SOURCES = [
  { name: 'FastText 한국어 단어 벡터', note: 'CC BY-SA 3.0. 단어를 골라 가공해서 써요', url: 'https://fasttext.cc/docs/en/crawl-vectors.html' },
  { name: '표준국어대사전', note: '국립국어원, CC BY-SA 2.0 KR', url: 'https://creativecommons.org/licenses/by-sa/2.0/kr/' },
  { name: '한국어기초사전', note: '국립국어원, CC BY-SA 2.0 KR', url: 'https://creativecommons.org/licenses/by-sa/2.0/kr/' },
];
const FONT_SOURCES = [
  { name: 'IBM Plex Sans KR', note: 'SIL Open Font License 1.1', url: 'https://openfontlicense.org' },
  { name: 'Gaegu', note: 'SIL Open Font License 1.1', url: 'https://openfontlicense.org' },
];

export default function Info() {
  return (
    <Screen>
      <BackHeader title="규칙과 정보" />
      <ScrollView alwaysBounceVertical={false} contentContainerStyle={styles.content}>
        <Row label="규칙 다시 보기" onPress={() => router.push({ pathname: '/rules', params: { again: '1' } })} />
        {PRIVACY_URL && <Row label="개인정보처리방침" onPress={() => void Linking.openURL(PRIVACY_URL)} />}
        <Section title="단어와 점수의 출처" items={SOURCES} />
        <Section title="글꼴" items={FONT_SOURCES} />
        <Txt size={14} line={22} weight={400} color="sub" style={styles.version}>버전 {Constants.expoConfig?.version}</Txt>
      </ScrollView>
    </Screen>
  );
}

function Row({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress}>
      <Txt size={18} line={50}>{label}</Txt>
    </Pressable>
  );
}

function Section({ title, items }: { title: string; items: typeof SOURCES }) {
  return (
    <View style={styles.section}>
      <Txt size={14} line={22} weight={600} color="sub" accessibilityRole="header">{title}</Txt>
      {items.map((item) => (
        <Pressable key={item.name} accessibilityRole="link" onPress={() => void Linking.openURL(item.url)} style={styles.item}>
          <Txt size={17} line={26} weight={600}>{item.name}</Txt>
          <Txt size={14} line={21} weight={400} color="sub">{item.note}</Txt>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, paddingTop: 16, paddingHorizontal: SPACE },
  section: { marginTop: 30 },
  item: { marginTop: 10 },
  version: { marginTop: 'auto', paddingTop: 32, paddingBottom: 32 },
});
