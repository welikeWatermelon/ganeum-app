import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, renderHook } from '@testing-library/react-native';
import { Appearance } from 'react-native';

import { loadMode, setMode, useScheme } from './mode';
import { useColors } from './theme';

test('고른 모드가 기기 설정보다 먼저고, 다시 켜도 남는다', async () => {
  const native = jest.spyOn(Appearance, 'setColorScheme').mockImplementation(() => {});
  const { result } = await renderHook(() => ({ scheme: useScheme(), colors: useColors() }));
  expect(result.current.scheme).toBe('light');
  await act(async () => setMode('dark'));
  expect(result.current.scheme).toBe('dark');
  expect(result.current.colors.bg).toBe('#161616');
  expect(native).toHaveBeenLastCalledWith('dark');
  expect(await AsyncStorage.getItem('mode')).toBe('dark');

  await act(async () => setMode('auto'));
  expect(result.current.scheme).toBe('light');

  await AsyncStorage.setItem('mode', 'dark');
  await act(async () => loadMode());
  expect(result.current.scheme).toBe('dark');
  await AsyncStorage.setItem('mode', '이상한 값');
  await act(async () => loadMode()); // 모르는 값은 무시한다
  await act(async () => setMode('auto'));
});
