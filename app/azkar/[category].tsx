import * as Haptics from '../../src/hooks/useHaptics';
import { useKeepAwake } from '../../src/hooks/useKeepAwake';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Alert,
  PanResponder,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../../src/components/Button';
import { CompletionState } from '../../src/components/CompletionState';
import { CounterButton } from '../../src/components/CounterButton';
import { DhikrCard } from '../../src/components/DhikrCard';
import { SegmentedProgress } from '../../src/components/SegmentedProgress';
import { TabIcon } from '../../src/components/TabIcon';
import { IslamicHeaderBackground } from '../../src/components/IslamicHeaderBackground';
import { getAzkarCategory } from '../../src/azkar/useCategory';
import { AzkarCategoryId } from '../../src/azkar/types';
import { useAzkarFavorites } from '../../src/azkar/useAzkarFavorites';
import { useAzkarProgress } from '../../src/azkar/useAzkarProgress';
import { useAzkarCategory } from '../../src/data/hooks';
import { formatNumber } from '../../src/format';
import { useReducedMotion } from '../../src/hooks/useReducedMotion';
import { useResponsiveLayout } from '../../src/hooks/useResponsiveLayout';
import { getRouteHref } from '../../src/navigation/routes';
import { useSettingsStore } from '../../src/settings/store';
import { useTheme } from '../../src/theme/useTheme';
import { tokens } from '../../src/theme/tokens';

const CATEGORY_IDS: AzkarCategoryId[] = ['morning', 'evening', 'after-prayer', 'sleep'];

function isCategoryId(value: string | undefined): value is AzkarCategoryId {
  return CATEGORY_IDS.includes(value as AzkarCategoryId);
}

function formatReferenceDigits(reference: string, language: 'ar' | 'en'): string {
  return language === 'ar'
    ? reference.replace(/[0-9]/g, (digit) => formatNumber(Number(digit), language))
    : reference;
}

function HeaderCurveDivider({ backgroundColor }: { backgroundColor: string }) {
  return (
    <View style={styles.curveContainer}>
      <Svg width="100%" height={24} viewBox="0 0 375 24" preserveAspectRatio="none">
        <Path d="M0,0 C120,24 255,24 375,0 L375,24 L0,24 Z" fill={backgroundColor} />
      </Svg>
    </View>
  );
}

export default function DhikrScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ category?: string; item?: string }>();
  const { t } = useTranslation();
  const { theme } = useTheme();
  const lang = useSettingsStore((state) => state.lang);
  const showTransliteration = useSettingsStore((state) => state.showTransliteration);
  const showTranslation = useSettingsStore((state) => state.showTranslation);
  const vibration = useSettingsStore((state) => state.vibration);
  const fontSize = useSettingsStore((state) => state.quranFontSize);
  const reduceMotion = useReducedMotion();
  const isRTL = lang === 'ar';
  const paramCategory = params.category;
  const validCategory = isCategoryId(paramCategory);
  const categoryId: AzkarCategoryId = validCategory ? paramCategory : 'morning';
  const category = useMemo(() => getAzkarCategory(categoryId), [categoryId]);
  const categoryQuery = useAzkarCategory(categoryId);
  const progressState = useAzkarProgress(category);
  const favoriteState = useAzkarFavorites();
  const requestedIndex = Number(params.item);
  const [activeIndex, setActiveIndex] = useState(() => {
    if (Number.isInteger(requestedIndex) && requestedIndex >= 0) {
      return requestedIndex;
    }
    return progressState.nextUnfinishedIndex;
  });
  const initialPositionSet = useRef(params.item !== undefined);

  useFocusEffect(
    useCallback(() => {
      void favoriteState.refresh();
    }, [favoriteState.refresh]),
  );

  useKeepAwake('azkar-counter');

  useEffect(() => {
    if (!initialPositionSet.current && progressState.isLoaded) {
      setActiveIndex(progressState.nextUnfinishedIndex);
      initialPositionSet.current = true;
    }
  }, [progressState.isLoaded, progressState.nextUnfinishedIndex]);

  useEffect(() => {
    setActiveIndex((current) =>
      Math.min(current, Math.max(0, category.items.length)),
    );
  }, [category.items.length]);

  const item = category.items[activeIndex];
  const count = item ? progressState.counts[item.id] ?? 0 : 0;
  const isComplete = category.items.length > 0 && activeIndex >= category.items.length;
  const returnToAzkar = useCallback(
    () => router.replace(getRouteHref({ name: 'azkarTab' })),
    [router],
  );

  useEffect(() => {
    if (!item || !progressState.progress.completedIds.includes(item.id)) {
      return;
    }
    const timer = setTimeout(() => {
      setActiveIndex(progressState.nextUnfinishedIndex);
    }, tokens.count.azkarAdvanceDelay);
    return () => clearTimeout(timer);
  }, [item, progressState.nextUnfinishedIndex, progressState.progress.completedIds]);

  const completeItem = useCallback(
    (selectedItem: NonNullable<typeof item>) => {
      if (vibration) {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
          (error: unknown) => console.warn('Unable to play completion haptic.', error),
        );
      }
      AccessibilityInfo.announceForAccessibility(t('azkar.itemComplete'));
      progressState.increment(selectedItem);
    },
    [progressState, t, vibration],
  );

  const addCount = useCallback(() => {
    if (!item || progressState.progress.completedIds.includes(item.id)) {
      return;
    }
    if (vibration) {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch((error: unknown) =>
        console.warn('Unable to play count haptic.', error),
      );
    }
    if (count + 1 >= item.repeat) {
      completeItem(item);
    } else {
      progressState.increment(item);
    }
  }, [completeItem, count, item, progressState, vibration]);

  const changeIndex = useCallback(
    (offset: number) => {
      const next = Math.min(Math.max(0, activeIndex + offset), category.items.length - 1);
      setActiveIndex(next);
    },
    [activeIndex, category.items.length],
  );

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_event, gesture) =>
          Math.abs(gesture.dx) > tokens.spacing[32] &&
          Math.abs(gesture.dx) > Math.abs(gesture.dy),
        onPanResponderRelease: (_event, gesture) => {
          const swipeNext = isRTL ? gesture.dx > 0 : gesture.dx < 0;
          changeIndex(swipeNext ? 1 : -1);
        },
      }),
    [changeIndex, isRTL],
  );

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code === 'Space' || event.code === 'Enter') {
        event.preventDefault();
        addCount();
      } else if (event.code === 'ArrowRight') {
        event.preventDefault();
        changeIndex(isRTL ? -1 : 1);
      } else if (event.code === 'ArrowLeft') {
        event.preventDefault();
        changeIndex(isRTL ? 1 : -1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [addCount, changeIndex, isRTL]);

  const bodyBgColor = theme.dark ? theme.colors.background : '#F7F4EB';
  const { isDesktop, readingMaxWidth } = useResponsiveLayout();

  if (!validCategory || categoryQuery.isError) {
    return (
      <SafeAreaView style={[styles.screen, styles.center, { backgroundColor: bodyBgColor }]}>
        <Text style={[styles.emptyText, { color: theme.colors.muted }]}>
          {validCategory ? t('azkar.loadError') : t('azkar.invalidCategory')}
        </Text>
        <Button
          accessibilityLabel={t('azkar.back')}
          label={t('azkar.back')}
          onPress={returnToAzkar}
          themeColors={theme.colors}
          variant="ghost"
        />
      </SafeAreaView>
    );
  }

  if (category.items.length === 0) {
    return (
      <SafeAreaView style={[styles.screen, styles.center, { backgroundColor: bodyBgColor }]}>
        <Text style={[styles.emptyText, { color: theme.colors.muted }]}>{t('azkar.empty')}</Text>
        <Button
          accessibilityLabel={t('azkar.back')}
          label={t('azkar.back')}
          onPress={returnToAzkar}
          themeColors={theme.colors}
          variant="ghost"
        />
      </SafeAreaView>
    );
  }

  if (isComplete) {
    return (
      <SafeAreaView style={[styles.screen, { backgroundColor: bodyBgColor }]}>
        <CompletionState
          title={t('azkar.accepted')}
          buttonLabel={t('azkar.back')}
          onPress={returnToAzkar}
          themeColors={theme.colors}
        />
      </SafeAreaView>
    );
  }

  if (!item) {
    return null;
  }

  const title = t(`azkar.categories.${categoryId}`);
  const counterValue = t('azkar.currentCount', {
    count: formatNumber(count, lang),
    repeat: formatNumber(item.repeat, lang),
  });
  const translation = showTranslation && item.translation
    ? lang === 'ar'
      ? item.translation.ar ?? item.translation.en
      : item.translation.en
    : undefined;
  const sourceLine = t('azkar.sourceLine', {
    source: item.source,
    textSource: item.textSource,
    reference: formatReferenceDigits(item.reference, lang),
    grade: t(`azkar.grades.${item.grade}`),
  });
  const timingLabel =
    item.timing === 'upon-waking' ? t('azkar.timing.uponWaking') : undefined;
  const isFavorite = favoriteState.favorites.some(
    (favorite) => favorite.categoryId === categoryId && favorite.itemId === item.id,
  );
  const toggleFavorite = async () => {
    try {
      await favoriteState.toggleFavorite({ categoryId, itemId: item.id });
    } catch (error: unknown) {
      console.error('Unable to update azkar favorite.', error);
      Alert.alert(t('errors.title'), t('azkar.favoriteSaveError'));
    }
  };

  return (
    <View style={[styles.screen, { backgroundColor: bodyBgColor }]}>
      <View style={styles.content} {...panResponder.panHandlers}>
        {/* Top Header Container */}
        <View style={[styles.headerContainer, { paddingTop: isDesktop ? 20 : Math.max(insets.top, 16) }]}>
          <IslamicHeaderBackground colors={theme.colors} dark={theme.dark} />

          <View style={[styles.headerRow, { maxWidth: readingMaxWidth, flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('accessibility.back')}
              onPress={() => router.back()}
              style={styles.headerButton}
            >
              <Text style={styles.chevron}>{isRTL ? '›' : '‹'}</Text>
            </Pressable>

            <View style={styles.heading}>
              <Text style={styles.categoryName}>{title}</Text>
              <Text style={styles.index}>
                {t('azkar.itemOf', {
                  index: formatNumber(activeIndex + 1, lang),
                  total: formatNumber(category.items.length, lang),
                })}
              </Text>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t(isFavorite ? 'azkar.removeFavorite' : 'azkar.addFavorite')}
              accessibilityState={{
                selected: isFavorite,
                disabled: !favoriteState.isLoaded,
              }}
              disabled={!favoriteState.isLoaded}
              onPress={() => void toggleFavorite()}
              style={styles.favoriteButton}
            >
              <TabIcon
                name="favorite"
                color={isFavorite ? '#D4AF37' : 'rgba(255, 255, 255, 0.6)'}
                size={22}
              />
            </Pressable>
          </View>

          <HeaderCurveDivider backgroundColor={bodyBgColor} />
        </View>

        <View style={[styles.readerBody, { maxWidth: readingMaxWidth }]}>
          <SegmentedProgress
            total={category.items.length}
            activeIndex={activeIndex}
            completed={progressState.completedCount}
            primary="#0C4538"
            current="#D4AF37"
            inactive="#E2D8C3"
            isRTL={isRTL}
          />

          <View style={[styles.readerMain, isDesktop && { flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', gap: 28 }]}>
            <View style={[styles.cardArea, isDesktop && styles.cardAreaDesktop]}>
              <DhikrCard
                arabic={item.arabic}
                transliteration={showTransliteration ? item.transliteration : undefined}
                translation={translation}
                repeat={t('azkar.repeat', { n: formatNumber(item.repeat, lang) })}
                source={sourceLine}
                timingLabel={timingLabel}
                fontSize={Math.max(tokens.sizes.azkarFontSizeMin, fontSize)}
                themeColors={theme.colors}
              />
            </View>

            <View style={[styles.counterSection, isDesktop && styles.counterSectionDesktop]}>
              <CounterButton
                count={count}
                countText={formatNumber(count, lang)}
                repeat={item.repeat}
                label={t('azkar.tapToCount')}
                countLabel={counterValue}
                themeColors={theme.colors}
                onPressIn={addCount}
                reduceMotion={reduceMotion}
              />
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  center: { alignItems: 'center', justifyContent: 'center', padding: 20 },
  content: { flex: 1 },
  headerContainer: {
    backgroundColor: '#0C4538',
    paddingBottom: 20,
    position: 'relative',
    overflow: 'hidden',
  },
  headerRow: {
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: 20,
    marginTop: 8,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.4)',
  },
  chevron: {
    fontSize: 24,
    color: '#D4AF37',
    marginTop: -2,
  },
  heading: {
    alignItems: 'center',
  },
  categoryName: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  index: {
    fontSize: 12,
    color: '#D4AF37',
    marginTop: 2,
  },
  favoriteButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.4)',
  },
  curveContainer: {
    position: 'absolute',
    bottom: -1,
    left: 0,
    right: 0,
  },
  readerBody: {
    flex: 1,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingTop: 10,
    justifyContent: 'space-between',
    paddingBottom: 20,
  },
  readerMain: {
    flex: 1,
    justifyContent: 'space-between',
  },
  cardArea: {
    flex: 1,
    marginVertical: 10,
    justifyContent: 'center',
  },
  cardAreaDesktop: {
    minWidth: 0,
  },
  counterSection: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterSectionDesktop: {
    paddingHorizontal: 12,
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 16,
  },
});
