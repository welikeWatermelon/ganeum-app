import { CATS } from './cats';
import { pathLength } from './pathLength';

test('직선과 곡선의 길이를 잰다', () => {
  expect(pathLength('M0 0 L30 40')).toBeCloseTo(50);
  expect(pathLength('M0 0 L10 0 L10 10 Z')).toBeCloseTo(34.14, 1);
  // 반지름 100인 사분원
  expect(pathLength('M100 0 C100 55.228 55.228 100 0 100')).toBeCloseTo(157.08, 0);
});

test('30장의 모든 선을 잴 수 있다', () => {
  const lengths = CATS.flatMap((c) => c.paths.filter((p) => p.t === 'line').map((p) => pathLength(p.d)));
  expect(lengths.every((l) => Number.isFinite(l) && l > 0)).toBe(true);
});
