import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useTranslation } from 'react-i18next';
import type { ThemeColors } from '../theme/tokens';
import { tokens } from '../theme/tokens';

type HomeDateRowProps = {
  colors: ThemeColors;
  isRTL: boolean;
  hijriText: string;
  gregorianText: string;
  onPreviousDay: () => void;
  onNextDay: () => void;
};

export function HomeDateRow({ colors, isRTL, hijriText, gregorianText, onPreviousDay, onNextDay }: HomeDateRowProps) {
  const { t } = useTranslation();
  return (
    <View style={[styles.dateRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
      <Pressable accessibilityRole="button" accessibilityLabel={t('accessibility.previousDay')} onPress={onPreviousDay} style={[styles.dateArrow, { backgroundColor: colors.tint }]}>
        <ChevronArrow color={colors.primary} pointsLeft={!isRTL} />
      </Pressable>
      <View style={styles.dateCenter}>
        <Text style={[styles.hijriDate, { color: colors.text }]}>{hijriText}</Text>
        <Text style={[styles.gregorianDate, { color: colors.muted }]}>{gregorianText}</Text>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel={t('accessibility.nextDay')} onPress={onNextDay} style={[styles.dateArrow, { backgroundColor: colors.tint }]}>
        <ChevronArrow color={colors.primary} pointsLeft={isRTL} />
      </Pressable>
    </View>
  );
}

function ChevronArrow({ color, pointsLeft }: { color: string; pointsLeft: boolean }) {
  return (
    <Svg width={tokens.home.chevronSize} height={tokens.home.chevronSize} viewBox="0 0 24 24" style={{ transform: [{ scaleX: pointsLeft ? 1 : -1 }] }} accessible={false}>
      <Path d="m14 5-7 7 7 7" fill="none" stroke={color} strokeWidth={tokens.sizes.iconStroke} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

const styles = StyleSheet.create({
  dateRow: { alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: tokens.spacing[20], marginBottom: tokens.spacing[12] },
  dateArrow: { width: tokens.home.dateArrowSize, height: tokens.home.dateArrowSize, borderRadius: tokens.radii.medium, alignItems: 'center', justifyContent: 'center' },
  dateCenter: { alignItems: 'center', gap: tokens.home.dateGap },
  hijriDate: { fontSize: tokens.type.body, fontWeight: tokens.type.weight.semibold },
  gregorianDate: { fontSize: tokens.type.caption },
});
