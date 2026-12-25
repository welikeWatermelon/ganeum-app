import { render, screen } from '@testing-library/react-native';
import { Path } from 'react-native-svg';

import { CATS, type Cat } from '@/cats/cats';
import { setMode } from '@/theme/mode';
import { CatDrawing } from './CatDrawing';

jest.mock('react-native-svg', () => {
  const { View } = jest.requireActual('react-native');
  return { __esModule: true, default: View, Path: jest.fn(() => null) };
});
const drawn = () => jest.mocked(Path).mock.calls.map(([props]) => props as Record<string, unknown>);

const cat: Cat = {
  id: 'x', title: '제목', caption: '한마디',
  paths: [
    { d: 'M0 0 L100 0', s: 0, e: 50, t: 'line', w: 2, c: 'ink' },
    { d: 'M0 0 L10 0', s: 50, e: 60, t: 'line', w: 2, c: 'sub', only: 'dark' },
    { d: 'M0 0 L9 9 Z', s: 80, e: 90, t: 'fill', light: 'ink', dark: 'bg' },
  ],
};

beforeEach(() => {
  jest.mocked(Path).mockClear();
  setMode('light');
});

test('0%에서는 아무 선도 그리지 않는다', async () => {
  await render(<CatDrawing cat={cat} percent={0} size={172} />);
  expect(drawn()).toHaveLength(0);
});

test('선은 진행한 만큼 긋고 면은 그만큼 진해진다', async () => {
  await render(<CatDrawing cat={cat} percent={25} size={268} />);
  expect(drawn()).toEqual([expect.objectContaining({ stroke: '#242424', strokeWidth: 2, strokeDasharray: [101, 111], strokeDashoffset: 50.5 })]);
  jest.mocked(Path).mockClear();
  await screen.rerender(<CatDrawing cat={cat} percent={85} size={268} />);
  expect(drawn()).toHaveLength(2);
  expect(drawn()[1]).toMatchObject({ fill: '#242424', fillOpacity: 0.5 });
});

test('어두운 화면에서만 그리는 선이 있다', async () => {
  setMode('dark');
  await render(<CatDrawing cat={cat} percent={100} size={268} />);
  expect(drawn().map((p) => p.stroke ?? p.fill)).toEqual(['#F2F2F2', '#BDBDBD', '#161616']);
});

test('제목은 named일 때만 읽는다', async () => {
  await render(<CatDrawing cat={CATS[0]} percent={52} size={172} />);
  expect(screen.getByLabelText('52%까지 그려진 고양이')).toBeTruthy();
  await screen.rerender(<CatDrawing cat={CATS[0]} percent={100} size={268} named />);
  expect(screen.getByLabelText('100%까지 그려진 고양이, 꽁꽁 얼어붙은 한강 위로')).toBeTruthy();
});
