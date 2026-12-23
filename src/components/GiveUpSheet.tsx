import { Modal, Pressable, StyleSheet, View } from 'react-native';
import Animated, { ReduceMotion, SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MOTION, SPACE, useColors } from '@/theme/theme';
import { Button } from './Button';
import { Txt } from './Txt';

type Props = { visible: boolean; busy: boolean; onKeep: () => void; onGiveUp: () => void };

export function GiveUpSheet({ visible, busy, onKeep, onGiveUp }: Props) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent onRequestClose={onKeep}>
      <Pressable accessibilityLabel="닫기" style={[styles.dim, { backgroundColor: colors.dim }]} onPress={onKeep} />
      <Animated.View
        entering={SlideInDown.duration(MOTION.sheet).reduceMotion(ReduceMotion.System)}
        accessibilityViewIsModal
        style={[styles.sheet, { backgroundColor: colors.bg, paddingBottom: insets.bottom + 40 }]}
      >
        <Txt size={24} line={34} weight={600} accessibilityRole="header">오늘은 여기까지 할까요?</Txt>
        <Txt size={16} line={24} weight={400} color="sub" style={styles.body}>정답이 바로 보이고, 오늘은 더 추측할 수 없어요.</Txt>
        <View style={styles.buttons}>
          <Button label="계속 맞히기" filled onPress={onKeep} />
          <Button label="포기하고 정답 보기" disabled={busy} onPress={onGiveUp} />
        </View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  dim: { ...StyleSheet.absoluteFill },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingTop: 32, paddingHorizontal: SPACE, borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  body: { marginTop: 8 },
  buttons: { marginTop: 34, gap: 16, marginHorizontal: -1 },
});
