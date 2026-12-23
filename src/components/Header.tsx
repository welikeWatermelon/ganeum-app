import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { APP_NAME } from '@/copy';
import { SPACE } from '@/theme/theme';
import { SketchIcon } from './Sketch';
import { HandTxt, Txt } from './Txt';

/** 게임 화면의 머리. */
export function GameHeader({ note }: { note: string }) {
  return (
    <View style={styles.game}>
      <HandTxt size={28} line={44} style={{ letterSpacing: -1 }}>{APP_NAME}</HandTxt>
      <View style={styles.side}>
        <Txt size={14} line={44} color="sub">{note}</Txt>
        <Pressable accessibilityRole="button" accessibilityLabel="마이페이지" onPress={() => router.push('/me')}>
          <SketchIcon name="me" />
        </Pressable>
      </View>
    </View>
  );
}

/** 뒤로 가는 화면의 머리. */
export function BackHeader({ title }: { title: string }) {
  return (
    <View style={styles.back}>
      <Pressable accessibilityRole="button" accessibilityLabel="뒤로" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}>
        <SketchIcon name="back" />
      </Pressable>
      <Txt size={18} line={44} weight={600} center accessibilityRole="header" style={styles.title}>{title}</Txt>
      <View style={styles.balance} />
    </View>
  );
}

const styles = StyleSheet.create({
  game: { minHeight: 44, marginTop: 5, paddingLeft: SPACE, paddingRight: 13, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  side: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  back: { minHeight: 44, marginTop: 5, paddingHorizontal: 11, flexDirection: 'row', alignItems: 'center' },
  title: { flex: 1 },
  balance: { width: 44 },
});
