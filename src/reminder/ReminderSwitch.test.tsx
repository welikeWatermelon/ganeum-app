import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { ReminderSwitch } from './ReminderSwitch';

const mockPhone = { android: Platform.OS === 'android', granted: false, answer: true, channels: new Map<string, { name: string }>(), scheduled: new Map<string, { trigger: object }>() };

jest.mock('expo-notifications', () => ({
  SchedulableTriggerInputTypes: { DAILY: 'daily' },
  AndroidImportance: { DEFAULT: 5 },
  setNotificationChannelAsync: jest.fn(async (id: string, channel: { name: string }) => void mockPhone.channels.set(id, channel)),
  getPermissionsAsync: jest.fn(async () => ({ granted: mockPhone.granted })),
  // 안드로이드 13부터는 알림 채널이 하나도 없으면 허락 창이 뜨지 않는다
  requestPermissionsAsync: jest.fn(async () => {
    const asked = !mockPhone.android || mockPhone.channels.size > 0;
    return { granted: (mockPhone.granted = asked && mockPhone.answer) };
  }),
  getAllScheduledNotificationsAsync: jest.fn(async () => [...mockPhone.scheduled.keys()].map((identifier) => ({ identifier }))),
  scheduleNotificationAsync: jest.fn(async (n: { identifier: string; trigger: object }) => void mockPhone.scheduled.set(n.identifier, n)),
  cancelScheduledNotificationAsync: jest.fn(async (id: string) => void mockPhone.scheduled.delete(id)),
}));

const toggle = () => screen.getByLabelText('매일 아침 9시에 알림');
/** 스위치 값을 담는 이름이 기기마다 다르다. */
const isOn = () => (mockPhone.android ? toggle().props.on : toggle().props.value);

beforeEach(() => {
  mockPhone.granted = false;
  mockPhone.answer = true;
  mockPhone.scheduled.clear();
  mockPhone.channels.clear();
  jest.mocked(Notifications.requestPermissionsAsync).mockClear();
});

test('켜기 전에는 허락을 묻지 않고, 켜면 매일 9시 알림 하나만 예약한다', async () => {
  await render(<ReminderSwitch />);
  expect(Notifications.requestPermissionsAsync).not.toHaveBeenCalled();
  expect(isOn()).toBe(false);
  await fireEvent(toggle(), 'valueChange', true);
  await waitFor(() => expect(mockPhone.scheduled.size).toBe(1));
  expect(mockPhone.scheduled.get('daily-word')?.trigger).toMatchObject({ type: 'daily', hour: 9, minute: 0 });

  await screen.unmount();
  await render(<ReminderSwitch />);
  await waitFor(() => expect(isOn()).toBe(true));
  await fireEvent(toggle(), 'valueChange', false);
  await waitFor(() => expect(mockPhone.scheduled.size).toBe(0));
});

test('허락하지 않으면 꺼진 채로 설정으로 가는 길을 보여준다', async () => {
  mockPhone.answer = false;
  await render(<ReminderSwitch />);
  await fireEvent(toggle(), 'valueChange', true);
  await waitFor(() => expect(screen.getByText(/휴대폰 설정에서 켜주세요/)).toBeTruthy());
  expect(isOn()).toBe(false);
  expect(mockPhone.scheduled.size).toBe(0);
});

if (mockPhone.android) {
  test('안드로이드 설정 화면에 보이는 알림 이름을 정하고, 알림을 그 이름으로 보낸다', async () => {
    await render(<ReminderSwitch />);
    await fireEvent(toggle(), 'valueChange', true);
    await waitFor(() => expect(mockPhone.scheduled.size).toBe(1));
    expect(mockPhone.channels.get('daily-word')?.name).toBe('매일 아침 9시 알림');
    expect(mockPhone.scheduled.get('daily-word')?.trigger).toMatchObject({ channelId: 'daily-word' });
  });
}
