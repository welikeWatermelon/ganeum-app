import { bestPercent, toPercent } from './score';

test.each([
  [46.99, false, 46],
  [0.99, false, 0],
  [-3.2, false, 0],
  [99.99, false, 99],
  [100, false, 99],
  [100, true, 100],
])('%p점, 정답 %p → %p%%', (score, correct, want) => {
  expect(toPercent(score, correct)).toBe(want);
});

test('그날 최고 점수를 구한다', () => {
  expect(bestPercent([])).toBe(0);
  expect(bestPercent([{ score: 12.3, correct: false }, { score: 52.9, correct: false }, { score: 40, correct: false }])).toBe(52);
});
