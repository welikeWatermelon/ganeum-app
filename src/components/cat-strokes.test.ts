import { CAT_STROKES, strokeProgress } from './cat-strokes';

test('0%면 아무 선도 없고 100%면 모두 그려진다', () => {
  expect(CAT_STROKES.map((s) => strokeProgress(0, s))).toEqual(CAT_STROKES.map(() => 0));
  expect(CAT_STROKES.map((s) => strokeProgress(100, s))).toEqual(CAT_STROKES.map(() => 1));
});

test('얼굴은 82%까지 나오지 않는다', () => {
  expect(CAT_STROKES.filter((s) => !s.outline).every((s) => strokeProgress(82, s) === 0)).toBe(true);
});

test('선은 빈틈없이 이어서 그려진다', () => {
  CAT_STROKES.forEach((s, i) => expect(s.from).toBe(i === 0 ? 0 : CAT_STROKES[i - 1].to));
});
