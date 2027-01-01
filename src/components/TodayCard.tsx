import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ThemeColors, tokens } from '../theme/tokens';

type TodayCardProps = {
  title: string;
  done: string;
  progress: number;
  onPress: () => void;
  themeColors: ThemeColors;
};

export function TodayCard({ title, done, progress, onPress, themeColors }: TodayCardProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${done}`}
      onPress={onPress}
      style={[styles.card, { backgroundColor: themeColors.surface }]}
    >
      <View style={styles.row}>
        <Text
          allowFontScaling
          style={[styles.title, { color: themeColors.text, fontFamily: 'IBMPlexSansArabic_600SemiBold' }]}
        >
          {title}
        </Text>
        <Text style={[styles.done, { color: themeColors.muted }]}>{done}</Text>
      </View>
      <View style={[styles.track, { backgroundColor: themeColors.line }]}>
        <View
          style={[
            styles.fill,
            {
              backgroundColor: themeColors.primary,
              width: `${Math.min(1, progress) * 100}%`,
            },
          ]}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: tokens.radii.card,
    padding: tokens.spacing[16],
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: tokens.spacing[8],
  },
  title: {
    flex: 1,
    fontSize: tokens.type.body,
    fontWeight: tokens.type.weight.semibold,
  },
  done: {
    fontSize: tokens.type.caption,
  },
  track: {
    height: tokens.sizes.progressBarHeight,
    marginTop: tokens.spacing[12],
    borderRadius: tokens.radii.pill,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: tokens.radii.pill,
    alignSelf: 'flex-start',
  },
});
