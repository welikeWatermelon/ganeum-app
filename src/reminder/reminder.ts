import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { APP_NAME } from '@/copy';

const ID = 'daily-word';
const HOUR = 9;

/** 켜짐 여부는 따로 저장하지 않고 휴대폰에 예약된 알림을 그대로 읽는다. 둘이 어긋날 일이 없다. */
export async function isReminderOn(): Promise<boolean> {
  const { granted } = await Notifications.getPermissionsAsync();
  if (!granted) return false;
  return (await Notifications.getAllScheduledNotificationsAsync()).some((n) => n.identifier === ID);
}

/** 매일 아침 9시에 알린다. 서버를 거치지 않고 휴대폰이 직접 울린다. 허락하지 않았으면 false. */
export async function turnOnReminder(): Promise<boolean> {
  if (Platform.OS === 'android') {
    // 안드로이드는 채널이 있어야 허락 창이 뜬다. 이름은 휴대폰의 알림 설정에 보인다
    // eslint-disable-next-line import/namespace -- 린트가 이 이름만 못 찾는다. 타입 검사는 통과한다
    await Notifications.setNotificationChannelAsync(ID, { name: '매일 아침 9시 알림', importance: Notifications.AndroidImportance.DEFAULT });
  }
  const { granted } = await Notifications.requestPermissionsAsync({ ios: { allowAlert: true, allowSound: true, allowBadge: false } });
  if (!granted) return false;
  await Notifications.scheduleNotificationAsync({
    identifier: ID, // 같은 이름으로 다시 예약하면 바뀌기만 하고 두 번 울리지 않는다
    content: { title: APP_NAME, body: '오늘의 단어가 기다리고 있어요', sound: true },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: HOUR, minute: 0, channelId: ID },
  });
  return true;
}

export const turnOffReminder = () => Notifications.cancelScheduledNotificationAsync(ID);
