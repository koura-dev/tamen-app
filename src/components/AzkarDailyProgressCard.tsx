import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { ThemeColors, tokens } from '../theme/tokens';

type AzkarDailyProgressCardProps = {
  done: number;
  total: number;
  doneText: string;
  streakText: string;
  title: string;
  streakLabel: string;
  errorLabel?: string;
  isRTL: boolean;
  theme: { colors: ThemeColors; dark: boolean };
};

function GoldBookEmblem() {
  const goldColor = '#D4AF37';
  return (
    <View style={styles.emblemContainer}>
      <Svg width={36} height={36} viewBox="0 0 36 36" fill="none">
        {/* Radiating Light Rays */}
        <Line x1="18" y1="2" x2="18" y2="5" stroke={goldColor} strokeWidth="1.5" strokeLinecap="round" />
        <Line x1="18" y1="31" x2="18" y2="34" stroke={goldColor} strokeWidth="1.5" strokeLinecap="round" />
        <Line x1="2" y1="18" x2="5" y2="18" stroke={goldColor} strokeWidth="1.5" strokeLinecap="round" />
        <Line x1="31" y1="18" x2="34" y2="18" stroke={goldColor} strokeWidth="1.5" strokeLinecap="round" />
        <Line x1="6.7" y1="6.7" x2="8.8" y2="8.8" stroke={goldColor} strokeWidth="1.5" strokeLinecap="round" />
        <Line x1="27.2" y1="27.2" x2="29.3" y2="29.3" stroke={goldColor} strokeWidth="1.5" strokeLinecap="round" />
        <Line x1="6.7" y1="29.3" x2="8.8" y2="27.2" stroke={goldColor} strokeWidth="1.5" strokeLinecap="round" />
        <Line x1="27.2" y1="8.8" x2="29.3" y2="6.7" stroke={goldColor} strokeWidth="1.5" strokeLinecap="round" />

        {/* Book / Quran Open */}
        <Path
          d="M7 13.5C10.5 12 14.5 13.5 18 15.5C21.5 13.5 25.5 12 29 13.5V23.5C25.5 22 21.5 23.5 18 25.5C14.5 23.5 10.5 22 7 23.5V13.5Z"
          fill={goldColor}
          fillOpacity={0.2}
          stroke={goldColor}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <Path d="M18 15.5V25.5" stroke={goldColor} strokeWidth="1.8" />
      </Svg>
    </View>
  );
}

function BarChartIcon() {
  const goldColor = '#D4AF37';
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path d="M18 20V10" stroke={goldColor} strokeWidth="2.5" strokeLinecap="round" />
      <Path d="M12 20V4" stroke={goldColor} strokeWidth="2.5" strokeLinecap="round" />
      <Path d="M6 20V14" stroke={goldColor} strokeWidth="2.5" strokeLinecap="round" />
    </Svg>
  );
}

export function AzkarDailyProgressCard({
  done,
  total,
  doneText,
  title,
  errorLabel,
  isRTL,
  theme,
}: AzkarDailyProgressCardProps) {
  const progress = total === 0 ? 0 : Math.min(1, Math.max(0, done / total));
  const progressPercent = Math.round(progress * 100);
  const shadow = theme.dark ? tokens.shadows.dark : tokens.shadows.light;

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: total, now: done }}
      style={[
        styles.card,
        {
          flexDirection: isRTL ? 'row-reverse' : 'row',
          shadowColor: shadow.color,
          shadowOpacity: 0.25,
          shadowRadius: 16,
          shadowOffset: { width: 0, height: 8 },
          elevation: 6,
        },
      ]}
    >
      {/* Gold Book Emblem Badge */}
      <GoldBookEmblem />

      {/* Content Section */}
      <View style={[styles.content, { alignItems: isRTL ? 'flex-end' : 'flex-start' }]}>
        {/* Title Header with Bar Chart */}
        <View style={[styles.titleRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          <Text style={[styles.title, { textAlign: isRTL ? 'right' : 'left' }]}>
            {title}
          </Text>
          <BarChartIcon />
        </View>

        {/* Count Row & Horizontal Progress Bar */}
        <View style={[styles.progressSection, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          <Text style={styles.countText}>{doneText}</Text>
          <View style={styles.track}>
            <View
              style={[
                styles.fill,
                {
                  width: `${Math.max(5, progressPercent)}%`,
                },
              ]}
            />
          </View>
        </View>

        {errorLabel ? <Text style={styles.error}>{errorLabel}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#0C4538',
    borderRadius: 24,
    padding: 16,
    alignItems: 'center',
    gap: 16,
  },
  emblemContainer: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1.5,
    borderColor: '#D4AF37',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    minWidth: 0,
    gap: 10,
  },
  titleRow: {
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  progressSection: {
    width: '100%',
    alignItems: 'center',
    gap: 10,
  },
  countText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#F0E6CF',
  },
  track: {
    flex: 1,
    height: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    borderRadius: 5,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: '#D4AF37',
    borderRadius: 5,
  },
  error: {
    fontSize: 12,
    color: '#E0C890',
  },
});
