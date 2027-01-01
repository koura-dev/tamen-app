import { StyleSheet, Text, View } from 'react-native';
import { Button } from './Button';
import { ThemeColors, tokens } from '../theme/tokens';

type LocationPermissionCardProps = {
  text: string;
  buttonLabel: string;
  onPress: () => void;
  themeColors: ThemeColors;
};

export function LocationPermissionCard({
  text,
  buttonLabel,
  onPress,
  themeColors,
}: LocationPermissionCardProps) {
  return (
    <View style={[styles.card, { backgroundColor: themeColors.surface }]}>
      <Text style={[styles.text, { color: themeColors.muted }]}>{text}</Text>
      <Button
        label={buttonLabel}
        accessibilityLabel={buttonLabel}
        onPress={onPress}
        themeColors={themeColors}
        variant="ghost"
        style={styles.button}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: tokens.spacing[20],
    marginVertical: tokens.spacing[12],
    padding: tokens.sizes.locationCardPadding,
    borderRadius: tokens.radii.card,
    gap: tokens.spacing[12],
  },
  text: {
    fontSize: tokens.type.body,
    textAlign: 'center',
  },
  button: {
    alignSelf: 'center',
    minHeight: tokens.sizes.touchTarget,
  },
});
