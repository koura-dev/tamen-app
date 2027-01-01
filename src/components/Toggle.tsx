import { Pressable, StyleSheet, View } from 'react-native';
import { tokens } from '../theme/tokens';

type ToggleProps = {
  value: boolean;
  onValueChange: (value: boolean) => void;
  label?: string;
  activeColor?: string;
  inactiveColor?: string;
  surfaceColor?: string;
  isRTL?: boolean;
  disabled?: boolean;
};

export function Toggle({
  value,
  onValueChange,
  label = '',
  activeColor = '#0C4538',
  inactiveColor = '#AAB5B0',
  surfaceColor = '#FFFFFF',
  isRTL = true,
  disabled = false,
}: ToggleProps) {
  const alignKnob = value
    ? isRTL
      ? 'flex-start'
      : 'flex-end'
    : isRTL
      ? 'flex-end'
      : 'flex-start';

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value, disabled }}
      disabled={disabled}
      onPress={() => onValueChange(!value)}
      hitSlop={tokens.spacing[8]}
      style={[
        styles.track,
        {
          width: tokens.sizes.toggleWidth,
          height: tokens.sizes.toggleHeight,
          borderRadius: tokens.radii.pill,
          backgroundColor: value ? activeColor : inactiveColor,
          alignItems: alignKnob,
          opacity: disabled ? 0.55 : 1,
        },
      ]}
    >
      <View
        style={{
          width: tokens.sizes.toggleKnob,
          height: tokens.sizes.toggleKnob,
          borderRadius: tokens.radii.pill,
          backgroundColor: surfaceColor,
        }}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  track: {
    justifyContent: 'center',
    paddingHorizontal: tokens.sizes.toggleInset,
    overflow: 'hidden',
  },
});
