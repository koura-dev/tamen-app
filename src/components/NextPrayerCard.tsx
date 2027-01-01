import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ThemeColors, tokens } from '../theme/tokens';

type NextPrayerCardProps = {
  prayerTime: string;
  countdown: string;
  announcement: string;
  athanEnabled: boolean;
  progress: number;
  theme: { colors: ThemeColors; dark: boolean };
  prayerName: string;
  nextPrayerLabel: string;
  athanOnLabel: string;
  athanOffLabel: string;
  onPress: () => void;
};

export function NextPrayerCard({
  prayerTime,
  prayerName,
  countdown,
  announcement,
  athanEnabled,
  progress,
  theme,
  nextPrayerLabel,
  athanOnLabel,
  athanOffLabel,
  onPress,
}: NextPrayerCardProps) {
  const shadow = theme.dark ? tokens.shadows.dark : tokens.shadows.light;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${nextPrayerLabel}, ${prayerName}, ${prayerTime}`}
      onPress={onPress}
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.surface,
          shadowColor: shadow.color,
          shadowOpacity: shadow.opacity,
          shadowRadius: shadow.radius,
          shadowOffset: tokens.shadows.offset,
          elevation: shadow.elevation,
        },
      ]}
    >
      <View style={styles.top}>
        <View style={styles.copy}>
          <Text style={[styles.caption, { color: theme.colors.muted }]}>{nextPrayerLabel}</Text>
          <Text
            numberOfLines={1}
            allowFontScaling
            style={[styles.name, { color: theme.colors.text, fontFamily: 'IBMPlexSansArabic_600SemiBold' }]}
          >
            {prayerName}
          </Text>
        </View>
        <View style={styles.athan}>
          <Text style={[styles.caption, { color: theme.colors.muted }]}>
            {athanEnabled ? athanOnLabel : athanOffLabel}
          </Text>
          <Text style={[styles.time, { color: theme.colors.text }]}>{prayerTime}</Text>
        </View>
      </View>
      <Text
        accessibilityLiveRegion="polite"
        accessibilityLabel={announcement}
        style={[
          styles.countdown,
          {
            color: theme.colors.primary,
            fontFamily: 'IBMPlexSansArabic_600SemiBold',
            writingDirection: 'ltr',
          },
        ]}
      >
        {countdown}
      </Text>
      <View style={[styles.progressTrack, { backgroundColor: theme.colors.line }]}>
        <View
          style={[
            styles.progressFill,
            {
              backgroundColor: theme.colors.primary,
              width: `${Math.min(1, Math.max(0, progress)) * 100}%`,
              alignSelf: 'flex-start',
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
    marginHorizontal: tokens.spacing[20],
  },
  top: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  copy: {
    flex: 1,
    alignItems: 'flex-start',
  },
  athan: {
    alignItems: 'flex-end',
    minWidth: tokens.spacing[96],
  },
  caption: {
    fontSize: tokens.type.caption,
  },
  name: {
    marginTop: tokens.spacing[4],
    fontSize: tokens.type.title,
    fontWeight: tokens.type.weight.semibold,
  },
  time: {
    marginTop: tokens.spacing[4],
    fontSize: tokens.type.body + tokens.spacing[4],
    fontWeight: tokens.type.weight.semibold,
  },
  countdown: {
    marginTop: tokens.spacing[12],
    fontSize: tokens.type.countdown,
    fontWeight: tokens.type.weight.semibold,
    fontVariant: ['tabular-nums'],
    textAlign: 'center',
  },
  progressTrack: {
    height: tokens.sizes.progressBarHeight,
    marginTop: tokens.spacing[12],
    borderRadius: tokens.radii.pill,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: tokens.radii.pill,
  },
});
