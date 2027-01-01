import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ThemeColors, tokens } from '../theme/tokens';

type CompletionStateProps = {
  title: string;
  buttonLabel: string;
  onPress: () => void;
  themeColors: ThemeColors;
};

export function CompletionState({ title, buttonLabel, onPress, themeColors }: CompletionStateProps) {
  return (
    <View style={styles.container}>
      <View style={[styles.icon, { backgroundColor: themeColors.tint }]}>
        <Text style={[styles.check, { color: themeColors.primary }]}>✓</Text>
      </View>
      <Text style={[styles.title, { color: themeColors.text }]}>{title}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={buttonLabel}
        onPress={onPress}
        style={[styles.button, { borderColor: themeColors.line }]}
      >
        <Text style={[styles.buttonLabel, { color: themeColors.primary }]}>{buttonLabel}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: tokens.spacing[20],
  },
  icon: {
    width: tokens.sizes.categoryIcon,
    height: tokens.sizes.categoryIcon,
    borderRadius: tokens.radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  check: {
    fontSize: tokens.type.title,
    fontWeight: tokens.type.weight.semibold,
  },
  title: {
    fontSize: tokens.type.section,
    fontWeight: tokens.type.weight.semibold,
    textAlign: 'center',
  },
  button: {
    minHeight: tokens.sizes.buttonHeight,
    minWidth: tokens.sizes.touchTarget * 3,
    paddingHorizontal: tokens.spacing[16],
    borderWidth: tokens.sizes.illustrationBorderWidth,
    borderRadius: tokens.radii.button,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonLabel: {
    fontSize: tokens.type.button,
    fontWeight: tokens.type.weight.semibold,
  },
});
