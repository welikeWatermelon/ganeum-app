import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';

import type { Puzzle } from '@/api/client';
import { parseRecord, type DayRecord } from '@/game/record';

let installId: Promise<string> | undefined;

/** 광고 ID나 기기 정보가 아니라 앱이 만든 무작위 값이다. 앱을 지우면 사라진다. */
export function getInstallId(): Promise<string> {
  installId ??= (async () => {
    const saved = await AsyncStorage.getItem('installId').catch(() => null);
    if (saved) return saved;
    const created = Crypto.randomUUID();
    await AsyncStorage.setItem('installId', created).catch(() => {});
    return created;
  })();
  return installId;
}

export const loadRecord = async (puzzleNo: number) =>
  parseRecord(await AsyncStorage.getItem(`record:${puzzleNo}`).catch(() => null));

export const saveRecord = (record: DayRecord) =>
  AsyncStorage.setItem(`record:${record.puzzleNo}`, JSON.stringify(record));

/** 인터넷이 없을 때도 오늘 하던 기록을 열 수 있게 마지막 문제 정보를 남긴다. */
export const savePuzzle = (puzzle: Puzzle) => AsyncStorage.setItem('puzzle', JSON.stringify(puzzle));

export async function loadPuzzle(): Promise<Puzzle | null> {
  try {
    const p = JSON.parse((await AsyncStorage.getItem('puzzle')) ?? '') as Puzzle;
    return Number.isInteger(p.puzzleNo) && typeof p.nextPuzzleAt === 'string' ? p : null;
  } catch {
    return null;
  }
}

export const hasSeenRules = async () => (await AsyncStorage.getItem('rulesSeen').catch(() => null)) === '1';
export const markRulesSeen = () => AsyncStorage.setItem('rulesSeen', '1').catch(() => {});
