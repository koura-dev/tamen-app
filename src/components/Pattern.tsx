import { useWindowDimensions, View } from 'react-native';
import Svg, { Line } from 'react-native-svg';
import { tokens } from '../theme/tokens';

type PatternProps = {
  height: number;
  color: string;
};

export function Pattern({ height, color }: PatternProps) {
  const { width } = useWindowDimensions();
  const lineCount = Math.ceil((width + height) / tokens.sizes.patternSpacing);
  return (
    <View pointerEvents="none" style={{ position: 'absolute', inset: 0 }}>
      <Svg width={width} height={height}>
        {Array.from({ length: lineCount }, (_, index) => {
          const offset = index * tokens.sizes.patternSpacing - height;
          return (
            <Line
              key={`a-${index}`}
              x1={offset}
              y1={height}
              x2={offset + height}
              y2={0}
              stroke={color}
              strokeOpacity={0.07}
              strokeWidth={1}
            />
          );
        })}
        {Array.from({ length: lineCount }, (_, index) => {
          const offset = index * tokens.sizes.patternSpacing - height;
          return (
            <Line
              key={`b-${index}`}
              x1={offset}
              y1={0}
              x2={offset + height}
              y2={height}
              stroke={color}
              strokeOpacity={0.07}
              strokeWidth={1}
            />
          );
        })}
      </Svg>
    </View>
  );
}
