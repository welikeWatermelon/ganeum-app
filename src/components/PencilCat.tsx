import { useEffect } from 'react';
import Animated, { Easing, useAnimatedProps, useReducedMotion, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';
import Svg, { G, Path } from 'react-native-svg';

import { MOTION, useColors } from '@/theme/theme';
import { CAT_STROKES, strokeProgress, type CatStroke } from './cat-strokes';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const OUTLINE = CAT_STROKES.filter((s) => s.outline);

type Props = {
  percent: number;
  size: number;
  /** 이 %부터 그리기 시작한다. */
  from?: number;
  duration?: number;
};

/** 같은 %를 처음부터 다시 그리려면 key를 바꾼다. */
export function PencilCat({ percent, size, from = 0, duration = MOTION.cat }: Props) {
  const colors = useColors();
  const still = useReducedMotion() || duration === 0;
  const drawn = useSharedValue(still ? percent : from);

  useEffect(() => {
    drawn.set(still ? percent : withTiming(percent, { duration, easing: Easing.out(Easing.cubic) }));
  }, [drawn, percent, still, duration]);

  return (
    <Svg width={size} height={size} viewBox="0 0 170 170" accessible accessibilityRole="image" accessibilityLabel={`${percent}%까지 그려진 고양이`}>
      {OUTLINE.map((s) => (
        <Path key={s.d} d={s.d} fill="none" stroke={colors.dot} strokeWidth={1.6} strokeLinecap="round" strokeDasharray={[0.5, 6]} />
      ))}
      <G transform="translate(2.2 -1.4) rotate(0.9 85 85)">
        {OUTLINE.map((s) => (
          <Stroke key={s.d} stroke={s} drawn={drawn} color={colors.sketch} width={1} />
        ))}
      </G>
      {CAT_STROKES.map((s) => (
        <Stroke key={s.d} stroke={s} drawn={drawn} color={colors.ink} width={s.width} />
      ))}
    </Svg>
  );
}

function Stroke({ stroke, drawn, color, width }: { stroke: CatStroke; drawn: SharedValue<number>; color: string; width: number }) {
  const { from, to, length } = stroke;
  const animatedProps = useAnimatedProps(() => {
    const progress = strokeProgress(drawn.get(), { from, to } as CatStroke);
    // 진행도가 0이어도 둥근 선 끝 때문에 점이 찍혀서 아예 숨긴다
    return { strokeDashoffset: length * (1 - progress), strokeOpacity: progress > 0 ? 1 : 0 };
  });
  return (
    <AnimatedPath
      d={stroke.d}
      fill="none"
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray={[length, length + 10]}
      animatedProps={animatedProps}
    />
  );
}
