import { useEffect } from 'react';
import { AccessibilityInfo, Pressable, StyleSheet, View } from 'react-native';

import { STATUS_TEXT, type Status } from '@/copy';
import { SPACE } from '@/theme/theme';
import { SketchIcon } from '@/components/Sketch';
import { Txt } from '@/components/Txt';

type Props = { status: Status; action?: { label: string; onPress: () => void } };

export function StatusLine({ status, action }: Props) {
  const text = STATUS_TEXT[status];
  useEffect(() => AccessibilityInfo.announceForAccessibility(text), [text]);
  return (
    <View style={styles.line}>
      <SketchIcon name="notice" />
      <Txt size={16} line={24} weight={600} style={styles.text}>{text}</Txt>
      {action && (
        <Pressable accessibilityRole="button" hitSlop={10} onPress={action.onPress}>
          <Txt size={16} line={24} weight={400} color="sub">{action.label}</Txt>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  line: { minHeight: 44, paddingHorizontal: SPACE, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 8 },
  text: { flex: 1 },
});
