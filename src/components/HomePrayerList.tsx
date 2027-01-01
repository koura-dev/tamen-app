import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import type { PrayerKey } from '../prayer/calculation';
import type { ThemeColors } from '../theme/tokens';
import { tokens } from '../theme/tokens';
import type { HomePrayerRow } from '../home/useHomeScreen';
import { PrayerIcon } from './PrayerIcon';

type HomePrayerListProps = {
  colors: ThemeColors;
  isRTL: boolean;
  prayerFont: 'Amiri_700Bold' | 'IBMPlexSansArabic_600SemiBold';
  rows: ReadonlyArray<HomePrayerRow>;
  nextPrayer: PrayerKey | null;
  completed: Partial<Record<PrayerKey, boolean>>;
  onToggle: (prayer: PrayerKey) => void;
  formatTime: (time: Date | null | undefined) => string;
};

export function HomePrayerList({ colors, isRTL, prayerFont, rows, nextPrayer, completed, onToggle, formatTime }: HomePrayerListProps) {
  const { t } = useTranslation();
  return (
    <View style={styles.prayerList}>
      {rows.map((row) => {
        const isNext = row.key === nextPrayer;
        const isDone = row.trackable && row.key !== 'sunrise' ? Boolean(completed[row.key]) : false;
        const isSunrise = row.key === 'sunrise';
        return (
          <View key={row.key} style={[styles.prayerRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }, isNext && { backgroundColor: colors.tint }]}> 
            <View style={[styles.prayerIconBox, { backgroundColor: isNext ? colors.surface : colors.tint }]}>
              <PrayerIcon name={row.key} color={isSunrise ? colors.muted : colors.primary} size={18} />
            </View>
            <Text style={[styles.prayerName, { color: isSunrise ? colors.muted : colors.text, fontFamily: prayerFont, textAlign: isRTL ? 'right' : 'left' }]}>
              {t(`prayerNames.${row.key}`)}
            </Text>
            <Text style={[styles.prayerTime, { color: isNext ? colors.primary : colors.text, fontFamily: prayerFont, writingDirection: 'ltr' }]}>
              {formatTime(row.time)}
            </Text>
            {row.trackable ? (
              <Pressable
                accessibilityRole="checkbox"
                accessibilityState={{ checked: isDone }}
                accessibilityLabel={t(`prayerNames.${row.key}`)}
                onPress={() => onToggle(row.key as PrayerKey)}
                style={[styles.checkbox, { backgroundColor: isDone ? colors.primary : 'transparent', borderColor: isDone ? colors.primary : colors.muted }]}
              >
                {isDone ? <Text style={[styles.checkMark, { color: colors.onPrimary }]}>{t('common.checkMark')}</Text> : null}
              </Pressable>
            ) : <View style={styles.checkboxSpacer} />}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  prayerList: { paddingHorizontal: tokens.spacing[16], gap: tokens.home.prayerRowGap },
  prayerRow: { minHeight: 56, borderRadius: tokens.radii.medium, paddingHorizontal: tokens.home.prayerRowPaddingHorizontal, alignItems: 'center', gap: tokens.spacing[12] },
  prayerIconBox: { width: tokens.home.prayerIconBoxSize, height: tokens.home.prayerIconBoxSize, borderRadius: tokens.home.prayerIconBoxRadius, alignItems: 'center', justifyContent: 'center' },
  prayerName: { flex: 1, fontSize: tokens.type.body, fontWeight: tokens.type.weight.semibold },
  prayerTime: { fontSize: tokens.type.body, fontVariant: ['tabular-nums'], minWidth: tokens.home.prayerTimeMinWidth, textAlign: 'center' },
  checkbox: { width: tokens.home.checkboxSize, height: tokens.home.checkboxSize, borderRadius: tokens.home.checkboxRadius, borderWidth: tokens.home.checkboxBorderWidth, alignItems: 'center', justifyContent: 'center' },
  checkMark: { fontSize: tokens.home.checkmarkFontSize, fontWeight: tokens.type.weight.semibold },
  checkboxSpacer: { width: tokens.home.checkboxSize, height: tokens.home.checkboxSize },
});
