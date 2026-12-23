import * as Notifications from 'expo-notifications';

import { APP_NAME } from '@/copy';

const ID = 'daily-word';
const HOUR = 9;

/** 켜짐 여부는 따로 저장하지 않고 아이폰에 예약된 알림을 그대로 읽는다. 둘이 어긋날 일이 없다. */
export async function isReminderOn(): Promise<boolean> {
  const { granted } = await Notifications.getPermissionsAsync();
  if (!granted) return false;
  return (await Notifications.getAllScheduledNotificationsAsync()).some((n) => n.identifier === ID);
}

/** 매일 아침 9시에 알린다. 서버를 거치지 않고 아이폰이 직접 울린다. 허락하지 않았으면 false. */
export async function turnOnReminder(): Promise<boolean> {
  const { granted } = await Notifications.requestPermissionsAsync({ ios: { allowAlert: true, allowSound: true, allowBadge: false } });
  if (!granted) return false;
  await Notifications.scheduleNotificationAsync({
    identifier: ID, // 같은 이름으로 다시 예약하면 바뀌기만 하고 두 번 울리지 않는다
    content: { title: APP_NAME, body: '오늘의 단어가 기다리고 있어요', sound: true },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: HOUR, minute: 0 },
  });
  return true;
}

export const turnOffReminder = () => Notifications.cancelScheduledNotificationAsync(ID);
