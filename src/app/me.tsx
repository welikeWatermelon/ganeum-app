import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Choice } from '@/components/Choice';
import { BackHeader } from '@/components/Header';
import { ListRow } from '@/components/ListRow';
import { Screen } from '@/components/Screen';
import { Txt } from '@/components/Txt';
import { getStats } from '@/game/stats';
import { ReminderSwitch } from '@/reminder/ReminderSwitch';
import { useRecords } from '@/storage/useRecords';
import { setMode, useMode } from '@/theme/mode';
import { SPACE } from '@/theme/theme';

const MODE_OPTIONS = [
  { value: 'auto', label: '기기 설정' },
  { value: 'light', label: '밝게' },
  { value: 'dark', label: '어둡게' },
] as const;

export default function Me() {
  const mode = useMode();
  const stats = getStats(useRecords() ?? []);
  return (
    <Screen>
      <BackHeader title="마이페이지" />
      <ScrollView alwaysBounceVertical={false} contentContainerStyle={styles.content}>
        <Title>내 통계</Title>
        <View style={styles.stats}>
          <Stat label="맞힌 날" value={stats.solved} unit="일" />
          <Stat label="평균" value={stats.average} unit="번" />
          <Stat label="가장 적게" value={stats.fewest} unit="번" />
        </View>
        <Title>화면</Title>
        <Choice options={MODE_OPTIONS} value={mode} onChange={setMode} />
        <Title>알림</Title>
        <ReminderSwitch />
        <Title>더 보기</Title>
        <ListRow label="기록 달력" onPress={() => router.push('/calendar')} />
        <ListRow label="규칙 다시 보기" onPress={() => router.push({ pathname: '/rules', params: { again: '1' } })} />
        <ListRow label="출처와 정보" onPress={() => router.push('/info')} />
      </ScrollView>
    </Screen>
  );
}

function Title({ children }: { children: string }) {
  return <Txt size={14} line={22} weight={600} color="sub" accessibilityRole="header" style={styles.title}>{children}</Txt>;
}

function Stat({ label, value, unit }: { label: string; value: number | null; unit: string }) {
  const text = value === null ? '-' : `${value}${unit}`;
  return (
    <View accessible accessibilityLabel={`${label} ${value === null ? '아직 없음' : text}`} style={styles.stat}>
      <Txt size={30} line={42} weight={600} numberOfLines={1} adjustsFontSizeToFit>{text}</Txt>
      <Txt size={14} line={22} weight={400} color="sub">{label}</Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: 8, paddingHorizontal: SPACE, paddingBottom: 32 },
  title: { marginTop: 28 },
  stats: { flexDirection: 'row', gap: 12, marginTop: 6 },
  stat: { flex: 1 },
});
