import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { Easing, useAnimatedProps, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { MOTION, useColors } from '@/theme/theme';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const LENGTH = 338;
const SHAPES = [
  'M2 4 C60 2 120 6 180 4 C240 2 300 5 340 3',
  'M2 3 C70 5 130 2 190 4 C250 6 300 3 340 4',
  'M2 4 C50 6 140 3 200 3 C260 4 310 6 340 4',
];

/** 목록 한 줄의 밑줄. 점수만큼 진하게 긋는다. 새로 적은 줄만 움직인다. */
export function Underline({ percent, index, animate }: { percent: number; index: number; animate?: boolean }) {
  const colors = useColors();
  const d = SHAPES[index % SHAPES.length];
  const common = { d, fill: 'none', strokeLinecap: 'round', strokeDasharray: [LENGTH, LENGTH + 10] } as const;
  const drawn = LENGTH * (1 - percent / 100);
  return (
    <Svg style={styles.line} width="100%" height={8} viewBox="0 0 342 8" preserveAspectRatio="none">
      <Path d={d} fill="none" stroke={colors.line} strokeWidth={1.5} strokeLinecap="round" />
      {percent > 0 &&
        (animate ? (
          <Growing {...common} stroke={colors.ink} strokeWidth={2.4} to={drawn} />
        ) : (
          <Path {...common} stroke={colors.ink} strokeWidth={2.4} strokeDashoffset={drawn} />
        ))}
    </Svg>
  );
}

function Growing({ to, ...path }: { to: number } & React.ComponentProps<typeof Path>) {
  const still = useReducedMotion();
  const offset = useSharedValue(still ? to : LENGTH);
  useEffect(() => {
    offset.set(still ? to : withTiming(to, { duration: MOTION.score, easing: Easing.out(Easing.cubic) }));
  }, [offset, to, still]);
  const animatedProps = useAnimatedProps(() => ({ strokeDashoffset: offset.get() }));
  return <AnimatedPath {...path} animatedProps={animatedProps} />;
}

const styles = StyleSheet.create({ line: { position: 'absolute', left: 0, bottom: 0 } });
