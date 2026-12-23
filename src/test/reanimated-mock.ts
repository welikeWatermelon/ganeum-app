/** 테스트에서는 '동작 줄이기'가 켜진 것처럼 움직임 없이 최종 상태만 그린다. */
import { View } from 'react-native';

const animation = { duration: () => animation, delay: () => animation, reduceMotion: () => animation };

function useSharedValue<T>(initial: T) {
  let value = initial;
  return { get: () => value, set: (next: T) => (value = next) };
}

module.exports = {
  __esModule: true,
  default: { View, createAnimatedComponent: <T,>(component: T) => component },
  Easing: { out: () => undefined, cubic: undefined },
  FadeIn: animation,
  SlideInDown: animation,
  ReduceMotion: { System: 'system' },
  useAnimatedProps: (build: () => object) => build(),
  useReducedMotion: () => true,
  useSharedValue,
  withTiming: <T,>(value: T) => value,
};
