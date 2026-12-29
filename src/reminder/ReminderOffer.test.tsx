import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import { isReminderOn, turnOnReminder } from './reminder';
import { ReminderOffer } from './ReminderOffer';

jest.mock('./reminder', () => ({ isReminderOn: jest.fn(async () => false), turnOnReminder: jest.fn(async () => true) }));

const QUESTION = '매일 아침 9시에 새 단어를 알려드릴까요?';
const open = async () => {
  await render(<ReminderOffer />);
  await act(async () => {}); // 저장된 값을 읽을 시간
};

beforeEach(async () => {
  jest.clearAllMocks();
  jest.mocked(isReminderOn).mockResolvedValue(false);
  jest.mocked(turnOnReminder).mockResolvedValue(true);
  await AsyncStorage.clear();
});

test('괜찮다고 하면 아이폰 허락 창 없이 닫히고 다시 묻지 않는다', async () => {
  await open();
  await waitFor(() => expect(screen.getByText(QUESTION)).toBeTruthy());
  await fireEvent.press(screen.getByText('괜찮아요'));
  expect(screen.queryByText(QUESTION)).toBeNull();
  expect(turnOnReminder).not.toHaveBeenCalled();
  await screen.unmount();
  await open();
  expect(screen.queryByText(QUESTION)).toBeNull();
});

test('알려달라고 하면 알림을 켜고 다시 묻지 않는다', async () => {
  await open();
  await waitFor(() => expect(screen.getByText(QUESTION)).toBeTruthy());
  await fireEvent.press(screen.getByText('알려주세요'));
  await waitFor(() => expect(screen.getByText('매일 아침 9시에 알려드릴게요')).toBeTruthy());
  expect(turnOnReminder).toHaveBeenCalledTimes(1);
  await screen.unmount();
  await open();
  expect(screen.queryByText(/아침 9시/)).toBeNull();
});

test('아이폰에서 허락하지 않으면 나중에 켤 곳을 알려준다', async () => {
  jest.mocked(turnOnReminder).mockResolvedValue(false);
  await open();
  await waitFor(() => expect(screen.getByText(QUESTION)).toBeTruthy());
  await fireEvent.press(screen.getByText('알려주세요'));
  await waitFor(() => expect(screen.getByText('마이페이지에서 언제든 켤 수 있어요')).toBeTruthy());
});

test('이미 알림을 켰으면 묻지 않는다', async () => {
  jest.mocked(isReminderOn).mockResolvedValue(true);
  await open();
  expect(screen.queryByText(QUESTION)).toBeNull();
});
