/** 그리는 순서. 점수가 from에서 to로 갈 때 그 선이 0에서 끝까지 그려진다. length는 path의 길이. */
export const CAT_STROKES = [
  { from: 0, to: 62, width: 3, length: 384.7, outline: true, d: 'M52 150 C30 148 24 118 36 92 C40 82 42 78 42 70 C38 52 38 34 42 18 C50 22 58 30 64 37 C74 34 86 34 96 37 C102 29 110 22 118 17 C123 34 122 54 118 70 C119 79 122 84 126 93 C137 118 132 147 108 150' },
  { from: 62, to: 72, width: 3, length: 75.7, outline: true, d: 'M108 150 C97 155 88 151 86 141 C84 151 74 152 72 142 C70 152 61 154 52 150' },
  { from: 72, to: 82, width: 3, length: 62.8, outline: true, d: 'M128 138 C147 145 158 129 149 115 C144 107 135 111 139 119' },
  { from: 82, to: 86, width: 6, length: 6, outline: false, d: 'M65 60 C65 62 65 64 65 66' },
  { from: 86, to: 90, width: 6, length: 6, outline: false, d: 'M95 60 C95 62 95 64 95 66' },
  { from: 90, to: 95, width: 2.4, length: 67.8, outline: false, d: 'M76 73 C79 71 82 71 84 73 C83 76 81 77 80 77 C78 77 77 75 76 73 C78 77 80 77 80 78 C79 84 73 84 70 80 C74 84 79 84 80 78 C81 84 87 84 90 80' },
  { from: 95, to: 96, width: 2, length: 19.3, outline: false, d: 'M52 73 C46 71 40 70 33 70' },
  { from: 96, to: 97, width: 2, length: 18.5, outline: false, d: 'M52 80 C46 81 40 82 34 84' },
  { from: 97, to: 98.5, width: 2, length: 19.3, outline: false, d: 'M108 73 C114 71 120 70 127 70' },
  { from: 98.5, to: 100, width: 2, length: 18.5, outline: false, d: 'M108 80 C114 81 120 82 126 84' },
] as const;

export type CatStroke = (typeof CAT_STROKES)[number];

export function strokeProgress(percent: number, stroke: Pick<CatStroke, 'from' | 'to'>): number {
  'worklet';
  return Math.min(1, Math.max(0, (percent - stroke.from) / (stroke.to - stroke.from)));
}
