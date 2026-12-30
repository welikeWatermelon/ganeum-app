import { Text, type TextProps } from 'react-native';

import { FONTS, useColors, type Colors } from '@/theme/theme';

type Props = TextProps & {
  size: number;
  line?: number;
  weight?: keyof typeof FONTS;
  color?: keyof Colors;
  center?: boolean;
};

export function Txt({ size, line, weight = 500, color = 'ink', center, style, ...rest }: Props) {
  const colors = useColors();
  return (
    <Text
      maxFontSizeMultiplier={1.4}
      lineBreakStrategyIOS="hangul-word" // '볼 수 있어/요'처럼 낱말 중간에서 줄이 바뀌지 않게
      {...rest}
      style={[
        { fontFamily: FONTS[weight], fontSize: size, lineHeight: line, color: colors[color], includeFontPadding: false }, // 안드로이드가 글자 위아래에 더하는 여백을 뺀다
        center && { textAlign: 'center' },
        style,
      ]}
    />
  );
}

/** 손글씨 글꼴은 띄어쓰기가 넓어서 공백만 작게 넣는다. */
export function HandTxt({ children, size, ...rest }: Omit<Props, 'children' | 'weight'> & { children: string }) {
  return (
    <Txt weight="hand" size={size} accessibilityLabel={children} {...rest}>
      {children.split(' ').flatMap((word, i) =>
        i === 0 ? [word] : [<Txt key={i} weight="hand" size={size * 0.55}>{' '}</Txt>, word],
      )}
    </Txt>
  );
}
