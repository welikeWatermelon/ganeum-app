import AsyncStorage from '@react-native-async-storage/async-storage';

import { newRecord } from '@/game/record';
import { getInstallId, loadPuzzle, loadRecord, saveRecord } from './storage';

beforeEach(() => AsyncStorage.clear());

test('기기 ID는 한 번 만들면 계속 같다', async () => {
  const [a, b] = await Promise.all([getInstallId(), getInstallId()]);
  expect(a).toMatch(/^[0-9a-f-]{36}$/);
  expect(b).toBe(a);
  expect(await AsyncStorage.getItem('installId')).toBe(a);
});

test('기록은 문제 번호별로 저장한다', async () => {
  const r = newRecord({ puzzleNo: 5, date: '2026-12-30' }, 'T0');
  await saveRecord(r);
  expect(await loadRecord(5)).toEqual(r);
  expect(await loadRecord(6)).toBeNull();
});

test('깨진 값은 없는 것으로 다룬다', async () => {
  await AsyncStorage.setItem('record:5', '{');
  await AsyncStorage.setItem('puzzle', '{');
  expect(await loadRecord(5)).toBeNull();
  expect(await loadPuzzle()).toBeNull();
});
