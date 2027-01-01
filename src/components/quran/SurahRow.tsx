import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { SurahMetadataData } from '../../data/schemas';
import type { ThemeColors } from '../../theme/tokens';

type SurahRowProps = {
  item: SurahMetadataData;
  index: number;
  isRTL: boolean;
  formattedId: string;
  formattedVerseCount: string;
  revelationLabel: string;
  versesLabel: string;
  accessibilityLabel: string;
  colors: ThemeColors;
  onPress: () => void;
};

export function SurahRow(props: SurahRowProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={props.accessibilityLabel}
      onPress={props.onPress}
      style={({ pressed }) => [
        styles.card,
        {
          flexDirection: props.isRTL ? 'row-reverse' : 'row',
          backgroundColor: pressed ? '#F4EDE0' : '#FFFFFF',
        },
      ]}
    >
      {/* Gold Diamond Number Badge */}
      <View style={styles.diamondWrap}>
        <View style={styles.diamond} />
        <Text style={styles.numberText}>{props.formattedId}</Text>
      </View>

      {/* Surah Name & Details */}
      <View style={[styles.surahText, { alignItems: props.isRTL ? 'flex-end' : 'flex-start' }]}>
        <Text allowFontScaling style={styles.surahArabicTitle}>
          {props.item.nameArabic}
        </Text>
        <View style={[styles.detailsLine, { flexDirection: props.isRTL ? 'row-reverse' : 'row' }]}>
          <Text style={styles.detailsText}>{props.revelationLabel}</Text>
          <Text style={styles.dotSeparator}>•</Text>
          <Text style={styles.detailsText}>{props.versesLabel}</Text>
        </View>
      </View>

      {/* Transliterated / Calligraphy */}
      <View style={styles.badgeContainer}>
        <Text style={styles.badgeText}>{props.item.nameTransliterated}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 68,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginVertical: 4,
    borderRadius: 16,
    alignItems: 'center',
    gap: 14,
    borderWidth: 1,
    borderColor: '#EFE8DA',
    borderBottomWidth: 2.5,
    borderBottomColor: '#D4AF37',
  },
  diamondWrap: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  diamond: {
    position: 'absolute',
    width: 26,
    height: 26,
    borderWidth: 1.5,
    borderColor: '#D4AF37',
    borderRadius: 5,
    backgroundColor: 'rgba(212, 175, 55, 0.08)',
    transform: [{ rotate: '45deg' }],
  },
  numberText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0C4538',
  },
  surahText: {
    flex: 1,
    justifyContent: 'center',
    gap: 2,
    minWidth: 0,
  },
  surahArabicTitle: {
    fontSize: 20,
    fontFamily: 'Amiri_700Bold',
    color: '#0C4538',
  },
  detailsLine: {
    alignItems: 'center',
    gap: 6,
  },
  detailsText: {
    fontSize: 12,
    color: '#606C68',
    fontWeight: '500',
  },
  dotSeparator: {
    fontSize: 12,
    color: '#D4AF37',
  },
  badgeContainer: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: '#F4EFE6',
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#0C4538',
  },
});
