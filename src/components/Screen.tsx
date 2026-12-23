import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useColors } from '@/theme/theme';

export function Screen({ children, bottom = true }: { children: ReactNode; bottom?: boolean }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.screen, { backgroundColor: useColors().bg, paddingTop: insets.top, paddingBottom: bottom ? insets.bottom : 0 }]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({ screen: { flex: 1 } });
