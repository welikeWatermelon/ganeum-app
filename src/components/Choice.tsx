import { Pressable, StyleSheet, View } from 'react-native';

import { SketchFrame } from './Sketch';
import { Txt } from './Txt';

type Props<T extends string> = { options: readonly { value: T; label: string }[]; value: T; onChange: (value: T) => void };

/** 여러 개 중 하나를 고르는 단추. 고른 것만 채운다. */
export function Choice<T extends string>({ options, value, onChange }: Props<T>) {
  return (
    <View accessibilityRole="radiogroup" style={styles.row}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityLabel={option.label}
            accessibilityState={{ checked: selected }}
            onPress={() => onChange(option.value)}
            style={styles.option}
          >
            <SketchFrame shape="confirm" filled={selected} />
            <Txt size={16} weight={600} color={selected ? 'onInk' : 'ink'} maxFontSizeMultiplier={1.2}>{option.label}</Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 10, marginTop: 8 },
  option: { flex: 1, height: 44, alignItems: 'center', justifyContent: 'center' },
});
