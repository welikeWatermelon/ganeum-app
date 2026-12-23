import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import Animated, { ReduceMotion, SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { shareApp } from '@/share/share';
import { MOTION, SPACE, useColors } from '@/theme/theme';
import { Button } from '@/components/Button';
import { Txt } from '@/components/Txt';

type Props = { visible: boolean; hint: string | undefined; rank?: number; onTakeHint: () => Promise<boolean>; onClose: () => void };

/** 친구에게 한 번 공유하면 그날의 10위 단어를 보여준다. 한 번 받은 힌트는 공유 없이 다시 볼 수 있다. */
export function HintSheet({ visible, hint, rank = 10, onTakeHint, onClose }: Props) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  /** 공유는 했는데 인터넷이 끊겨 힌트를 못 받았으면, 다시 공유하지 않아도 된다. */
  const [shared, setShared] = useState(false);

  const ask = async () => {
    setBusy(true);
    setFailed(false);
    try {
      const sent = shared || (await shareApp());
      setShared(sent);
      if (sent) setFailed(!(await onTakeHint()));
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent onRequestClose={onClose}>
      <Pressable accessibilityLabel="닫기" style={[styles.dim, { backgroundColor: colors.dim }]} onPress={onClose} />
      <Animated.View
        entering={SlideInDown.duration(MOTION.sheet).reduceMotion(ReduceMotion.System)}
        accessibilityViewIsModal
        style={[styles.sheet, { backgroundColor: colors.bg, paddingBottom: insets.bottom + 40 }]}
      >
        {hint ? (
          <>
            <Txt size={16} line={24} weight={400} color="sub">정답과 {rank}번째로 가까운 단어</Txt>
            <Txt size={30} line={42} weight={600} accessibilityRole="header">{hint}</Txt>
          </>
        ) : (
          <>
            <Txt size={24} line={34} weight={600} accessibilityRole="header">10위 힌트를 드려요</Txt>
            <Txt size={16} line={24} weight={400} color="sub" style={styles.body}>친구에게 한 번 공유하면 정답과 10번째로 가까운 단어를 볼 수 있어요.</Txt>
            {failed && <Txt size={16} line={24} weight={600} style={styles.body}>힌트를 가져오지 못했어요. 다시 눌러주세요</Txt>}
          </>
        )}
        <View style={styles.buttons}>
          {!hint && <Button filled label={shared ? '힌트 보기' : '친구에게 공유하기'} disabled={busy} onPress={ask} />}
          <Button filled={!!hint} label="계속 맞히기" onPress={onClose} />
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
