import { StyleSheet } from 'react-native';
import Svg, { G, Path } from 'react-native-svg';

import { useColors } from '@/theme/theme';

const FIELD = 'M9 6 C90 3 250 7 333 4 C340 5 339 12 338 26 C337 40 341 47 334 50 C240 53 100 48 10 51 C3 50 5 42 5 28 C5 14 2 8 13 4';
const BUTTON = 'M10 5.9 C100 2.9 250 6.9 330 3.9 C340 5.9 337 13.8 338 27.5 C339 41.3 340 48.1 331 51.1 C230 53.1 110 49.1 12 52.1 C3 50.1 5 41.3 5 28.5 C5 13.8 2 7.9 14 4.9';
const CONFIRM = 'M8 5 C28 3 52 4 66 5 C71 7 69 14 70 22 C70 32 71 37 65 39 C46 41 24 38 9 40 C3 38 5 30 4 21 C4 12 2 7 12 4';

/** 삐뚤빼뚤한 테두리. 부모 크기에 맞춰 늘어난다. */
export function SketchFrame({ shape, filled }: { shape: 'field' | 'button' | 'confirm'; filled?: boolean }) {
  const colors = useColors();
  const d = { field: FIELD, button: BUTTON, confirm: CONFIRM }[shape];
  const box = shape === 'confirm' ? '0 0 74 44' : '0 0 344 56';
  return (
    <Svg style={StyleSheet.absoluteFill} pointerEvents="none" width="100%" height="100%" viewBox={box} preserveAspectRatio="none">
      {filled ? (
        <Path d={d} fill={colors.ink} />
      ) : (
        <>
          <Path d={d} fill="none" stroke={colors.ink} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
          <G transform="translate(1.5 -1.2) rotate(0.35 172 28)">
            <Path d={d} fill="none" stroke={colors.sketch} strokeWidth={1} strokeLinecap="round" strokeLinejoin="round" />
          </G>
        </>
      )}
    </Svg>
  );
}

const DAY = 'M16 2.5 C24 1.5 30 7.5 29.4 16 C29.6 24 24 30 15.5 29.4 C7.5 29.6 1.8 24 2.4 15.5 C2.2 8 8 2 18 2.6';

/** 달력에서 맞힌 날은 채우고, 풀다 만 날은 점선으로 두른다. */
export function SketchDay({ solved }: { solved: boolean }) {
  const colors = useColors();
  return (
    <Svg style={StyleSheet.absoluteFill} pointerEvents="none" width="100%" height="100%" viewBox="0 0 32 32">
      <Path d={DAY} fill={solved ? colors.ink : 'none'} stroke={solved ? colors.ink : colors.dot} strokeWidth={1.6} strokeLinecap="round" strokeDasharray={solved ? undefined : [0.5, 4]} />
    </Svg>
  );
}

const ICONS = {
  back: { size: 44, width: 2.4, d: 'M26 12 C22 16 18 19 15 22 C19 25 22 29 27 33' },
  next: { size: 44, width: 2.4, d: 'M18 12 C22 16 26 19 29 22 C25 25 22 29 17 33' },
  me: { size: 44, width: 1.9, d: 'M22 11 C27 10.5 29 14 28.5 17.5 C28 21 25 23 21.5 22.5 C18 22 16 19.5 16.5 16 C17 13 19 11 23 11.5 M11.5 33 C12 28 16 26 22 26 C28 26 32 28 32.5 33' },
  notice: { size: 24, width: 2, d: 'M12 3 C18 3 21 7 21 12 C21 18 17 21 12 21 C6 21 3 17 3 12 C3 7 7 3 13 3.5 M12 7.5 C12 9.5 12 11 12 13 M12 16.6 L12 16.8' },
};

export function SketchIcon({ name }: { name: keyof typeof ICONS }) {
  const colors = useColors();
  const icon = ICONS[name];
  return (
    <Svg width={icon.size} height={icon.size} viewBox={`0 0 ${icon.size} ${icon.size}`}>
      <Path d={icon.d} fill="none" stroke={colors.ink} strokeWidth={icon.width} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
