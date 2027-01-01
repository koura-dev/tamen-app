import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { ThemeColors, tokens } from '../theme/tokens';

type DhikrCardProps = {
  arabic: string;
  transliteration?: string;
  translation?: string;
  repeat: string;
  source: string;
  timingLabel?: string;
  fontSize: number;
  themeColors: ThemeColors;
};

export function DhikrCard({
  arabic,
  transliteration,
  translation,
  repeat,
  source,
  timingLabel,
  fontSize,
  themeColors,
}: DhikrCardProps) {
  return (
    <View style={[styles.card, { backgroundColor: themeColors.surface }]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {timingLabel ? (
          <Text style={styles.timing}>{timingLabel}</Text>
        ) : null}
        <Text
          allowFontScaling
          style={[
            styles.arabic,
            {
              color: themeColors.text,
              fontSize,
              lineHeight: fontSize * 1.9,
              writingDirection: 'rtl',
            },
          ]}
        >
          {arabic}
        </Text>
        {transliteration ? (
          <Text style={[styles.transliteration, { color: themeColors.muted }]}>
            {transliteration}
          </Text>
        ) : null}
        {translation ? (
          <Text style={[styles.translation, { color: themeColors.muted }]}>
            {translation}
          </Text>
        ) : null}
        <View style={styles.repeatChip}>
          <Text style={styles.repeatText}>{repeat}</Text>
        </View>
      </ScrollView>
      <Text allowFontScaling style={[styles.source, { color: themeColors.muted }]}>
        {source}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    maxHeight: tokens.sizes.readingFontMax * tokens.spacing[12],
    borderRadius: 24,
    paddingHorizontal: tokens.spacing[16],
    paddingVertical: tokens.spacing[16],
    borderWidth: 1,
    borderColor: '#EFE8DA',
    borderBottomWidth: 3,
    borderBottomColor: '#D4AF37',
    elevation: 3,
  },
  scroll: {
    flexShrink: 1,
  },
  content: {
    alignItems: 'center',
    paddingBottom: tokens.spacing[12],
  },
  arabic: {
    fontFamily: 'Amiri_400Regular',
    textAlign: 'center',
  },
  timing: {
    marginBottom: tokens.spacing[8],
    fontSize: tokens.type.caption,
    fontFamily: tokens.typography.label.fontFamily,
    color: '#0C4538',
    fontWeight: '700',
    textAlign: 'center',
  },
  transliteration: {
    marginTop: tokens.spacing[12],
    fontSize: tokens.type.body,
    fontStyle: 'italic',
    textAlign: 'center',
    fontFamily: tokens.typography.subtitle.fontFamily,
  },
  translation: {
    marginTop: tokens.spacing[8],
    fontSize: tokens.type.body,
    textAlign: 'center',
    fontFamily: tokens.typography.subtitle.fontFamily,
  },
  repeatChip: {
    marginTop: tokens.spacing[16],
    paddingHorizontal: tokens.spacing[14],
    paddingVertical: 6,
    borderRadius: tokens.radii.pill,
    backgroundColor: '#0C4538',
  },
  repeatText: {
    fontSize: tokens.type.caption,
    fontWeight: '700',
    color: '#D4AF37',
  },
  source: {
    marginTop: tokens.spacing[12],
    fontSize: tokens.type.caption,
    lineHeight: tokens.type.caption * 1.5,
    textAlign: 'center',
    fontFamily: tokens.typography.caption.fontFamily,
  },
});
