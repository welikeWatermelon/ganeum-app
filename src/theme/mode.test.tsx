import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, renderHook } from '@testing-library/react-native';
import * as ReactNative from 'react-native';

import { loadMode, setMode, useScheme } from './mode';
import { useColors } from './theme';

const native = jest.spyOn(ReactNative.Appearance, 'setColorScheme').mockImplementation(() => {});
const device = jest.spyOn(ReactNative, 'useColorScheme');
const show = async () => (await renderHook(() => ({ scheme: useScheme(), bg: useColors().bg }))).result;

beforeEach(async () => {
  await AsyncStorage.clear();
  device.mockReturnValue('dark');
});

test('처음에는 아이폰이 어두운 모드여도 밝다', async () => {
  await act(async () => loadMode());
  const result = await show();
  expect(result.current).toEqual({ scheme: 'light', bg: '#FFFFFF' });
  expect(native).toHaveBeenLastCalledWith('light');
});

test('고른 모드는 다시 켜도 남는다', async () => {
  const result = await show();
  await act(async () => setMode('dark'));
  expect(result.current).toEqual({ scheme: 'dark', bg: '#161616' });
  expect(await AsyncStorage.getItem('mode')).toBe('dark');
  await act(async () => loadMode());
  expect(result.current.scheme).toBe('dark');
});

test("'기기 설정'을 고르면 아이폰을 따른다", async () => {
  await act(async () => setMode('auto'));
  expect((await show()).current.scheme).toBe('dark');
  device.mockReturnValue('light');
  expect((await show()).current.scheme).toBe('light');
});

test('모르는 값이 저장돼 있으면 밝게 연다', async () => {
  await AsyncStorage.setItem('mode', '보라');
  await act(async () => loadMode());
  expect((await show()).current.scheme).toBe('light');
});
