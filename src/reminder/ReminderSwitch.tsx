import * as Linking from 'expo-linking';
import { useEffect, useState } from 'react';
import { AppState, Pressable, StyleSheet, Switch, View } from 'react-native';

import { Txt } from '@/components/Txt';
import { useScheme } from '@/theme/mode';
import { useColors } from '@/theme/theme';
import { isReminderOn, turnOffReminder, turnOnReminder } from './reminder';

export function ReminderSwitch() {
  const colors = useColors();
  const scheme = useScheme();
  const [on, setOn] = useState(false);
  const [blocked, setBlocked] = useState(false);

  useEffect(() => {
    const read = () => void isReminderOn().then(setOn).catch(() => setOn(false));
    read();
    // 아이폰 설정에서 알림을 바꾸고 돌아올 수 있다
    const subscription = AppState.addEventListener('change', (state) => state === 'active' && read());
    return () => subscription.remove();
  }, []);

  const change = async (next: boolean) => {
    setOn(next);
    try {
      if (next) {
        const allowed = await turnOnReminder();
        setOn(allowed);
        setBlocked(!allowed);
      } else {
        await turnOffReminder();
      }
    } catch {
      setOn(!next);
    }
  };

  return (
    <View>
      <View style={styles.row}>
        <Txt size={18} line={50}>매일 아침 9시에 알림</Txt>
        <Switch
          accessibilityLabel="매일 아침 9시에 알림"
          value={on}
          onValueChange={(next) => void change(next)}
          trackColor={{ true: colors.ink, false: colors.line }}
          thumbColor={on || scheme === 'light' ? colors.bg : colors.sub} // 어두운 화면에서 꺼진 단추가 배경에 묻히지 않게
          ios_backgroundColor={colors.line}
        />
      </View>
      {blocked && (
        <Pressable accessibilityRole="button" onPress={() => void Linking.openSettings()} style={styles.blocked}>
          <Txt size={14} line={22} weight={400} color="sub">알림이 꺼져 있어요. 여기를 눌러 아이폰 설정에서 켜주세요</Txt>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  blocked: { minHeight: 44 },
});
