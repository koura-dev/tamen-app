import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { tokens } from '../theme/tokens';

type DotsProps = {
  total: number;
  activeIndex: number;
  isRTL: boolean;
  reduceMotion: boolean;
  activeColor: string;
  inactiveColor: string;
};

type DotProps = {
  active: boolean;
  reduceMotion: boolean;
  activeColor: string;
  inactiveColor: string;
};

function Dot({ active, reduceMotion, activeColor, inactiveColor }: DotProps) {
  const width = useSharedValue(
    active ? tokens.sizes.activeDotWidth : tokens.sizes.dotSize,
  );

  useEffect(() => {
    const targetWidth = active ? tokens.sizes.activeDotWidth : tokens.sizes.dotSize;
    width.value = reduceMotion
      ? targetWidth
      : withTiming(targetWidth, { duration: tokens.motion.dotDuration });
  }, [active, reduceMotion, width]);

  const animatedStyle = useAnimatedStyle(() => ({
    width: width.value,
  }));

  return (
    <Animated.View
      accessible={false}
      style={[
        styles.dot,
        { backgroundColor: active ? activeColor : inactiveColor },
        animatedStyle,
      ]}
    />
  );
}

export function Dots({
  total,
  activeIndex,
  isRTL,
  reduceMotion,
  activeColor,
  inactiveColor,
}: DotsProps) {
  return (
    <View
      style={[styles.container, { direction: isRTL ? 'rtl' : 'ltr' }]}
      importantForAccessibility="no"
      accessibilityElementsHidden
    >
      {Array.from({ length: total }, (_, index) => (
        <Dot
          key={index}
          active={index === activeIndex}
          reduceMotion={reduceMotion}
          activeColor={activeColor}
          inactiveColor={inactiveColor}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: tokens.spacing[8],
  },
  dot: {
    height: tokens.sizes.dotSize,
    borderRadius: tokens.radii.pill,
  },
});
