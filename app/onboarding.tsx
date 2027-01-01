import { useCallback, useEffect, useRef, useState } from 'react';
import type { ListViewToken } from '@react-native/virtualized-lists';
import {
  Alert,
  BackHandler,
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { OnboardingSlide } from '../src/components/OnboardingSlide';
import { useReducedMotion } from '../src/hooks/useReducedMotion';
import { completeOnboarding } from '../src/storage';
import { useTheme } from '../src/theme/useTheme';

type SlideId = 'quran' | 'azkar' | 'prayer';

type SlideContent = {
  id: SlideId;
  icon: 'book' | 'beads' | 'clock';
  titleKey: `onboarding.slides.${SlideId}.title`;
  bodyKey: `onboarding.slides.${SlideId}.body`;
};

const SLIDES: SlideContent[] = [
  {
    id: 'quran',
    icon: 'book',
    titleKey: 'onboarding.slides.quran.title',
    bodyKey: 'onboarding.slides.quran.body',
  },
  {
    id: 'azkar',
    icon: 'beads',
    titleKey: 'onboarding.slides.azkar.title',
    bodyKey: 'onboarding.slides.azkar.body',
  },
  {
    id: 'prayer',
    icon: 'clock',
    titleKey: 'onboarding.slides.prayer.title',
    bodyKey: 'onboarding.slides.prayer.body',
  },
];

const VIEWABILITY_CONFIG = { itemVisiblePercentThreshold: 60 };

export default function OnboardingRoute() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const { theme } = useTheme();
  const { width } = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  const listRef = useRef<FlatList<SlideContent>>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const isRTL = i18n.language === 'ar';
  const isArabic = i18n.language === 'ar';

  const finishOnboarding = useCallback(async () => {
    try {
      await completeOnboarding();
      router.replace('/(tabs)');
    } catch (error: unknown) {
      console.error('Unable to save onboarding completion.', error);
      Alert.alert(t('errors.title'), t('errors.storage'));
    }
  }, [router, t]);

  const goToIndex = useCallback(
    (index: number) => {
      setActiveIndex(index);
      listRef.current?.scrollToIndex({
        index,
        animated: !reduceMotion,
      });
    },
    [reduceMotion],
  );

  const onNext = useCallback(() => {
    if (activeIndex === SLIDES.length - 1) {
      void finishOnboarding();
      return;
    }
    goToIndex(activeIndex + 1);
  }, [activeIndex, finishOnboarding, goToIndex]);

  const onSkip = useCallback(() => {
    void finishOnboarding();
  }, [finishOnboarding]);

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: ListViewToken[] }) => {
      const visibleItem = viewableItems.find((item) => item.isViewable && item.index !== null);
      if (visibleItem?.index !== null && visibleItem?.index !== undefined) {
        setActiveIndex(visibleItem.index);
      }
    },
  ).current;

  const onScrollEnd = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const offset = event.nativeEvent.contentOffset.x;
      const index = Math.round(Math.abs(offset) / width);
      setActiveIndex(Math.min(Math.max(index, 0), SLIDES.length - 1));
    },
    [width],
  );

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (activeIndex === 0) {
        return false;
      }
      goToIndex(activeIndex - 1);
      return true;
    });

    return () => subscription.remove();
  }, [activeIndex, goToIndex]);

  const renderItem = useCallback(
    ({ item, index }: { item: SlideContent; index: number }) => (
      <View style={[styles.page, { width }]}>
        <OnboardingSlide
          icon={item.icon}
          title={t(item.titleKey)}
          description={t(item.bodyKey)}
          activeIndex={activeIndex}
          total={SLIDES.length}
          isLast={index === SLIDES.length - 1}
          isArabic={isArabic}
          isRTL={isRTL}
          reduceMotion={reduceMotion}
          skipLabel={t('buttons.skip')}
          nextLabel={t('buttons.next')}
          startLabel={t('buttons.getStarted')}
          onSkip={onSkip}
          onNext={onNext}
          theme={theme}
        />
      </View>
    ),
    [activeIndex, isArabic, isRTL, onNext, onSkip, reduceMotion, t, theme, width],
  );

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
      <FlatList
        ref={listRef}
        data={SLIDES}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        bounces={false}
        overScrollMode="never"
        inverted={isRTL}
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onScrollEnd}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={VIEWABILITY_CONFIG}
        getItemLayout={(_, index) => ({
          length: width,
          offset: width * index,
          index,
        })}
        style={styles.list}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  list: {
    flex: 1,
  },
  page: {
    flex: 1,
  },
});
