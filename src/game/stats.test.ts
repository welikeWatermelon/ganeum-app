import { newRecord, type DayRecord } from './record';
import { currentStreak, getStats, monthDays, todayInKorea } from './stats';

const day = (puzzleNo: number, tries: number, solved = true): DayRecord => ({
  ...newRecord({ puzzleNo, date: `2026-12-${String(puzzleNo).padStart(2, '0')}` }, 'T0'),
  result: solved ? 'solved' : 'playing',
  guesses: Array.from({ length: tries }, (_, i) => ({ word: `${i}`, score: 1, rank: null, correct: false, at: 'T0' })),
});

test('맞힌 날만 통계에 넣는다', () => {
  expect(getStats([day(1, 10), day(2, 5), day(3, 90, false), day(4, 6)])).toEqual({ solved: 3, average: 7, fewest: 5 });
  expect(getStats([])).toEqual({ solved: 0, average: null, fewest: null });
});

test('연속 기록은 오늘을 아직 못 맞혔어도 끊기지 않고, 하루를 놓치면 끊긴다', () => {
  expect(currentStreak([day(3, 1), day(4, 1), day(5, 1)], 5)).toBe(3);
  expect(currentStreak([day(3, 1), day(4, 1), day(5, 9, false)], 5)).toBe(2);
  expect(currentStreak([day(1, 1), day(2, 1), day(4, 1)], 4)).toBe(1);
  expect(currentStreak([day(1, 1), day(2, 1)], 4)).toBe(0);
  expect(currentStreak([], 1)).toBe(0);
});

test('달력은 일요일부터 시작하고 빈칸을 채운다', () => {
  const days = monthDays('2026-12'); // 12월 1일은 화요일
  expect(days.slice(0, 3)).toEqual([null, null, '2026-12-01']);
  expect(days.length % 7).toBe(0);
  expect(days.filter(Boolean)).toHaveLength(31);
  expect(monthDays('2028-02').filter(Boolean)).toHaveLength(29);
});

test('오늘은 한국 자정에 바뀐다', () => {
  const clock = jest.spyOn(Date, 'now');
  clock.mockReturnValue(Date.parse('2026-12-26T14:59:59Z'));
  expect(todayInKorea()).toBe('2026-12-26');
  clock.mockReturnValue(Date.parse('2026-12-26T15:00:00Z'));
  expect(todayInKorea()).toBe('2026-12-27');
  clock.mockRestore();
});
