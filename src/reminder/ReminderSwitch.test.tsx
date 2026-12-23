import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import * as Notifications from 'expo-notifications';

import { ReminderSwitch } from './ReminderSwitch';

const mockPhone = { granted: false, answer: true, scheduled: new Map<string, { trigger: object }>() };

jest.mock('expo-notifications', () => ({
  SchedulableTriggerInputTypes: { DAILY: 'daily' },
  getPermissionsAsync: jest.fn(async () => ({ granted: mockPhone.granted })),
  requestPermissionsAsync: jest.fn(async () => ({ granted: (mockPhone.granted = mockPhone.answer) })),
  getAllScheduledNotificationsAsync: jest.fn(async () => [...mockPhone.scheduled.keys()].map((identifier) => ({ identifier }))),
  scheduleNotificationAsync: jest.fn(async (n: { identifier: string; trigger: object }) => void mockPhone.scheduled.set(n.identifier, n)),
  cancelScheduledNotificationAsync: jest.fn(async (id: string) => void mockPhone.scheduled.delete(id)),
}));

const toggle = () => screen.getByLabelText('매일 아침 9시에 알림');

beforeEach(() => {
  mockPhone.granted = false;
  mockPhone.answer = true;
  mockPhone.scheduled.clear();
  jest.mocked(Notifications.requestPermissionsAsync).mockClear();
});

test('켜기 전에는 허락을 묻지 않고, 켜면 매일 9시 알림 하나만 예약한다', async () => {
  await render(<ReminderSwitch />);
  expect(Notifications.requestPermissionsAsync).not.toHaveBeenCalled();
  expect(toggle().props.value).toBe(false);
  await fireEvent(toggle(), 'valueChange', true);
  await waitFor(() => expect(mockPhone.scheduled.size).toBe(1));
  expect(mockPhone.scheduled.get('daily-word')?.trigger).toEqual({ type: 'daily', hour: 9, minute: 0 });

  await screen.unmount();
  await render(<ReminderSwitch />);
  await waitFor(() => expect(toggle().props.value).toBe(true));
  await fireEvent(toggle(), 'valueChange', false);
  await waitFor(() => expect(mockPhone.scheduled.size).toBe(0));
});

test('허락하지 않으면 꺼진 채로 설정으로 가는 길을 보여준다', async () => {
  mockPhone.answer = false;
  await render(<ReminderSwitch />);
  await fireEvent(toggle(), 'valueChange', true);
  await waitFor(() => expect(screen.getByText(/아이폰 설정에서 켜주세요/)).toBeTruthy());
  expect(toggle().props.value).toBe(false);
  expect(mockPhone.scheduled.size).toBe(0);
});
