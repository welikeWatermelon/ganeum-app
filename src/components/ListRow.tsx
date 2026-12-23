import type { ReactNode } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { Txt } from './Txt';

/** 누르면 이동하는 목록 한 줄. */
export function ListRow({ label, onPress, children }: { label: string; onPress: () => void; children?: ReactNode }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={styles.row}>
      <Txt size={18} line={50}>{label}</Txt>
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', justifyContent: 'space-between' } });
