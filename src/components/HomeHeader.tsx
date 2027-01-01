import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useResponsiveLayout } from '../hooks/useResponsiveLayout';
import type { ThemeColors } from '../theme/tokens';
import { tokens } from '../theme/tokens';
import { IslamicHeaderBackground } from './IslamicHeaderBackground';
import { BellIcon, PinIcon, PrayerIcon } from './PrayerIcon';
import type { PrayerIconKey } from './PrayerIcon';

type HomeHeaderProps = {
  colors: ThemeColors;
  dark: boolean;
  isRTL: boolean;
  topInset: number;
  locationName: string | null;
  nextPrayer: PrayerIconKey | null;
  nextPrayerTimeText: string | null;
  countdownText: string;
  prayerFont: 'Amiri_700Bold' | 'IBMPlexSansArabic_600SemiBold';
  onOpenPrayer: () => void;
  onRequestLocation: () => void;
};

export function HomeHeader({
  colors,
  dark,
  isRTL,
  topInset,
  locationName,
  nextPrayer,
  nextPrayerTimeText,
  countdownText,
  prayerFont,
  onOpenPrayer,
  onRequestLocation,
}: HomeHeaderProps) {
  const { t } = useTranslation();
  const { isDesktop, contentMaxWidth } = useResponsiveLayout();
  return (
    <View
      style={[
        styles.header,
        {
          backgroundColor: colors.headerPrimary,
          paddingTop: (isDesktop ? 16 : topInset) + tokens.spacing[12],
          minHeight: isDesktop ? 310 : tokens.home.headerHeightCompact,
        },
      ]}
    >
      <IslamicHeaderBackground colors={colors} dark={dark} />
      <View style={{ width: '100%', maxWidth: contentMaxWidth, alignSelf: 'center' }}>
        <View style={[styles.topBar, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          <Pressable accessibilityRole="button" accessibilityLabel={t('prayer.title')} onPress={onOpenPrayer} style={styles.bellButton}>
            <BellIcon color={colors.headerText} size={20} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={locationName ?? t('home.currentLocation')}
            onPress={onRequestLocation}
            style={[styles.locationPill, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}
          >
            <PinIcon color={colors.headerText} size={15} />
            <Text numberOfLines={1} style={[styles.locationText, { color: colors.headerText }]}>
              {locationName ?? t('home.currentLocation')}
            </Text>
          </Pressable>
        </View>

        {nextPrayer && nextPrayerTimeText ? (
          <View style={[styles.heroBlock, { alignItems: isRTL ? 'flex-end' : 'flex-start', backgroundColor: tokens.home.headerOverlay.hero }]}>
            <PrayerMihrab color={colors.gold} isRTL={isRTL} />
            <View style={[styles.heroLabelRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              <PrayerIcon name={nextPrayer} color={colors.headerText} size={18} />
              <Text style={[styles.heroLabel, { color: colors.headerText }]}>{t('home.nextPrayer')}</Text>
              <Text style={[styles.heroPrayerName, { color: colors.headerText, fontFamily: prayerFont }]}>
                {t(`prayerNames.${nextPrayer}`)}
              </Text>
            </View>
            <Text allowFontScaling style={[styles.heroTime, { color: colors.headerText, fontFamily: prayerFont, writingDirection: 'ltr' }]}>
              {nextPrayerTimeText}
            </Text>
            <Text style={[styles.heroCountdown, { color: tokens.home.headerOverlay.countdown, fontFamily: prayerFont }]}>
              {t('home.afterCountdown', { time: countdownText })}
            </Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}

function PrayerMihrab({ color, isRTL }: { color: string; isRTL: boolean }) {
  return (
    <View pointerEvents="none" style={[styles.heroMihrab, isRTL ? styles.heroMihrabLeft : styles.heroMihrabRight]}>
      <Svg width={tokens.home.mihrabWidth} height={tokens.home.mihrabHeight} viewBox="0 0 168 156" accessible={false}>
        <Path d="M12 156V82C12 48 38 24 84 8c46 16 72 40 72 74v74" fill="none" stroke={color} strokeOpacity={0.35} strokeWidth={2} />
        <Path d="M28 156V84c0-25 20-44 56-57 36 13 56 32 56 57v72" fill="none" stroke={color} strokeOpacity={0.22} strokeWidth={1} />
        <Path d="m84 40 7 11 13 4-13 4-7 11-7-11-13-4 13-4 7-11Z" fill={color} fillOpacity={0.35} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { minHeight: tokens.home.headerHeightCompact, paddingHorizontal: tokens.spacing[20], paddingBottom: tokens.spacing[28], overflow: 'hidden' },
  topBar: { alignItems: 'center', justifyContent: 'space-between', marginBottom: tokens.spacing[16] },
  bellButton: { width: tokens.sizes.touchTarget, height: tokens.sizes.touchTarget, borderRadius: tokens.radii.medium, backgroundColor: tokens.home.headerOverlay.bell, alignItems: 'center', justifyContent: 'center' },
  locationPill: { alignItems: 'center', gap: tokens.spacing[8], paddingHorizontal: tokens.spacing[14], paddingVertical: tokens.spacing[8], borderRadius: tokens.radii.pill, backgroundColor: tokens.home.headerOverlay.location },
  locationText: { fontSize: tokens.type.caption, fontWeight: tokens.type.weight.medium },
  heroBlock: { position: 'relative', alignSelf: 'stretch', gap: tokens.spacing[4], overflow: 'hidden', borderRadius: tokens.radii.card, paddingHorizontal: tokens.spacing[16], paddingVertical: tokens.spacing[12] },
  heroMihrab: { position: 'absolute', top: tokens.home.mihrabTop, opacity: 0.62 },
  heroMihrabLeft: { left: tokens.home.mihrabSide },
  heroMihrabRight: { right: tokens.home.mihrabSide },
  heroLabelRow: { alignItems: 'center', gap: tokens.spacing[8] },
  heroLabel: { fontSize: tokens.type.caption, opacity: 0.9 },
  heroPrayerName: { fontSize: tokens.type.body, fontWeight: tokens.type.weight.semibold },
  heroTime: { fontSize: 52, fontWeight: tokens.type.weight.semibold, marginTop: tokens.spacing[8] },
  heroCountdown: { fontSize: tokens.type.caption, fontVariant: ['tabular-nums'] },
});
