import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { ThemeColors, tokens } from '../theme/tokens';

type ContinueCardProps = {
  title: string;
  name: string;
  verse: string;
  arabicName?: string;
  progress: number;
  onPress: () => void;
  theme: { colors: ThemeColors; dark: boolean };
  isRTL?: boolean;
};

function GoldQuranIcon() {
  const goldColor = '#D4AF37';
  return (
    <Svg width={28} height={28} viewBox="0 0 24 24" fill="none">
      <Path
        d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"
        fill={goldColor}
        fillOpacity={0.25}
        stroke={goldColor}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <Path
        d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"
        fill={goldColor}
        fillOpacity={0.25}
        stroke={goldColor}
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function ContinueCard({
  title,
  name,
  verse,
  arabicName,
  progress,
  onPress,
  isRTL = true,
}: ContinueCardProps) {
  const percent = Math.round(Math.max(0, Math.min(1, progress)) * 100);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${name}, ${verse}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          flexDirection: isRTL ? 'row-reverse' : 'row',
          opacity: pressed ? 0.9 : 1,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
      ]}
    >
      <View style={styles.iconBox}>
        <GoldQuranIcon />
      </View>

      <View style={[styles.details, { alignItems: isRTL ? 'flex-end' : 'flex-start' }]}>
        <Text style={styles.caption}>{title}</Text>
        <Text numberOfLines={1} style={styles.name}>
          {name} <Text style={styles.verseInline}>{verse}</Text>
        </Text>
        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${Math.max(5, percent)}%`,
              },
            ]}
          />
        </View>
      </View>

      {arabicName ? (
        <Text style={styles.arabicName}>{arabicName}</Text>
      ) : (
        <View style={styles.arrowCircle}>
          <Text style={styles.arrowText}>{isRTL ? '‹' : '›'}</Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: tokens.spacing[20],
    marginTop: tokens.spacing[20],
    padding: 16,
    borderRadius: 24,
    backgroundColor: '#0C4538',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.4)',
    shadowColor: '#000000',
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 5,
  },
  iconBox: {
    width: 52,
    height: 52,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: '#D4AF37',
    alignItems: 'center',
    justifyContent: 'center',
  },
  details: {
    flex: 1,
  },
  caption: {
    fontSize: 12,
    color: '#D4AF37',
    fontWeight: '600',
  },
  name: {
    marginVertical: 4,
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  verseInline: {
    fontSize: 12,
    fontWeight: '400',
    color: '#E0D6C3',
  },
  arabicName: {
    fontSize: 22,
    color: '#D4AF37',
    fontFamily: 'Amiri_400Regular',
  },
  progressTrack: {
    width: '100%',
    height: 6,
    marginTop: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#D4AF37',
    borderRadius: 3,
  },
  arrowCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowText: {
    color: '#D4AF37',
    fontSize: 18,
    fontWeight: '700',
  },
});
