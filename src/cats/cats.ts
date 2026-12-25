import type { Scheme } from '@/theme/mode';
import everyday from './cats.json';
import special from './special.json';

type ColorName = 'bg' | 'ink' | 'sub' | 'gray';

type Range = { /** 그리기 시작하는 %, 다 그려지는 % */ s: number; e: number };
type Line = Range & { t: 'line'; d: string; w: number; c: ColorName; /** 이 화면 모드에서만 그린다 */ only?: Scheme };
/** 색이 null이면 그 화면 모드에서는 그리지 않는다. ring은 어두운 화면에서만 두르는 배경색 테두리. */
type Fill = Range & { t: 'fill'; d: string; w?: number; ring?: number; light: ColorName | null; dark: ColorName | null };

export type CatPath = Line | Fill;
export type Cat = { id: string; title: string; caption: string; paths: CatPath[] };
/** dates는 '2027-02-07'처럼 한국 날짜. */
export type SpecialCat = Cat & { dates: string[] };

export const CATS = everyday.cats as unknown as Cat[];
export const SPECIAL_CATS = special.cats as unknown as SpecialCat[];
export const VIEW_BOX = everyday.viewBox;

/** 모든 사람이 같은 날 같은 고양이를 보도록 문제 번호와 날짜로만 고른다. 특별한 날이 먼저다. */
export function catFor(puzzle: { puzzleNo: number; date: string }, specials = SPECIAL_CATS): Cat {
  return specials.find((c) => c.dates.includes(puzzle.date)) ?? CATS[puzzle.puzzleNo % CATS.length];
}

export function progressOf(percent: number, { s, e }: Range): number {
  'worklet';
  if (percent >= e) return 1; // 시작과 끝이 같은 점도 있어서 나누기 전에 확인한다
  return Math.max(0, (percent - s) / (e - s));
}

const SMALL = 200;

/** 선 하나를 어떤 색과 두께로 그릴지. 그리지 않는 선이면 null. */
export function paint(path: CatPath, scheme: Scheme, size: number) {
  const colors = everyday.colors[scheme];
  // 그림이 작으면 선이 너무 가늘어 보여서 굵게 그린다
  const scale = size < SMALL ? everyday.smallStroke : 1;
  if (path.t === 'line') {
    if (path.only && path.only !== scheme) return null;
    return { fill: 'none', stroke: colors[path.c], strokeWidth: path.w * scale };
  }
  const fill = path[scheme];
  if (!fill) return null;
  if (path.ring && scheme === 'dark') return { fill: colors[fill], stroke: colors.bg, strokeWidth: path.ring };
  return { fill: colors[fill], stroke: path.w ? colors.ink : undefined, strokeWidth: path.w && path.w * scale };
}
