import { FlashList } from '@shopify/flash-list';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { BookmarkRow } from '../../src/components/quran/BookmarkRow';
import { JuzRow } from '../../src/components/quran/JuzRow';
import { ListStateView } from '../../src/components/quran/ListStateView';
import { SearchResultRow } from '../../src/components/quran/SearchResultRow';
import { SurahRow } from '../../src/components/quran/SurahRow';
import { IslamicHeaderBackground } from '../../src/components/IslamicHeaderBackground';
import { formatNumber } from '../../src/format';
import { useResponsiveLayout } from '../../src/hooks/useResponsiveLayout';
import { getRouteHref } from '../../src/navigation/routes';
import { useQuranList } from '../../src/quran/useQuranList';
import { parseQuranReference } from '../../src/quran/search';
import type { QuranJuz, QuranSearchResult } from '../../src/quran/offline';
import type { SurahMetadataData } from '../../src/data/schemas';
import { tokens } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/useTheme';

function HeaderCurveDivider({ backgroundColor }: { backgroundColor: string }) {
  return (
    <View style={styles.curveContainer}>
      <Svg width="100%" height={24} viewBox="0 0 375 24" preserveAspectRatio="none">
        <Path d="M0,0 C120,24 255,24 375,0 L375,24 L0,24 Z" fill={backgroundColor} />
      </Svg>
    </View>
  );
}

export default function QuranScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { theme } = useTheme();
  const list = useQuranList();
  const { isDesktop, contentMaxWidth } = useResponsiveLayout();
  const numColumns = isDesktop ? 2 : 1;

  const openReader = (surah: number, verse = 1) =>
    router.push(getRouteHref({ name: 'quranReader', surah, verse }));

  const renderSurah = ({ item, index }: { item: SurahMetadataData; index: number }) => (
    <View style={isDesktop ? styles.gridCell : undefined}>
      <SurahRow
        item={item}
        index={index}
        isRTL={list.isRTL}
        formattedId={formatNumber(item.id, list.lang)}
        formattedVerseCount={formatNumber(item.versesCount, list.lang)}
        revelationLabel={t(`quran.${item.revelation}`)}
        versesLabel={t('quran.verses', { count: item.versesCount, n: formatNumber(item.versesCount, list.lang) })}
        accessibilityLabel={`${item.nameTransliterated}, ${t('quran.verses', { count: item.versesCount, n: formatNumber(item.versesCount, list.lang) })}`}
        colors={theme.colors}
        onPress={() => openReader(item.id)}
      />
    </View>
  );

  const renderJuz = ({ item, index }: { item: QuranJuz; index: number }) => {
    const startSurah = list.surahQuery.data?.find((surah) => surah.id === item.startSurah);
    const endSurah = list.surahQuery.data?.find((surah) => surah.id === item.endSurah);
    const startName = startSurah ? (list.isRTL ? startSurah.nameArabic : startSurah.nameTransliterated) : formatNumber(item.startSurah, list.lang);
    const endName = endSurah ? (list.isRTL ? endSurah.nameArabic : endSurah.nameTransliterated) : formatNumber(item.endSurah, list.lang);
    const title = t('quran.juzNumber', { n: formatNumber(item.number, list.lang) });
    const range = t('quran.juzRange', { startSurah: startName, startVerse: formatNumber(item.startVerse, list.lang), endSurah: endName, endVerse: formatNumber(item.endVerse, list.lang) });
    return (
      <View style={isDesktop ? styles.gridCell : undefined}>
        <JuzRow
          index={index}
          isRTL={list.isRTL}
          formattedNumber={formatNumber(item.number, list.lang)}
          title={title}
          range={range}
          colors={theme.colors}
          accessibilityLabel={`${title}, ${range}`}
          onPress={() => openReader(item.startSurah, item.startVerse)}
        />
      </View>
    );
  };

  const renderBookmark = ({ item }: { item: { surah: number; verse: number } }) => {
    const metadata = list.surahQuery.data?.find((surah) => surah.id === item.surah);
    const surahName = metadata ? (list.isRTL ? metadata.nameArabic : metadata.nameTransliterated) : formatNumber(item.surah, list.lang);
    const verseLabel = t('quran.verseOf', { n: formatNumber(item.verse, list.lang), total: formatNumber(metadata?.versesCount ?? item.verse, list.lang) });
    return <BookmarkRow isRTL={list.isRTL} surahName={surahName} verseLabel={verseLabel} colors={theme.colors} accessibilityLabel={verseLabel} onPress={() => openReader(item.surah, item.verse)} />;
  };

  const renderSearchResult = ({ item }: { item: QuranSearchResult }) => {
    const surah = list.surahQuery.data?.find((entry) => entry.id === item.surah);
    const verseLabel = formatNumber(item.verse, list.lang);
    const surahName = surah?.nameArabic ?? formatNumber(item.surah, list.lang);
    return <SearchResultRow isRTL={list.isRTL} surahName={surahName} verseNumber={verseLabel} text={item.text} colors={theme.colors} accessibilityLabel={`${surahName}, ${t('quran.verseOf', { n: verseLabel, total: formatNumber(surah?.versesCount ?? item.verse, list.lang) })}`} onPress={() => openReader(item.surah, item.verse)} />;
  };

  const bodyBgColor = theme.dark ? theme.colors.background : '#F7F4EB';

  return (
    <View style={[styles.screen, { backgroundColor: bodyBgColor }]}>
      {/* Header Container */}
      <View style={[styles.headerContainer, { paddingTop: isDesktop ? 20 : Math.max(insets.top, 16) }]}>
        <IslamicHeaderBackground colors={theme.colors} dark={theme.dark} />

        <View style={[styles.headerContent, { maxWidth: contentMaxWidth }]}>
          <Text style={styles.title}>{t('quran.title')}</Text>

          {/* Search Box */}
          <View style={[styles.searchBox, { flexDirection: list.isRTL ? 'row-reverse' : 'row' }]}>
            <SearchIcon color="#D4AF37" />
            <TextInput
              accessibilityLabel={t('quran.search')}
              onChangeText={list.updateSearch}
              placeholder={t('quran.search')}
              onSubmitEditing={() => {
                const reference = parseQuranReference(list.search);
                if (reference) openReader(reference.surah, reference.verse);
                else list.submitTextSearch();
              }}
              placeholderTextColor="#B0A080"
              returnKeyType="search"
              style={[styles.searchInput, { textAlign: list.isRTL ? 'right' : 'left' }]}
              value={list.search}
            />
          </View>

          {/* Section Tabs (السور / الأجزاء / المفضلة) */}
          <View style={[styles.segmentTrack, { flexDirection: list.isRTL ? 'row-reverse' : 'row' }]}>
            {list.sections.map((entry) => {
              const active = list.section === entry.id;
              return (
                <Pressable
                  key={entry.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  onPress={() => list.selectSection(entry.id)}
                  style={[
                    styles.segment,
                    active && styles.activeSegment,
                  ]}
                >
                  <Text
                    style={[
                      styles.segmentText,
                      active ? styles.activeSegmentText : styles.inactiveSegmentText,
                    ]}
                  >
                    {t(entry.labelKey)}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <HeaderCurveDivider backgroundColor={bodyBgColor} />
      </View>

      {/* Main List */}
      <View style={[styles.listContainer, { maxWidth: contentMaxWidth }]}>
        {list.section === 'surah' ? list.submittedSearch ? (
          list.verseSearchQuery.isPending ? <ListStateView state="loading" message={t('quran.searching')} colors={theme.colors} /> :
          list.verseSearchQuery.isError ? <ListStateView state="error" message={t('quran.searchError')} retryLabel={t('quran.retry')} colors={theme.colors} onRetry={() => void list.verseSearchQuery.refetch()} /> :
          list.verseSearchQuery.data?.length === 0 ? <ListStateView state="empty" message={t('quran.noResults')} colors={theme.colors} /> :
          <FlashList data={list.verseSearchQuery.data} keyExtractor={(item) => `${item.surah}:${item.verse}`} renderItem={renderSearchResult} showsVerticalScrollIndicator={false} contentContainerStyle={styles.list} />
        ) : list.surahQuery.isPending ? <ListStateView state="loading" message={t('quran.loading')} colors={theme.colors} /> :
          list.surahQuery.isError ? <ListStateView state="error" message={t('quran.loadError')} retryLabel={t('quran.retry')} colors={theme.colors} onRetry={() => void list.surahQuery.refetch()} /> :
          list.surahs.length === 0 ? <ListStateView state="empty" message={t('quran.noResults')} colors={theme.colors} /> :
          <FlashList key={`surahs-${numColumns}`} numColumns={numColumns} data={list.surahs} keyExtractor={(item) => String(item.id)} renderItem={renderSurah} showsVerticalScrollIndicator={false} contentContainerStyle={styles.list} />
        : list.section === 'juz' ? list.juzQuery.isPending ? <ListStateView state="loading" message={t('quran.loading')} colors={theme.colors} /> :
          list.juzQuery.isError ? <ListStateView state="error" message={t('quran.loadError')} retryLabel={t('quran.retry')} colors={theme.colors} onRetry={() => void list.juzQuery.refetch()} /> :
          list.juzs.length === 0 ? <ListStateView state="empty" message={t('quran.noResults')} colors={theme.colors} /> :
          <FlashList key={`juz-${numColumns}`} numColumns={numColumns} data={list.juzs} keyExtractor={(item) => String(item.number)} renderItem={renderJuz} showsVerticalScrollIndicator={false} contentContainerStyle={styles.list} />
        : list.bookmarks.length > 0 ? <FlashList data={list.bookmarks} keyExtractor={(item) => `${item.surah}:${item.verse}`} renderItem={renderBookmark} showsVerticalScrollIndicator={false} contentContainerStyle={styles.list} /> :
          <ListStateView state="empty" message={list.saved.hasError ? t('quran.bookmarkStorageError') : list.search ? t('quran.noResults') : t('quran.noBookmarks')} hint={list.search ? undefined : t('quran.bookmarkHint')} colors={theme.colors} />}
      </View>
    </View>
  );
}

function SearchIcon({ color }: { color: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" accessible={false}>
      <Circle cx="11" cy="11" r="7" fill="none" stroke={color} strokeWidth={2} />
      <Line x1="16.5" y1="16.5" x2="21" y2="21" stroke={color} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  headerContainer: {
    backgroundColor: '#0C4538',
    paddingBottom: 20,
    position: 'relative',
    overflow: 'hidden',
  },
  headerContent: {
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: 20,
    marginTop: 8,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 14,
    fontFamily: tokens.typography.title.fontFamily,
  },
  searchBox: {
    height: 50,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.4)',
    paddingHorizontal: 14,
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
    paddingVertical: 8,
  },
  segmentTrack: {
    width: '100%',
    minHeight: 46,
    borderRadius: 14,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    padding: 4,
    gap: 4,
  },
  segment: {
    flex: 1,
    minHeight: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeSegment: {
    backgroundColor: '#D4AF37',
  },
  segmentText: {
    fontSize: 14,
  },
  activeSegmentText: {
    color: '#0C4538',
    fontWeight: '700',
  },
  inactiveSegmentText: {
    color: '#E0D6C3',
    fontWeight: '500',
  },
  curveContainer: {
    position: 'absolute',
    bottom: -1,
    left: 0,
    right: 0,
  },
  listContainer: {
    flex: 1,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  gridCell: {
    flex: 1,
    paddingHorizontal: 6,
  },
  list: {
    paddingBottom: 24,
  },
});
