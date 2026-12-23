import { useWindowDimensions } from 'react-native';

import { useScheme } from './mode';

const light = {
  bg: '#FFFFFF',
  ink: '#242424',
  onInk: '#FFFFFF',
  sub: '#5F5F5F',
  placeholder: '#6E6E6E',
  line: '#D6D6D6',
  dot: '#B9B9B9',
  sketch: '#6A6A6A',
  dim: 'rgba(36,36,36,0.45)',
};

export type Colors = typeof light;

const dark: Colors = {
  bg: '#161616',
  ink: '#F2F2F2',
  onInk: '#161616',
  sub: '#ABABAB',
  placeholder: '#9C9C9C',
  line: '#444444',
  dot: '#6A6A6A',
  sketch: '#A0A0A0',
  dim: 'rgba(0,0,0,0.6)',
};

export const useColors = (): Colors => (useScheme() === 'dark' ? dark : light);

const regular = { small: false, score: 88, scoreLine: 84, percent: 44, cat: 172, startCat: 196, homeCat: 132, resultCat: 252, row: 50 };
const small = { small: true, score: 68, scoreLine: 64, percent: 34, cat: 132, startCat: 120, homeCat: 96, resultCat: 190, row: 44 };

/** 높이 700 미만인 아이폰(SE 등)은 점수와 그림을 줄인다. */
export const useSizes = () => (useWindowDimensions().height < 700 ? small : regular);

export const SPACE = 24;

export const MOTION = { cat: 600, score: 400, row: 200, solve: 1200, reveal: 200, sheet: 250 };

export const FONTS = {
  400: 'IBMPlexSansKR_400Regular',
  500: 'IBMPlexSansKR_500Medium',
  600: 'IBMPlexSansKR_600SemiBold',
  hand: 'Gaegu_700Bold',
} as const;
