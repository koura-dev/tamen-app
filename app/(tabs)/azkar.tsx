import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { AzkarDailyProgressCard } from '../../src/components/AzkarDailyProgressCard';
import { CategoryCard } from '../../src/components/CategoryCard';
import { IslamicHeaderBackground } from '../../src/components/IslamicHeaderBackground';
import { TabIcon } from '../../src/components/TabIcon';
import { getAzkarCategory } from '../../src/azkar/useCategory';
import { useAzkarDailyStreak } from '../../src/azkar/useAzkarDailyStreak';
import { useAzkarProgress } from '../../src/azkar/useAzkarProgress';
import { AzkarCategoryId } from '../../src/azkar/types';
import { formatNumber } from '../../src/format';
import { useResponsiveLayout } from '../../src/hooks/useResponsiveLayout';
import { getRouteHref } from '../../src/navigation/routes';
import { PrayerKey } from '../../src/prayer/calculation';
import { usePrayerTimes } from '../../src/prayer/usePrayerTimes';
import { useSettingsStore } from '../../src/settings/store';
import { useTheme } from '../../src/theme/useTheme';
import { tokens } from '../../src/theme/tokens';

const CATEGORY_IDS: AzkarCategoryId[] = ['morning', 'evening', 'after-prayer', 'sleep'];

function GoldOrnamentDivider() {
  const goldColor = '#D4AF37';
  return (
    <View style={styles.ornamentContainer}>
      <Svg width={180} height={16} viewBox="0 0 180 16" fill="none">
        <Line x1="0" y1="8" x2="65" y2="8" stroke={goldColor} strokeWidth="1" opacity={0.6} />
        <Line x1="115" y1="8" x2="180" y2="8" stroke={goldColor} strokeWidth="1" opacity={0.6} />
        <Path d="M90 2 C84 8 84 8 90 14 C96 8 96 8 90 2 Z" fill={goldColor} />
        <Circle cx="76" cy="8" r="2" fill={goldColor} />
        <Circle cx="104" cy="8" r="2" fill={goldColor} />
      </Svg>
    </View>
  );
}

function HeaderCurveDivider({ backgroundColor }: { backgroundColor: string }) {
  return (
    <View style={styles.curveContainer}>
      <Svg width="100%" height={32} viewBox="0 0 375 32" preserveAspectRatio="none">
        <Path d="M0,0 C120,32 255,32 375,0 L375,32 L0,32 Z" fill={backgroundColor} />
      </Svg>
    </View>
  );
}

function CategorySkeleton({ themeColors }: { themeColors: ReturnType<typeof useTheme>['theme']['colors'] }) {
  return (
    <View style={[styles.skeletonCard, { backgroundColor: themeColors.surface, borderColor: themeColors.line }]}>
      <View style={[styles.skeletonIcon, { backgroundColor: themeColors.tint }]} />
      <View style={{ gap: 6, alignItems: 'center' }}>
        <View style={[styles.skeletonTitle, { backgroundColor: themeColors.line }]} />
        <View style={[styles.skeletonCaption, { backgroundColor: themeColors.line }]} />
      </View>
    </View>
  );
}

function getCategoryDisplayTitle(id: AzkarCategoryId, t: (key: string) => string): string {
  switch (id) {
    case 'morning':
      return t('azkar.morning');
    case 'evening':
      return t('azkar.evening');
    case 'after-prayer':
      return t('azkar.afterPrayer');
    case 'sleep':
      return t('azkar.sleep');
  }
}

export default function AzkarScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { theme } = useTheme();
  const lang = useSettingsStore((state) => state.lang);
  const [now, setNow] = useState(() => new Date());
  const isRTL = lang === 'ar';
  const categories = useMemo(() => CATEGORY_IDS.map((id) => getAzkarCategory(id)), []);
  const morning = useAzkarProgress(getAzkarCategory('morning'));
  const evening = useAzkarProgress(getAzkarCategory('evening'));
  const afterPrayer = useAzkarProgress(getAzkarCategory('after-prayer'));
  const sleep = useAzkarProgress(getAzkarCategory('sleep'));
  const dailyStreak = useAzkarDailyStreak();
  const prayer = usePrayerTimes(now);
  const progressById = {
    morning,
    evening,
    'after-prayer': afterPrayer,
    sleep,
  };
  const availableCategories = categories.filter((category) => category.items.length > 0);

  const suggestedCategory = useMemo((): AzkarCategoryId => {
    const timeByKey = new Map<PrayerKey, Date>(
      prayer.prayers.map((entry) => [entry.key, entry.time]),
    );
    const fajr = timeByKey.get('fajr');
    const dhuhr = timeByKey.get('dhuhr');
    const asr = timeByKey.get('asr');
    const maghrib = timeByKey.get('maghrib');
    const isha = timeByKey.get('isha');

    if (fajr && dhuhr && now >= fajr && now < dhuhr) {
      return 'morning';
    }
    if (asr && maghrib && now >= asr && now < maghrib) {
      return 'evening';
    }
    if (fajr && isha && (now >= isha || now < fajr)) {
      return 'sleep';
    }
    if (availableCategories.some((category) => category.id === 'after-prayer')) {
      return 'after-prayer';
    }
    if (availableCategories.length === 0) {
      return 'morning';
    }
    return availableCategories.reduce((least, category) =>
      progressById[category.id].completedCount < progressById[least.id].completedCount
        ? category
        : least,
    ).id;
  }, [availableCategories, now, prayer.prayers, progressById]);

  const completedTotal = categories.reduce(
    (total, category) => total + progressById[category.id].completedCount,
    0,
  );
  const totalItems = categories.reduce((total, category) => total + category.items.length, 0);
  const allProgressLoaded =
    morning.isLoaded && evening.isLoaded && afterPrayer.isLoaded && sleep.isLoaded;

  useFocusEffect(
    useCallback(() => {
      setNow(new Date());
      const interval = setInterval(() => setNow(new Date()), tokens.time.prayerUpdate);
      void Promise.all([
        morning.refreshForDay(),
        evening.refreshForDay(),
        afterPrayer.refreshForDay(),
        sleep.refreshForDay(),
        dailyStreak.refresh(),
      ]);
      return () => clearInterval(interval);
    }, [
      afterPrayer.refreshForDay,
      dailyStreak.refresh,
      evening.refreshForDay,
      morning.refreshForDay,
      sleep.refreshForDay(),
    ]),
  );

  const openCategory = (categoryId: AzkarCategoryId) => {
    const category = getAzkarCategory(categoryId);
    const progress = progressById[categoryId];
    router.push(
      getRouteHref({
        name: 'azkarCategory',
        category: categoryId,
        item: Math.min(progress.nextUnfinishedIndex, Math.max(0, category.items.length - 1)),
      }),
    );
  };

  const bodyBgColor = theme.dark ? theme.colors.background : '#F7F4EB';
  const { isDesktop, contentMaxWidth } = useResponsiveLayout();

  return (
    <View style={[styles.screen, { backgroundColor: bodyBgColor }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Top Dark Green Header */}
        <View style={[styles.headerContainer, { paddingTop: isDesktop ? 20 : Math.max(insets.top, 16) }]}>
          <IslamicHeaderBackground colors={theme.colors} dark={theme.dark} />

          <View style={[styles.headerInner, { maxWidth: contentMaxWidth }]}>
            {/* Header Action Bar */}
            <View style={[styles.headerActionBar, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('azkar.favorites')}
                onPress={() => router.push(getRouteHref({ name: 'azkarFavorites' }))}
                style={styles.favoritesButton}
              >
                <TabIcon name="favorite" color="#D4AF37" size={24} />
              </Pressable>
            </View>

            {/* Header Titles */}
            <View style={styles.headerTitlesGroup}>
              <Text style={styles.title}>{t('azkar.title')}</Text>
              <Text style={styles.subtitle}>{t('azkar.subtitle')}</Text>
              <GoldOrnamentDivider />
            </View>
          </View>

          {/* Curved Wave Bottom Divider */}
          <HeaderCurveDivider backgroundColor={bodyBgColor} />
        </View>

        {/* Categories Grid */}
        <View style={[styles.gridSection, { maxWidth: contentMaxWidth }]}>
          <View style={[styles.grid, { direction: isRTL ? 'rtl' : 'ltr' }]}>
            {allProgressLoaded
              ? categories.map((category) => {
                  const progress = progressById[category.id];
                  const available = category.items.length > 0;
                  return (
                    <View key={category.id} style={[styles.gridItem, isDesktop && styles.gridItemDesktop]}>
                      <CategoryCard
                        id={category.id}
                        title={getCategoryDisplayTitle(category.id, t)}
                        count={
                          available
                            ? t('azkar.count', {
                                count: category.items.length,
                                n: formatNumber(category.items.length, lang),
                              })
                            : t('azkar.comingSoon')
                        }
                        completed={progress.isCategoryDone}
                        progress={
                          category.items.length === 0
                            ? 0
                            : progress.completedCount / category.items.length
                        }
                        available={available}
                        highlighted={category.id === suggestedCategory}
                        isRTL={isRTL}
                        theme={theme}
                        onPress={() => openCategory(category.id)}
                      />
                    </View>
                  );
                })
              : categories.map((category) => (
                  <View key={category.id} style={[styles.gridItem, isDesktop && styles.gridItemDesktop]}>
                    <CategorySkeleton themeColors={theme.colors} />
                  </View>
                ))}
          </View>
        </View>

        {/* Featured Daily Progress Card */}
        <View style={[styles.progressSection, { maxWidth: contentMaxWidth }]}>
          <AzkarDailyProgressCard
            done={completedTotal}
            total={totalItems}
            doneText={
              allProgressLoaded
                ? `${formatNumber(completedTotal, lang)} من ${formatNumber(totalItems, lang)}`
                : '—'
            }
            streakText={
              dailyStreak.hasError || !dailyStreak.isLoaded
                ? '—'
                : formatNumber(dailyStreak.streak ?? 0, lang)
            }
            title={
              suggestedCategory === 'morning'
                ? t('azkar.morningToday')
                : suggestedCategory === 'evening'
                ? t('azkar.eveningToday')
                : t('azkar.dailyProgress')
            }
            streakLabel={t('azkar.streak')}
            errorLabel={dailyStreak.hasError ? t('azkar.streakLoadError') : undefined}
            isRTL={isRTL}
            theme={theme}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: tokens.spacing[40] + tokens.sizes.tabBarHeight,
  },
  headerContainer: {
    backgroundColor: '#0C4538',
    paddingBottom: 28,
    position: 'relative',
    overflow: 'hidden',
  },
  headerInner: {
    width: '100%',
    alignSelf: 'center',
  },
  headerActionBar: {
    paddingHorizontal: 20,
    justifyContent: 'flex-start',
    marginBottom: 8,
  },
  favoritesButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.4)',
  },
  headerTitlesGroup: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    marginTop: 4,
  },
  title: {
    fontSize: 34,
    fontWeight: '800',
    color: '#FFFFFF',
    fontFamily: tokens.typography.title.fontFamily,
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 16,
    color: '#D4AF37',
    marginTop: 6,
    fontFamily: tokens.typography.subtitle.fontFamily,
  },
  ornamentContainer: {
    marginTop: 12,
    alignItems: 'center',
  },
  curveContainer: {
    position: 'absolute',
    bottom: -1,
    left: 0,
    right: 0,
  },
  gridSection: {
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: 16,
    marginTop: 20,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    alignItems: 'stretch',
  },
  gridItem: {
    width: '47.5%',
    minWidth: 0,
    flexGrow: 1,
  },
  gridItemDesktop: {
    width: '23%',
    minWidth: 200,
  },
  progressSection: {
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: 16,
    marginTop: 20,
  },
  skeletonCard: {
    height: 168,
    borderRadius: 24,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'space-around',
    borderWidth: 1,
  },
  skeletonIcon: {
    width: 60,
    height: 60,
    borderRadius: 20,
  },
  skeletonTitle: {
    width: 90,
    height: 14,
    borderRadius: tokens.radii.pill,
  },
  skeletonCaption: {
    width: 60,
    height: 10,
    borderRadius: tokens.radii.pill,
  },
});
