import { FlashList } from '@shopify/flash-list';
import { activateKeepAwakeAsync, deactivateKeepAwake } from '../../src/hooks/useKeepAwake';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ViewToken } from '@shopify/flash-list';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { Button } from '../../src/components/Button';
import { AudioControls } from '../../src/components/quran/AudioControls';
import { useSurahList, useSurahText } from '../../src/data/hooks';
import { formatNumber } from '../../src/format';
import { useQuranBookmarks } from '../../src/quran/bookmarks';
import { getOfflineSurahText } from '../../src/quran/offline';
import { saveLastRead } from '../../src/quran/useLastRead';
import { getRouteHref } from '../../src/navigation/routes';
import { useResponsiveLayout } from '../../src/hooks/useResponsiveLayout';
import { useSettingsStore } from '../../src/settings/store';
import { tokens } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/useTheme';
import { useQuranAudio } from '../../src/quran/useQuranAudio';

const VERSES_PER_CHUNK = 16;
const VIEWABILITY_CONFIG = { itemVisiblePercentThreshold: 10 };

function getBasmalaFromBundledQuran(): string {
  const verse = getOfflineSurahText(1).verses.find((entry) => entry.number === 1);
  if (!verse) {
    throw new Error('The bundled Al-Fatiha text is missing verse 1.');
  }
  return verse.arabic;
}

const BASMALA_TEXT = getBasmalaFromBundledQuran();

export default function QuranReaderScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ surah?: string; verse?: string }>();
  const { t } = useTranslation();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const lang = useSettingsStore((state) => state.lang);
  const keepAwake = useSettingsStore((state) => state.keepScreenOnReading);
  const fontSize = useSettingsStore((state) => state.quranFontSize);
  const setFontSize = useSettingsStore((state) => state.setQuranFontSize);
  const isRTL = lang === 'ar';
  const { isDesktop, readingMaxWidth } = useResponsiveLayout();
  const [sliderWidth, setSliderWidth] = useState(0);
  const [showFontBar, setShowFontBar] = useState(false);

  const surahId = Number(params.surah);
  const validSurahId =
    Number.isInteger(surahId) && surahId >= 1 && surahId <= 114 ? surahId : 1;
  const metadataQuery = useSurahList();
  const bookmarks = useQuranBookmarks();
  const metadata = useMemo(
    () => metadataQuery.data?.find((surah) => surah.id === validSurahId),
    [metadataQuery.data, validSurahId],
  );
  const requestedVerse = Number(params.verse ?? 1);
  const initialVerse =
    Number.isInteger(requestedVerse) &&
    requestedVerse > 0 &&
    (metadata === undefined || requestedVerse <= metadata.versesCount)
      ? requestedVerse
      : 1;
  const [selectedVerse, setSelectedVerse] = useState(initialVerse);

  const textQuery = useSurahText(validSurahId, metadata?.versesCount);
  const firstVerseText = textQuery.data?.verses[0]?.arabic ?? '';
  const firstVerseStartsWithBasmala =
    firstVerseText.startsWith(BASMALA_TEXT);
  const firstVerseIsBasmalaOnly = firstVerseText.trim() === BASMALA_TEXT;
  const verseChunks = useMemo(() => {
    const verses = textQuery.data?.verses ?? [];
    const chunks: typeof verses[] = [];
    for (let index = 0; index < verses.length; index += VERSES_PER_CHUNK) {
      chunks.push(verses.slice(index, index + VERSES_PER_CHUNK));
    }
    return chunks;
  }, [textQuery.data?.verses]);
  const verseChunksRef = useRef(verseChunks);
  verseChunksRef.current = verseChunks;
  const visibleChunkIndex = useRef<number | null>(null);
  const userScrolling = useRef(false);
  const scrollEndTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastReadSaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latestLastRead = useRef<{ surah: number; verse: number } | null>(null);
  const lastReadSaveErrorShown = useRef(false);
  const selectedVerseExists = textQuery.data?.verses.some(
    (verse) => verse.number === selectedVerse,
  );
  if (selectedVerseExists) {
    latestLastRead.current = { surah: validSurahId, verse: selectedVerse };
  }

  const isSelectedBookmarked = bookmarks.bookmarks.some(
    (b) => b.surah === validSurahId && b.verse === selectedVerse,
  );
  const [highlightAlpha, setHighlightAlpha] = useState(0);
  const highlightBackgroundColor = theme.dark
    ? `rgba(205, 171, 83, ${highlightAlpha * 0.2})`
    : `rgba(145, 108, 38, ${highlightAlpha * 0.14})`;

  useEffect(() => {
    setSelectedVerse(initialVerse);
  }, [initialVerse, validSurahId]);

  useEffect(() => {
    if (isSelectedBookmarked) {
      setHighlightAlpha(1);
      return;
    }

    setHighlightAlpha(0);
    let fadeOutInterval: ReturnType<typeof setInterval> | undefined;
    const fadeInInterval = setInterval(() => {
      setHighlightAlpha((alpha) => {
        const nextAlpha = Math.min(1, alpha + 0.2);
        if (nextAlpha === 1) {
          clearInterval(fadeInInterval);
        }
        return nextAlpha;
      });
    }, 40);
    const fadeTimeout = setTimeout(() => {
      clearInterval(fadeInInterval);
      fadeOutInterval = setInterval(() => {
        setHighlightAlpha((alpha) => {
          const nextAlpha = Math.max(0, alpha - 0.1);
          if (nextAlpha === 0 && fadeOutInterval) {
            clearInterval(fadeOutInterval);
          }
          return nextAlpha;
        });
      }, 80);
    }, 3200);

    return () => {
      clearInterval(fadeInInterval);
      clearTimeout(fadeTimeout);
      if (fadeOutInterval) {
        clearInterval(fadeOutInterval);
      }
    };
  }, [isSelectedBookmarked, selectedVerse]);

  useEffect(() => {
    if (!keepAwake) {
      return;
    }
    void activateKeepAwakeAsync('quran-reader').catch((error: unknown) =>
      console.error('Unable to keep the Quran screen awake.', error),
    );
    return () => {
      void deactivateKeepAwake('quran-reader').catch((error: unknown) =>
        console.error('Unable to release Quran screen wake lock.', error),
      );
    };
  }, [keepAwake]);

  useEffect(() => {
    if (!selectedVerseExists) {
      return;
    }
    if (lastReadSaveTimer.current) {
      clearTimeout(lastReadSaveTimer.current);
    }
    lastReadSaveTimer.current = setTimeout(() => {
      lastReadSaveTimer.current = null;
      void saveLastRead({ surah: validSurahId, verse: selectedVerse })
        .then(() => {
          lastReadSaveErrorShown.current = false;
        })
        .catch((error: unknown) => {
          console.error('Unable to save the Quran reading position.', error);
          if (!lastReadSaveErrorShown.current) {
            lastReadSaveErrorShown.current = true;
            Alert.alert(t('errors.title'), t('errors.storage'));
          }
        });
    }, 250);
    return () => {
      if (lastReadSaveTimer.current) {
        clearTimeout(lastReadSaveTimer.current);
        lastReadSaveTimer.current = null;
      }
    };
  }, [selectedVerseExists, t, validSurahId, selectedVerse]);

  useEffect(
    () => () => {
      if (lastReadSaveTimer.current) {
        clearTimeout(lastReadSaveTimer.current);
      }
      const position = latestLastRead.current;
      if (position) {
        void saveLastRead(position).catch((error: unknown) =>
          console.error('Unable to flush the Quran reading position.', error),
        );
      }
    },
    [],
  );

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: ViewToken<(typeof verseChunks)[number]>[] }) => {
      const firstVisible = viewableItems
        .filter((item) => item.isViewable && item.index !== null)
        .sort((first, second) => (first.index ?? Infinity) - (second.index ?? Infinity))[0];
      if (!firstVisible || firstVisible.index === null) {
        return;
      }
      visibleChunkIndex.current = firstVisible.index;
      const firstVerse = verseChunksRef.current[firstVisible.index]?.[0]?.number;
      if (userScrolling.current && firstVerse !== undefined) {
        setSelectedVerse(firstVerse);
      }
    },
  ).current;

  const persistVisibleChunk = useCallback(() => {
    if (scrollEndTimer.current) {
      clearTimeout(scrollEndTimer.current);
      scrollEndTimer.current = null;
    }
    const index = visibleChunkIndex.current;
    const firstVerse = index === null ? undefined : verseChunksRef.current[index]?.[0]?.number;
    if (firstVerse !== undefined) {
      setSelectedVerse(firstVerse);
    }
    userScrolling.current = false;
  }, []);

  const handleScrollEndDrag = useCallback(() => {
    if (scrollEndTimer.current) {
      clearTimeout(scrollEndTimer.current);
    }
    scrollEndTimer.current = setTimeout(persistVisibleChunk, 250);
  }, [persistVisibleChunk]);

  const handleMomentumScrollBegin = useCallback(() => {
    if (scrollEndTimer.current) {
      clearTimeout(scrollEndTimer.current);
      scrollEndTimer.current = null;
    }
  }, []);

  useEffect(
    () => () => {
      if (scrollEndTimer.current) {
        clearTimeout(scrollEndTimer.current);
      }
    },
    [],
  );

  const fontRatio =
    (fontSize - tokens.sizes.readingFontMin) /
    (tokens.sizes.readingFontMax - tokens.sizes.readingFontMin);
  const sliderThumbOffset =
    Math.max(0, Math.min(1, fontRatio)) *
    Math.max(0, sliderWidth - tokens.sizes.sliderThumb);
  const updateFontSizeFromSlider = useCallback(
    (touchX: number) => {
      if (sliderWidth <= 0) {
        return;
      }
      const position = Math.max(0, Math.min(1, touchX / sliderWidth));
      const ratio = isRTL ? 1 - position : position;
      const range = tokens.sizes.readingFontMax - tokens.sizes.readingFontMin;
      const step = tokens.sizes.readingFontStep;
      const nextSize =
        tokens.sizes.readingFontMin + Math.round((ratio * range) / step) * step;
      setFontSize(Math.min(tokens.sizes.readingFontMax, nextSize));
    },
    [isRTL, setFontSize, sliderWidth],
  );
  const sliderPanResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (event) =>
          updateFontSizeFromSlider(event.nativeEvent.locationX),
        onPanResponderMove: (event) =>
          updateFontSizeFromSlider(event.nativeEvent.locationX),
      }),
    [updateFontSizeFromSlider],
  );

  const handleToggleBookmark = async () => {
    if (!bookmarks.isLoaded) {
      return;
    }
    try {
      await bookmarks.toggle({ surah: validSurahId, verse: selectedVerse });
      Alert.alert(
        t('quran.bookmark'),
        isSelectedBookmarked ? t('quran.bookmarkRemoved') : t('quran.bookmarkAdded'),
      );
    } catch {
      Alert.alert(t('errors.title'), t('quran.bookmarkStorageError'));
    }
  };

  const pageColor = theme.dark ? theme.colors.headerPrimary : theme.colors.background;
  const frameColor = theme.dark ? theme.colors.gold : theme.colors.line;
  const audio = useQuranAudio(validSurahId, metadata?.versesCount ?? 0);
  const mushafHeader = metadata ? (
    <View style={styles.mushafHeader}>
      <View
        style={[
          styles.surahBanner,
          {
            backgroundColor: theme.dark ? '#1B312A' : theme.colors.tint,
            borderColor: theme.dark ? theme.colors.gold : theme.colors.goldText,
          },
        ]}
      >
        <Text style={[styles.bannerDiamond, { color: theme.dark ? theme.colors.gold : theme.colors.goldText }]}>
          ◆
        </Text>
        <Text
          style={[
            styles.bannerName,
            { color: theme.colors.text },
          ]}
        >
          سُورَةُ {metadata.nameArabic}
        </Text>
        <Text style={[styles.bannerDiamond, { color: theme.dark ? theme.colors.gold : theme.colors.goldText }]}>
          ◆
        </Text>
      </View>
      {validSurahId !== 1 && validSurahId !== 9 ? (
        <Text
          onPress={firstVerseStartsWithBasmala ? () => setSelectedVerse(1) : undefined}
          style={[
            styles.basmala,
            {
              color: theme.colors.text,
              fontSize: fontSize + tokens.spacing[4],
              lineHeight: (fontSize + tokens.spacing[4]) * 2.2,
              backgroundColor:
                firstVerseStartsWithBasmala && selectedVerse === 1
                  ? highlightBackgroundColor
                  : 'transparent',
              borderRadius:
                firstVerseStartsWithBasmala && selectedVerse === 1
                  ? tokens.radii.medium
                  : 0,
            },
          ]}
        >
          {BASMALA_TEXT}
          {firstVerseIsBasmalaOnly ? (
            <Text style={[styles.verseMarker, { color: theme.colors.goldText }]}>
              {' '}﴿{formatNumber(1, lang)}﴾
            </Text>
          ) : null}
        </Text>
      ) : null}
    </View>
  ) : null;

  return (
    <SafeAreaView
      edges={['left', 'right']}
      style={[styles.screen, { backgroundColor: theme.colors.background }]}
    >
      <View
        style={[
          styles.screenContent,
          {
            maxWidth: readingMaxWidth,
            paddingTop: isDesktop ? tokens.spacing[16] : Math.max(insets.top + tokens.spacing[8], tokens.spacing[20]),
            paddingBottom: isDesktop ? tokens.spacing[16] : Math.max(insets.bottom, tokens.spacing[8]),
          },
        ]}
      >
      <View style={[styles.header, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('accessibility.back')}
          onPress={() => router.back()}
          style={[styles.iconBtn, { backgroundColor: theme.colors.surface }]}
        >
          <Text style={[styles.backText, { color: theme.colors.primary }]}>
            {isRTL ? '›' : '‹'}
          </Text>
        </Pressable>

        <View style={styles.headerCenter}>
          {metadata ? (
            <>
              <Text numberOfLines={1} style={[styles.headerTitle, { color: theme.colors.text }]}>
                {isRTL ? metadata.nameArabic : metadata.nameTransliterated}
              </Text>
              <Text numberOfLines={1} style={[styles.headerSubtitle, { color: theme.colors.muted }]}>
                {t(`quran.${metadata.revelation}`)} •{' '}
                {t('quran.verses', {
                  count: metadata.versesCount,
                  n: formatNumber(metadata.versesCount, lang),
                })}
              </Text>
            </>
          ) : null}
        </View>

        <View style={[styles.headerActions, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('quran.readingSize')}
            accessibilityState={{ expanded: showFontBar }}
            onPress={() => setShowFontBar((prev) => !prev)}
            style={[
              styles.iconBtn,
              { backgroundColor: showFontBar ? theme.colors.tint : theme.colors.surface },
            ]}
          >
            <Text style={[styles.aaText, { color: theme.colors.primary }]}>Aa</Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              isSelectedBookmarked ? t('quran.removeBookmark') : t('quran.bookmark')
            }
            accessibilityState={{ disabled: !bookmarks.isLoaded }}
            disabled={!bookmarks.isLoaded}
            onPress={handleToggleBookmark}
            style={[
              styles.iconBtn,
              {
                backgroundColor: isSelectedBookmarked ? theme.colors.gold : theme.colors.surface,
              },
            ]}
          >
            <BookmarkIcon
              color={isSelectedBookmarked ? theme.colors.text : theme.colors.primary}
              filled={isSelectedBookmarked}
            />
          </Pressable>
        </View>
      </View>

      {/* Mushaf Continuous Page Card */}
      {metadataQuery.isError ? (
        <View style={styles.empty}>
          <Text style={[styles.message, { color: theme.colors.muted }]}>
            {t('quran.loadError')}
          </Text>
          <Button
            accessibilityLabel={t('quran.retry')}
            label={t('quran.retry')}
            onPress={() => void metadataQuery.refetch()}
            themeColors={theme.colors}
          />
        </View>
      ) : metadataQuery.isPending || textQuery.isPending ? (
        <Text style={[styles.message, { color: theme.colors.muted }]}>{t('quran.loading')}</Text>
      ) : textQuery.isError ? (
        <View style={styles.empty}>
          <Text style={[styles.message, { color: theme.colors.muted }]}>
            {t('quran.noImportedText')}
          </Text>
          <Button
            accessibilityLabel={t('quran.retry')}
            label={t('quran.retry')}
            onPress={() => void textQuery.refetch()}
            themeColors={theme.colors}
          />
        </View>
      ) : textQuery.data?.verses.length === 0 ? (
        <View style={styles.empty}>
          <Text style={[styles.message, { color: theme.colors.muted }]}>
            {t('quran.noImportedText')}
          </Text>
          <Button
            accessibilityLabel={t('accessibility.back')}
            label={t('accessibility.back')}
            onPress={() => router.back()}
            themeColors={theme.colors}
            variant="ghost"
          />
        </View>
      ) : (
        <FlashList
          data={verseChunks}
          keyExtractor={(chunk) => String(chunk[0]?.number ?? 0)}
          initialScrollIndex={Math.min(
            Math.floor((selectedVerse - 1) / VERSES_PER_CHUNK),
            Math.max(0, verseChunks.length - 1),
          )}
          viewabilityConfig={VIEWABILITY_CONFIG}
          onViewableItemsChanged={onViewableItemsChanged}
          onScrollBeginDrag={() => {
            userScrolling.current = true;
          }}
          onScrollEndDrag={handleScrollEndDrag}
          onMomentumScrollBegin={handleMomentumScrollBegin}
          onMomentumScrollEnd={persistVisibleChunk}
          ListHeaderComponent={mushafHeader}
          renderItem={({ item: verses }) => (
            <View>
              <Text
                style={[
                  styles.mushafFlow,
                  { color: theme.colors.text, textAlign: 'justify' },
                ]}
              >
                {verses.map((verse) => {
                  const isSelected = verse.number === selectedVerse;
                  const verseText =
                    verse.number === 1 && firstVerseStartsWithBasmala
                      ? verse.arabic.slice(BASMALA_TEXT.length).trimStart()
                      : verse.arabic;
                  if (!verseText) {
                    return null;
                  }
                  return (
                    <Text
                      key={verse.number}
                      onPress={() => setSelectedVerse(verse.number)}
                      style={[
                        styles.verseInline,
                        {
                          fontSize,
                          lineHeight: fontSize * 2,
                          color: theme.colors.text,
                          writingDirection: 'rtl',
                          backgroundColor: isSelected
                            ? highlightBackgroundColor
                            : 'transparent',
                          borderRadius: isSelected ? tokens.radii.medium : 0,
                        },
                      ]}
                    >
                      {verseText}{' '}
                      <Text
                        style={[
                          styles.verseMarker,
                          {
                            color: theme.colors.goldText,
                            backgroundColor: isSelected
                              ? highlightBackgroundColor
                              : 'transparent',
                            borderRadius: isSelected ? tokens.radii.medium : 0,
                          },
                        ]}
                      >
                        ﴿{formatNumber(verse.number, lang)}﴾{' '}
                      </Text>
                    </Text>
                  );
                })}
              </Text>
            </View>
          )}
          style={styles.pageCard}
          contentContainerStyle={styles.pageContent}
          showsVerticalScrollIndicator={false}
        />
      )}

      <View style={[styles.navigationBar, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('quran.previousSurah')}
          accessibilityState={{ disabled: validSurahId <= 1 }}
          disabled={validSurahId <= 1}
          onPress={() =>
            router.replace(
              getRouteHref({ name: 'quranReader', surah: validSurahId - 1, verse: 1 }),
            )
          }
          style={[
            styles.navigationButton,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.line,
              opacity: validSurahId <= 1 ? 0.45 : 1,
              flexDirection: isRTL ? 'row-reverse' : 'row',
            },
          ]}
        >
          <ChevronIcon color={theme.colors.primary} pointsLeft={!isRTL} />
          <Text style={[styles.navigationLabel, { color: theme.colors.text }]}>
            {t('quran.previousSurah')}
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('quran.nextSurah')}
          accessibilityState={{ disabled: validSurahId >= 114 }}
          disabled={validSurahId >= 114}
          onPress={() =>
            router.replace(
              getRouteHref({ name: 'quranReader', surah: validSurahId + 1, verse: 1 }),
            )
          }
          style={[
            styles.navigationButton,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.line,
              opacity: validSurahId >= 114 ? 0.45 : 1,
              flexDirection: isRTL ? 'row-reverse' : 'row',
            },
          ]}
        >
          <Text style={[styles.navigationLabel, { color: theme.colors.text }]}>
            {t('quran.nextSurah')}
          </Text>
          <ChevronIcon color={theme.colors.primary} pointsLeft={isRTL} />
        </Pressable>
      </View>

      <AudioControls
        isRTL={isRTL}
        lang={lang}
        surahName={metadata ? (isRTL ? metadata.nameArabic : metadata.nameTransliterated) : ''}
        selectedVerse={selectedVerse}
        verseLabel={t('quran.verse', { defaultValue: 'الآية' })}
        isPlaying={audio.isPlaying}
        isLoaded={audio.isLoaded}
        duration={audio.duration}
        currentTime={audio.currentTime}
        reciter={audio.reciter}
        reciterLabel={audio.reciterLabel}
        attribution={audio.attribution}
        playLabel={t('quran.play')}
        pauseLabel={t('quran.pause')}
        reciterLabelText={t('quran.reciter')}
        reciterOptions={[
          { id: 'alafasy', label: t('quran.reciterAlafasy') },
          { id: 'abdulBasetMujawwad', label: t('quran.reciterAbdulBaset') },
          { id: 'sudais', label: t('quran.reciterSudais') },
          { id: 'shuraim', label: t('quran.reciterShuraim') },
          { id: 'maherMuaiqly', label: t('quran.reciterMaherMuaiqly') },
          { id: 'saadGhamdi', label: t('quran.reciterSaadGhamdi') },
          { id: 'ahmadHudhaifi', label: t('quran.reciterAhmadHudhaifi') },
          { id: 'abubakrShatri', label: t('quran.reciterAbubakrShatri') },
          { id: 'minshawi', label: t('quran.reciterMinshawi') },
          { id: 'tablawi', label: t('quran.reciterTablawi') },
          { id: 'husary', label: t('quran.reciterHusary') },
        ]}
        audioErrorLabel={t('quran.audioError')}
        error={audio.error}
        colors={theme.colors}
        onToggle={audio.togglePlayback}
        onChangeReciter={audio.changeReciter}
      />

      {showFontBar ? (
      <View
        style={[
          styles.fontBar,
          {
            backgroundColor: theme.colors.surface,
            flexDirection: isRTL ? 'row-reverse' : 'row',
          },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('accessibility.decrease')}
          onPress={() =>
            setFontSize(
              Math.max(tokens.sizes.readingFontMin, fontSize - tokens.sizes.readingFontStep),
            )
          }
          style={styles.fontEdgeBtn}
        >
          <Text style={[styles.fontSmallA, { color: theme.colors.muted }]}>A</Text>
        </Pressable>

        <View
          {...sliderPanResponder.panHandlers}
          onLayout={(event) => setSliderWidth(event.nativeEvent.layout.width)}
          accessibilityRole="adjustable"
          accessibilityLabel={t('quran.readingSize')}
          accessibilityValue={{
            min: tokens.sizes.readingFontMin,
            max: tokens.sizes.readingFontMax,
            now: fontSize,
          }}
          style={[styles.sliderTrack, { backgroundColor: theme.colors.line }]}
        >
          <View
            style={[
              styles.sliderFill,
              {
                backgroundColor: theme.colors.primary,
                width: `${Math.max(0, Math.min(1, fontRatio)) * 100}%`,
                alignSelf: isRTL ? 'flex-end' : 'flex-start',
              },
            ]}
          />
          <View
            style={[
              styles.sliderThumb,
              {
                backgroundColor: theme.colors.primary,
                borderColor: theme.colors.surface,
                ...(isRTL
                  ? { right: sliderThumbOffset }
                  : { left: sliderThumbOffset }),
              },
            ]}
          />
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('accessibility.increase')}
          onPress={() =>
            setFontSize(
              Math.min(tokens.sizes.readingFontMax, fontSize + tokens.sizes.readingFontStep),
            )
          }
          style={styles.fontEdgeBtn}
        >
          <Text style={[styles.fontLargeA, { color: theme.colors.text }]}>A</Text>
        </Pressable>
      </View>
      ) : null}
      </View>
    </SafeAreaView>
  );
}

function BookmarkIcon({ color, filled }: { color: string; filled: boolean }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" accessible={false}>
      <Path
        d="M6 4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v17l-6-3.5L6 21V4Z"
        fill={filled ? color : 'none'}
        stroke={color}
        strokeWidth={tokens.sizes.iconStroke}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function ChevronIcon({ color, pointsLeft }: { color: string; pointsLeft: boolean }) {
  return (
    <Svg
      width={16}
      height={16}
      viewBox="0 0 24 24"
      style={{ transform: [{ scaleX: pointsLeft ? 1 : -1 }] }}
      accessible={false}
    >
      <Path
        d="m14 5-7 7 7 7"
        fill="none"
        stroke={color}
        strokeWidth={tokens.sizes.iconStroke}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  screenContent: {
    flex: 1,
    width: '100%',
    alignSelf: 'center',
  },
  header: {
    minHeight: 56,
    alignItems: 'center',
    paddingHorizontal: tokens.spacing[16],
    paddingVertical: tokens.spacing[8],
    gap: tokens.spacing[8],
  },
  iconBtn: {
    width: tokens.sizes.touchTarget,
    height: tokens.sizes.touchTarget,
    borderRadius: tokens.radii.medium,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backText: {
    fontSize: tokens.type.title,
    lineHeight: 30,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  headerTitle: {
    fontSize: tokens.type.section,
    fontWeight: tokens.type.weight.semibold,
  },
  headerSubtitle: {
    fontSize: tokens.type.caption,
  },
  headerActions: {
    alignItems: 'center',
    gap: tokens.spacing[8],
  },
  aaText: {
    fontSize: 15,
    fontWeight: tokens.type.weight.semibold,
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    padding: tokens.spacing[24],
    gap: tokens.spacing[12],
  },
  message: {
    padding: tokens.spacing[24],
    fontSize: tokens.type.body,
    textAlign: 'center',
  },
  pageCard: {
    flex: 1,
    marginHorizontal: tokens.spacing[8],
    marginBottom: tokens.spacing[8],
  },
  pageContent: {
    paddingHorizontal: tokens.sizes.readingPaddingHorizontal,
    paddingVertical: tokens.sizes.readingPaddingVertical,
    paddingBottom: tokens.spacing[32],
  },
  mushafHeader: {
    width: '100%',
    alignItems: 'center',
    paddingBottom: tokens.spacing[12],
  },
  surahBanner: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: tokens.spacing[20],
    paddingVertical: tokens.spacing[12],
    gap: tokens.spacing[12],
  },
  bannerDiamond: {
    fontSize: 12,
  },
  bannerName: {
    fontFamily: 'Amiri_700Bold',
    fontSize: tokens.type.title + 2,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  bannerDetails: {
    width: '100%',
    fontSize: tokens.type.caption,
    textAlign: 'center',
  },
  basmala: {
    width: '100%',
    marginTop: tokens.spacing[32],
    marginBottom: tokens.spacing[40],
    fontFamily: 'AmiriQuran_400Regular',
    textAlign: 'center',
    writingDirection: 'rtl',
    includeFontPadding: true,
  },
  mushafFlow: {
    writingDirection: 'rtl',
    textAlign: 'justify',
  },
  verseInline: {
    fontFamily: 'AmiriQuran_400Regular',
  },
  verseMarker: {
    fontSize: 20,
    fontFamily: 'AmiriQuran_400Regular',
  },
  navigationBar: {
    marginHorizontal: tokens.spacing[16],
    marginBottom: tokens.spacing[8],
    gap: tokens.spacing[8],
  },
  navigationButton: {
    flex: 1,
    minHeight: tokens.sizes.touchTarget,
    borderRadius: tokens.radii.medium,
    borderWidth: 1,
    paddingHorizontal: tokens.spacing[8],
    alignItems: 'center',
    justifyContent: 'center',
    gap: tokens.spacing[4],
  },
  navigationLabel: {
    flexShrink: 1,
    fontSize: tokens.type.caption,
    fontWeight: tokens.type.weight.medium,
    textAlign: 'center',
  },
  fontBar: {
    marginHorizontal: tokens.spacing[16],
    marginBottom: tokens.spacing[4],
    borderRadius: tokens.radii.card,
    paddingHorizontal: tokens.spacing[16],
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing[12],
  },
  fontEdgeBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fontSmallA: {
    fontSize: 13,
    fontWeight: tokens.type.weight.medium,
  },
  fontLargeA: {
    fontSize: 22,
    fontWeight: tokens.type.weight.semibold,
  },
  sliderTrack: {
    flex: 1,
    height: tokens.sizes.sliderTrack,
    borderRadius: tokens.radii.pill,
    justifyContent: 'center',
    position: 'relative',
  },
  sliderFill: {
    height: '100%',
    borderRadius: tokens.radii.pill,
  },
  sliderThumb: {
    position: 'absolute',
    width: tokens.sizes.sliderThumb,
    height: tokens.sizes.sliderThumb,
    borderRadius: tokens.radii.pill,
    borderWidth: tokens.sizes.sliderThumbBorder,
    top: -(tokens.sizes.sliderThumb - tokens.sizes.sliderTrack) / 2,
  },
});
