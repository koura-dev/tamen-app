import { Pressable, StyleSheet, Text, ViewStyle } from 'react-native';
import { ThemeColors, tokens } from '../theme/tokens';

type ButtonProps = {
  label: string;
  onPress: () => void;
  themeColors: ThemeColors;
  variant?: 'primary' | 'ghost';
  accessibilityLabel: string;
  fontFamily?: string;
  style?: ViewStyle;
};

export function Button({
  label,
  onPress,
  themeColors,
  variant = 'primary',
  accessibilityLabel,
  fontFamily,
  style,
}: ButtonProps) {
  const isPrimary = variant === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        isPrimary
          ? [styles.primary, { backgroundColor: themeColors.primary }]
          : styles.ghost,
        pressed && styles.pressed,
        style,
      ]}
    >
      <Text
        allowFontScaling
        style={[
          styles.label,
          {
            color: isPrimary ? themeColors.onPrimary : themeColors.primary,
            fontFamily,
            fontWeight: tokens.type.weight.semibold,
          },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: tokens.sizes.buttonHeight,
    borderRadius: tokens.radii.button,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: tokens.spacing[16],
    paddingVertical: tokens.spacing[12],
  },
  primary: {
    width: '100%',
  },
  ghost: {
    minWidth: tokens.sizes.touchTarget,
    minHeight: tokens.sizes.touchTarget,
    paddingHorizontal: tokens.spacing[12],
    paddingVertical: tokens.spacing[8],
  },
  pressed: {
    opacity: 0.82,
  },
  label: {
    fontSize: tokens.type.button,
    textAlign: 'center',
  },
});
