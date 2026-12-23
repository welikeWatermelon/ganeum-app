import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';
import { Appearance, useColorScheme } from 'react-native';

export const MODES = ['auto', 'light', 'dark'] as const;
export type Mode = (typeof MODES)[number];

let mode: Mode = 'auto';
const listeners = new Set<() => void>();

function apply(next: Mode) {
  mode = next;
  Appearance.setColorScheme?.(next); // 키보드와 공유 창 같은 아이폰 화면도 같이 바뀐다
  listeners.forEach((notify) => notify());
}

/** 첫 화면이 다른 색으로 번쩍이지 않게, 화면을 그리기 전에 부른다. */
export async function loadMode(): Promise<void> {
  const saved = await AsyncStorage.getItem('mode').catch(() => null);
  const found = MODES.find((m) => m === saved);
  if (found && found !== 'auto') apply(found);
}

export function setMode(next: Mode) {
  apply(next);
  AsyncStorage.setItem('mode', next).catch(() => {});
}

const subscribe = (notify: () => void) => {
  listeners.add(notify);
  return () => listeners.delete(notify);
};

export const useMode = () => useSyncExternalStore(subscribe, () => mode);

/** 지금 보여줄 색. 고른 것이 없으면 기기 설정을 따른다. */
export function useScheme(): 'light' | 'dark' {
  const device = useColorScheme();
  const chosen = useMode();
  if (chosen !== 'auto') return chosen;
  return device === 'dark' ? 'dark' : 'light';
}
