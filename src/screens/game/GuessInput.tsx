import { useRef } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, TextInput, View, type TextInputInstance } from 'react-native';

import type { Status } from '@/copy';
import { useScheme } from '@/theme/mode';
import { FONTS, SPACE, useColors } from '@/theme/theme';
import { SketchFrame } from '@/components/Sketch';
import { Txt } from '@/components/Txt';

type Props = {
  placeholder: string;
  status: Status | null;
  busy: boolean;
  onSubmit: (text: string) => Promise<boolean>;
  onEdit: () => void;
  onRetry: () => void;
};

/**
 * 한글은 조합 중에 값을 바꾸면 글자가 깨지기 쉽다.
 * 그래서 입력값을 state로 되돌려 넣지 않고, 기록된 뒤에만 clear()로 비운다.
 */
export function GuessInput({ placeholder, status, busy, onSubmit, onEdit, onRetry }: Props) {
  const colors = useColors();
  const scheme = useScheme();
  const input = useRef<TextInputInstance>(null);
  const text = useRef('');
  const retry = status === 'offline';

  const submit = async () => {
    if (busy) return;
    const sent = text.current;
    if (!sent.trim()) {
      if (retry) onRetry();
      return;
    }
    if ((await onSubmit(sent)) && text.current === sent) {
      text.current = '';
      input.current?.clear();
    }
  };

  return (
    <View style={styles.box}>
      <SketchFrame shape="field" />
      <TextInput
        ref={input}
        autoFocus
        accessibilityLabel="추측할 단어"
        placeholder={placeholder}
        placeholderTextColor={colors.placeholder}
        onChangeText={(value) => {
          text.current = value;
          if (status) onEdit();
        }}
        onSubmitEditing={submit}
        submitBehavior="submit"
        returnKeyType="done"
        enablesReturnKeyAutomatically
        autoCorrect={false}
        autoCapitalize="none"
        spellCheck={false}
        maxLength={40}
        maxFontSizeMultiplier={1.4}
        selectionColor={colors.ink}
        keyboardAppearance={scheme}
        style={[styles.input, { color: colors.ink }]}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={retry ? '다시 시도' : '확인'}
        accessibilityState={{ busy }}
        disabled={busy}
        onPress={submit}
        style={({ pressed }) => [styles.button, { width: retry ? 94 : 74 }, pressed && styles.pressed]}
      >
        <SketchFrame shape="confirm" filled />
        {busy ? <ActivityIndicator color={colors.onInk} /> : <Txt size={16} weight={600} color="onInk" maxFontSizeMultiplier={1.2}>{retry ? '다시 시도' : '확인'}</Txt>}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { height: 56, marginHorizontal: SPACE - 1, flexDirection: 'row', alignItems: 'center' },
  input: { flex: 1, minWidth: 0, height: 44, marginLeft: 18, marginRight: 8, padding: 0, fontFamily: FONTS[500], fontSize: 18, includeFontPadding: false, textAlignVertical: 'center' },
  button: { height: 44, marginRight: 8, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.6 },
});
