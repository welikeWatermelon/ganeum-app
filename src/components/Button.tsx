import { Pressable, StyleSheet } from 'react-native';

import { SketchFrame } from './Sketch';
import { Txt } from './Txt';

type Props = { label: string; onPress: () => void; filled?: boolean; disabled?: boolean };

/** 채운 버튼은 한 화면에 하나만 쓴다. */
export function Button({ label, onPress, filled, disabled }: Props) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} disabled={disabled} onPress={onPress} style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
      <SketchFrame shape="button" filled={filled} />
      <Txt size={18} weight={600} color={filled ? 'onInk' : 'ink'}>{label}</Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { height: 56, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.6 },
});
