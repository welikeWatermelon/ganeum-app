import { useEffect, useState } from 'react';

import type { DayRecord } from '@/game/record';
import { loadAllRecords } from './storage';

/** 저장된 모든 기록. latest는 아직 저장 중일 수 있어서 저장된 것보다 먼저 쓴다. 읽는 동안은 null. */
export function useRecords(latest?: DayRecord): DayRecord[] | null {
  const [saved, setSaved] = useState<DayRecord[] | null>(null);
  useEffect(() => {
    void loadAllRecords().then(setSaved);
  }, []);
  if (!saved || !latest) return saved;
  return [...saved.filter((r) => r.puzzleNo !== latest.puzzleNo), latest];
}
