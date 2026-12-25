import { CATS, SPECIAL_CATS, catFor, paint, progressOf, type Cat, type CatPath } from './cats';

const IDS = 'ice sing flip kev loaf gang glove toi march laugh guk sad arm lap cop smug hwang box pil wok sta sq shave key strt wink sofa bask boss belly'.split(' ');
const line: CatPath = { d: 'M0 0 L10 0', s: 0, e: 10, t: 'line', w: 2, c: 'ink' };
const fill: CatPath = { d: 'M0 0 L10 0 L10 10 Z', s: 82, e: 92, t: 'fill', light: 'ink', dark: null };

test('30장이 디자인 문서의 순서대로 있다', () => {
  expect(CATS.map((c) => c.id)).toEqual(IDS);
  expect(CATS.every((c) => c.title && c.caption && c.paths.length > 0)).toBe(true);
});

test('번호는 퍼즐 번호를 30으로 나눈 나머지다', () => {
  const id = (puzzleNo: number) => catFor({ puzzleNo, date: '2027-03-02' }).id;
  expect([1, 2, 29, 30, 31, 60].map(id)).toEqual(['sing', 'flip', 'belly', 'ice', 'sing', 'ice']);
});

test('특별한 날에는 그날 그림이 먼저다', () => {
  const seollal = { ...CATS[0], id: 'seollal', dates: ['2027-02-06', '2027-02-07'] } as Cat & { dates: string[] };
  expect(catFor({ puzzleNo: 5, date: '2027-02-07' }, [seollal]).id).toBe('seollal');
  expect(catFor({ puzzleNo: 5, date: '2027-02-08' }, [seollal]).id).toBe('gang');
});

test('특별한 날의 날짜는 모양이 맞고 겹치지 않는다', () => {
  const dates = SPECIAL_CATS.flatMap((c) => c.dates);
  expect(dates.every((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))).toBe(true);
  expect(new Set(dates).size).toBe(dates.length);
});

test('진행도는 시작 전 0, 끝난 뒤 1이다', () => {
  expect([0, 5, 10, 99].map((p) => progressOf(p, line))).toEqual([0, 0.5, 1, 1]);
  expect([95, 95.3, 96].map((p) => progressOf(p, { s: 95.3, e: 95.3 }))).toEqual([0, 1, 1]);
});

test('모든 그림이 0%에서는 비어 있고 100%에서 완성되며, 얼굴 앞까지는 82%에 끝난다', () => {
  for (const { paths } of [...CATS, ...SPECIAL_CATS]) {
    expect(paths.every((p) => progressOf(0, p) === 0)).toBe(true);
    expect(paths.every((p) => progressOf(100, p) === 1)).toBe(true);
    expect(paths.filter((p) => p.s < 82).every((p) => p.e <= 82)).toBe(true);
  }
});

test('200pt보다 작으면 선을 1.5배로 그리고 테두리(ring)는 그대로 둔다', () => {
  expect(paint(line, 'light', 172)).toMatchObject({ stroke: '#242424', strokeWidth: 3 });
  expect(paint(line, 'light', 200)).toMatchObject({ strokeWidth: 2 });
  const ring: CatPath = { ...fill, light: 'bg', dark: 'ink', ring: 2.7 };
  expect(paint(ring, 'dark', 172)).toEqual({ fill: '#F2F2F2', stroke: '#161616', strokeWidth: 2.7 });
  expect(paint(ring, 'light', 172)).toEqual({ fill: '#FFFFFF', stroke: undefined, strokeWidth: undefined });
});

test('화면 모드에 없는 면과 선은 그리지 않는다', () => {
  expect(paint(fill, 'dark', 268)).toBeNull();
  expect(paint({ ...line, only: 'dark' }, 'light', 268)).toBeNull();
  expect(paint({ ...line, only: 'dark', c: 'sub' }, 'dark', 268)).toMatchObject({ stroke: '#BDBDBD' });
});

test('회색 코는 ink 테두리를 두른다', () => {
  expect(paint({ ...fill, light: 'gray', dark: 'gray', w: 1.2 }, 'light', 268)).toEqual({ fill: '#A8A8A8', stroke: '#242424', strokeWidth: 1.2 });
});
