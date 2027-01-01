import { useRouter } from 'expo-router';
import { StatusBar } from '../../src/hooks/useStatusBar';
import { useTranslation } from 'react-i18next';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ContinueCard } from '../../src/components/ContinueCard';
import { HomeDateRow } from '../../src/components/HomeDateRow';
import { HomeHeader } from '../../src/components/HomeHeader';
import { HomePrayerList } from '../../src/components/HomePrayerList';
import { HomeQuickAccess } from '../../src/components/HomeQuickAccess';
import { LocationPermissionCard } from '../../src/components/LocationPermissionCard';
import { formatNumber, formatTime } from '../../src/format';
import { useHomeScreen } from '../../src/home/useHomeScreen';
import { useResponsiveLayout } from '../../src/hooks/useResponsiveLayout';
import { getRouteHref } from '../../src/navigation/routes';
import { useTheme } from '../../src/theme/useTheme';
import { tokens } from '../../src/theme/tokens';

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { theme } = useTheme();
  const home = useHomeScreen();
  const { isDesktop, contentMaxWidth } = useResponsiveLayout();
  const prayerFont = home.isRTL ? tokens.home.prayerFontArabic : tokens.home.prayerFontLatin;

  const permissionCard = home.prayer.permission !== 'granted' && !home.prayer.nextPrayer ? (
    <LocationPermissionCard
      text={t('prayer.allowLocation')}
      buttonLabel={t('prayer.allowLocationButton')}
      onPress={() => void home.prayer.requestLocationPermission()}
      themeColors={theme.colors}
    />
  ) : null;

  const prayerListBlock = (
    <HomePrayerList
      colors={theme.colors}
      isRTL={home.isRTL}
      prayerFont={prayerFont}
      rows={home.prayerRows}
      nextPrayer={home.prayer.nextPrayer}
      completed={home.prayerProgress.completed}
      onToggle={(prayer) => void home.prayerProgress.toggle(prayer)}
      formatTime={home.formatPrayerTime}
    />
  );

  const quickAndContinueBlock = (
    <>
      <HomeQuickAccess
        colors={theme.colors}
        isRTL={home.isRTL}
        onNavigate={(route) => router.push(getRouteHref(route))}
      />

      <ContinueCard
        title={t(home.lastRead ? 'home.continueReading' : 'home.startReading')}
        name={home.surahName}
        verse={home.lastRead
          ? t('home.verseOf', {
              verse: formatNumber(home.lastRead.verse, home.lang),
              total: formatNumber(home.surahCount, home.lang),
            })
          : t('surahs.alFatihah')}
        arabicName={home.metadata?.nameArabic}
        progress={home.readingProgress}
        theme={theme}
        isRTL={home.isRTL}
        onPress={() => router.push(getRouteHref({
          name: 'quranReader',
          surah: home.lastRead?.surah ?? 1,
          verse: home.lastRead?.verse ?? 1,
        }))}
      />
    </>
  );

  return (
    <View style={[styles.root, { backgroundColor: theme.colors.headerPrimary }]}>
      <StatusBar style="light" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { backgroundColor: theme.dark ? theme.colors.background : theme.colors.surface },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={home.prayer.refreshing}
            onRefresh={() => void home.refresh()}
            tintColor={theme.colors.headerText}
          />
        }
      >
        <HomeHeader
          colors={theme.colors}
          dark={theme.dark}
          isRTL={home.isRTL}
          topInset={insets.top}
          locationName={home.prayer.locationName}
          nextPrayer={home.prayer.nextPrayer}
          nextPrayerTimeText={home.prayer.nextPrayerTime
            ? formatTime(home.prayer.nextPrayerTime, home.lang)
            : null}
          countdownText={home.countdown.text}
          prayerFont={prayerFont}
          onOpenPrayer={() => router.push(getRouteHref({ name: 'prayerTab' }))}
          onRequestLocation={() => void home.prayer.requestLocationPermission()}
        />

        <View style={[styles.sheet, { backgroundColor: theme.dark ? theme.colors.background : theme.colors.surface }]}>
          <View style={[styles.sheetInner, { maxWidth: contentMaxWidth }]}>
            <HomeDateRow
              colors={theme.colors}
              isRTL={home.isRTL}
              hijriText={home.hijriText}
              gregorianText={home.gregorianText}
              onPreviousDay={home.goToPreviousDay}
              onNextDay={home.goToNextDay}
            />

            {permissionCard}

            {isDesktop ? (
              <View
                style={[
                  styles.desktopGrid,
                  { flexDirection: home.isRTL ? 'row-reverse' : 'row' },
                ]}
              >
                <View style={styles.desktopPrimaryCol}>{prayerListBlock}</View>
                <View style={styles.desktopSecondaryCol}>{quickAndContinueBlock}</View>
              </View>
            ) : (
              <>
                {prayerListBlock}
                {quickAndContinueBlock}
              </>
            )}

            <View style={styles.bottomSpace} />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scrollContent: { flexGrow: 1 },
  sheet: {
    flex: 1,
    marginTop: -tokens.spacing[32],
    borderTopLeftRadius: tokens.radii.header,
    borderTopRightRadius: tokens.radii.header,
    paddingTop: tokens.spacing[16],
  },
  sheetInner: {
    width: '100%',
    alignSelf: 'center',
  },
  desktopGrid: {
    width: '100%',
    alignItems: 'flex-start',
    gap: tokens.spacing[20],
    paddingTop: tokens.spacing[8],
  },
  desktopPrimaryCol: {
    flex: 1.3,
    minWidth: 0,
  },
  desktopSecondaryCol: {
    flex: 1,
    minWidth: 0,
  },
  bottomSpace: { height: tokens.spacing[24] },
});
