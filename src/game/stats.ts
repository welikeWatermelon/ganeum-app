import type { DayRecord } from './record';

export type Stats = { solved: number; average: number | null; fewest: number | null };

/** 맞힌 날만 센다. 못 맞힌 날을 넣으면 평균이 뜻 없는 숫자가 된다. */
export function getStats(records: DayRecord[]): Stats {
  const tries = records.filter((r) => r.result === 'solved').map((r) => r.guesses.length);
  if (tries.length === 0) return { solved: 0, average: null, fewest: null };
  return {
    solved: tries.length,
    average: Math.round(tries.reduce((sum, n) => sum + n, 0) / tries.length),
    fewest: Math.min(...tries),
  };
}

/** 문제 번호가 하루에 하나씩 늘어나므로 번호가 이어지면 날짜도 이어진다. */
export function currentStreak(records: DayRecord[], todayNo: number): number {
  const solved = new Set(records.filter((r) => r.result === 'solved').map((r) => r.puzzleNo));
  const last = solved.has(todayNo) ? todayNo : todayNo - 1; // 오늘은 아직 맞힐 시간이 남았다
  let no = last;
  while (solved.has(no)) no--;
  return last - no;
}

/** 'YYYY-MM' 한 달을 일요일부터 7칸씩. 앞뒤 빈칸은 null. */
export function monthDays(month: string): (string | null)[] {
  const [year, m] = month.split('-').map(Number);
  const before = new Date(Date.UTC(year, m - 1, 1)).getUTCDay();
  const count = new Date(Date.UTC(year, m, 0)).getUTCDate();
  const days = Array.from({ length: count }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`);
  const cells = [...Array<null>(before).fill(null), ...days];
  return [...cells, ...Array<null>((7 - (cells.length % 7)) % 7).fill(null)];
}

export function moveMonth(month: string, by: number): string {
  const [year, m] = month.split('-').map(Number);
  return new Date(Date.UTC(year, m - 1 + by, 1)).toISOString().slice(0, 7);
}

/** 문제가 한국 자정에 바뀌므로 달력의 오늘도 한국 날짜로 정한다. */
export const todayInKorea = () => new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
