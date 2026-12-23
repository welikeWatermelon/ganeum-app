import { addGuess, newRecord, type DayRecord } from '@/game/record';
import { resultMessage } from './resultMessage';

const play = (...scores: number[]): DayRecord =>
  scores.reduce(
    (r, score, i) => addGuess(r, { word: `단어${i}`, score, rank: null, correct: score === 100, at: 'T' }),
    newRecord({ puzzleNo: 1, date: '2026-12-24' }, 'T'),
  );

test('더 가까워진 순간만 적고, 단어는 하나도 넣지 않는다', () => {
  const message = resultMessage(play(12.7, 5, 35, 20, 42.1, 100));
  expect(message).toBe('가늠 12월 24일\n6번 만에 다 그렸어요\n12% → 35% → 42% → 100%');
  expect(message).not.toMatch(/단어\d/);
});

test('많이 가까워졌으면 다섯 번으로 줄이고 처음과 끝은 남긴다', () => {
  const last = resultMessage(play(1, 5, 9, 14, 20, 27, 33, 41, 58, 100)).split('\n')[2].split(' → ');
  expect(last).toHaveLength(5);
  expect(last[0]).toBe('1%');
  expect(last[4]).toBe('100%');
});

test('한 번에 맞혀도 된다', () => {
  expect(resultMessage(play(100))).toBe('가늠 12월 24일\n1번 만에 다 그렸어요\n100%');
});
