import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Icon, IllustrationIconName } from './Icon';
import { ThemeColors, tokens } from '../theme/tokens';

type QuickTileProps = {
  label: string;
  icon: IllustrationIconName;
  onPress: () => void;
  themeColors: ThemeColors;
  dark: boolean;
  accessibilityLabel: string;
  style?: object;
};

export function QuickTile({
  label,
  icon,
  onPress,
  themeColors,
  dark,
  accessibilityLabel,
  style,
}: QuickTileProps) {
  const shadow = dark ? tokens.shadows.dark : tokens.shadows.light;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [
        styles.tile,
        {
          backgroundColor: themeColors.surface,
          shadowColor: shadow.color,
          shadowOpacity: shadow.opacity,
          shadowRadius: shadow.radius,
          shadowOffset: tokens.shadows.offset,
          elevation: shadow.elevation,
          opacity: pressed ? 0.84 : 1,
        },
        style,
      ]}
    >
      <View style={[styles.iconBox, { backgroundColor: themeColors.tint }]}>
        <Icon
          name={icon}
          color={themeColors.primary}
          accentColor={themeColors.gold}
          size={tokens.sizes.tileIcon}
        />
      </View>
      <Text
        allowFontScaling
        style={[
          styles.label,
          { color: themeColors.text, fontFamily: 'Inter_500Medium' },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    minHeight: tokens.sizes.categoryCardHeight,
    borderRadius: tokens.radii.card,
    padding: tokens.sizes.quickTilePadding,
    justifyContent: 'space-between',
  },
  iconBox: {
    width: tokens.sizes.tileIcon,
    height: tokens.sizes.tileIcon,
    borderRadius: tokens.radii.medium,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: tokens.type.tile,
    fontWeight: tokens.type.weight.medium,
  },
});
