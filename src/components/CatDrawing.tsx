import { memo, useEffect, useMemo } from 'react';
import Animated, { Easing, useAnimatedProps, useReducedMotion, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { paint, progressOf, VIEW_BOX, type Cat, type CatPath } from '@/cats/cats';
import { pathLength } from '@/cats/pathLength';
import { useScheme } from '@/theme/mode';
import { MOTION } from '@/theme/theme';

const AnimatedPath = Animated.createAnimatedComponent(Path);

type Props = {
  cat: Cat;
  percent: number;
  size: number;
  /** 이 %부터 그리기 시작한다. */
  from?: number;
  duration?: number;
  /** 제목도 읽어준다. 정답을 맞힌 뒤에만 켠다. */
  named?: boolean;
};

/** 점수만큼 그려지는 고양이. percent가 오르면 그려져 있던 데서 이어 그린다. */
export const CatDrawing = memo(function CatDrawing({ cat, percent, size, from = 0, duration = MOTION.cat, named = false }: Props) {
  const scheme = useScheme();
  const still = useReducedMotion() || duration === 0;
  const drawn = useSharedValue(still ? percent : from);

  useEffect(() => {
    drawn.set(still ? percent : withTiming(percent, { duration, easing: Easing.out(Easing.cubic) }));
  }, [drawn, percent, still, duration]);

  // 곡선을 잘게 나눠 잰 길이는 실제보다 조금 짧다. 끝이 비지 않게 1을 더한다
  const strokes = useMemo(
    () =>
      cat.paths.flatMap((path) => {
        const look = paint(path, scheme, size);
        return look ? [{ path, look, length: path.t === 'line' ? Math.ceil(pathLength(path.d)) + 1 : 0 }] : [];
      }),
    [cat, scheme, size],
  );

  const label = `${percent}%까지 그려진 고양이${named ? `, ${cat.title}` : ''}`;
  return (
    <Svg width={size} height={size} viewBox={VIEW_BOX} accessible accessibilityRole="image" accessibilityLabel={label}>
      {strokes.map(({ path, look, length }, i) => {
        // 이번 점수에 닿지 않는 선은 만들지 않고, 이미 다 그려진 선은 움직이지 않는다
        if (progressOf(percent, path) === 0) return null;
        const shape = { d: path.d, strokeLinecap: 'round', strokeLinejoin: 'round', strokeDasharray: length ? [length, length + 10] : undefined, ...look } as const;
        if (still || progressOf(from, path) === 1) return <Path key={i} {...shape} {...partOf(percent, path, length)} />;
        return <MovingPath key={i} shape={{ ...shape, ...partOf(from, path, length) }} path={path} length={length} drawn={drawn} />;
      })}
    </Svg>
  );
});

type Shape = React.ComponentProps<typeof Path>;

function MovingPath({ shape, path, length, drawn }: { shape: Shape; path: CatPath; length: number; drawn: SharedValue<number> }) {
  const { t, s, e } = path;
  const animatedProps = useAnimatedProps(() => partOf(drawn.get(), { t, s, e }, length));
  return <AnimatedPath {...shape} animatedProps={animatedProps} />;
}

/** 선은 진행한 만큼 긋고, 면은 진행한 만큼 진해진다. 값이 그대로인 선은 reanimated가 건너뛰므로 배열처럼 매번 새로 만들어지는 값을 넣지 않는다. */
function partOf(percent: number, path: Pick<CatPath, 't' | 's' | 'e'>, length: number): Pick<Shape, 'fillOpacity' | 'strokeOpacity' | 'strokeDashoffset'> {
  'worklet';
  const progress = progressOf(percent, path);
  if (path.t === 'fill') return { fillOpacity: progress, strokeOpacity: progress };
  // 진행도가 0이어도 둥근 선 끝 때문에 점이 찍혀서 아예 숨긴다
  return { strokeDashoffset: length * (1 - progress), strokeOpacity: progress > 0 ? 1 : 0 };
}
