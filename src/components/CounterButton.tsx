import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { ThemeColors, tokens } from '../theme/tokens';

type CounterButtonProps = {
  count: number;
  countText?: string;
  repeat: number;
  label: string;
  countLabel: string;
  themeColors: ThemeColors;
  onPressIn: () => void;
  reduceMotion: boolean;
};

export function CounterButton({
  count,
  countText,
  repeat,
  label,
  countLabel,
  themeColors,
  onPressIn,
  reduceMotion,
}: CounterButtonProps) {
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityValue={{ text: countLabel }}
      onPressIn={() => {
        if (!reduceMotion) {
          scale.value = withSequence(
            withTiming(tokens.sizes.counterPulseScale, { duration: tokens.motion.tapDuration / 2 }),
            withTiming(1, { duration: tokens.motion.tapDuration / 2 }),
          );
        }
        onPressIn();
      }}
      style={styles.wrapper}
    >
      <Animated.View
        style={[
          styles.outer,
          animatedStyle,
        ]}
      >
        <View style={styles.circle}>
          <Text
            allowFontScaling
            style={[
              styles.count,
              {
                fontFamily: tokens.typography.label.fontFamily,
              },
            ]}
          >
            {countText ?? count}
          </Text>
          <Text style={styles.repeat}>{countLabel}</Text>
        </View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: tokens.sizes.azkarCounter,
    minHeight: tokens.sizes.azkarCounter,
  },
  outer: {
    width: tokens.sizes.azkarCounter,
    height: tokens.sizes.azkarCounter,
    padding: tokens.sizes.azkarRingWidth,
    borderRadius: tokens.radii.pill,
    backgroundColor: '#F4EFE6',
    borderWidth: 2,
    borderColor: '#D4AF37',
    elevation: 6,
  },
  circle: {
    flex: 1,
    borderRadius: tokens.radii.pill,
    backgroundColor: '#0C4538',
    alignItems: 'center',
    justifyContent: 'center',
  },
  count: {
    fontSize: tokens.type.counter,
    fontWeight: tokens.type.weight.semibold,
    color: '#D4AF37',
    fontVariant: ['tabular-nums'],
  },
  repeat: {
    fontSize: tokens.type.caption,
    textAlign: 'center',
    color: '#FFFFFF',
    fontWeight: '600',
  },
});
