import { useMemo, useState } from 'react';
import { useJuzList, useQuranSearch, useSurahList } from '../data/hooks';
import { getOfflineSurahText } from './offline';
import {
  filterQuranBookmarks,
  filterQuranJuz,
  normalizeQuranSearch,
  parseQuranReference,
} from './search';
import { useQuranBookmarks } from './bookmarks';
import { useSettingsStore } from '../settings/store';

export type QuranSection = 'surah' | 'juz' | 'saved';

export function useQuranList() {
  const lang = useSettingsStore((state) => state.lang);
  const isRTL = lang === 'ar';
  const [section, setSection] = useState<QuranSection>('surah');
  const [search, setSearch] = useState('');
  const [submittedSearch, setSubmittedSearch] = useState('');
  const surahQuery = useSurahList();
  const juzQuery = useJuzList();
  const verseSearchQuery = useQuranSearch(submittedSearch);
  const saved = useQuranBookmarks();
  const surahData = surahQuery.data ?? [];
  const juzs = useMemo(
    () => filterQuranJuz(search, juzQuery.data ?? [], surahData),
    [juzQuery.data, search, surahData],
  );
  const bookmarks = useMemo(
    () =>
      filterQuranBookmarks(search, saved.bookmarks, surahData, ({ surah, verse }) =>
        getOfflineSurahText(surah).verses.find((entry) => entry.number === verse)?.arabic,
      ),
    [saved.bookmarks, search, surahData],
  );

  const surahs = useMemo(() => {
    const query = normalizeQuranSearch(search);
    return surahData.filter((surah) => {
      if (!query) return true;
      return (
        normalizeQuranSearch(surah.nameArabic).includes(query) ||
        normalizeQuranSearch(surah.nameEnglish).includes(query) ||
        normalizeQuranSearch(surah.nameTransliterated).includes(query)
      );
    });
  }, [search, surahData]);

  const sections: ReadonlyArray<{ id: QuranSection; labelKey: string }> = [
    { id: 'surah', labelKey: 'quran.surah' },
    { id: 'juz', labelKey: 'quran.juz' },
    { id: 'saved', labelKey: 'quran.saved' },
  ];

  const updateSearch = (value: string) => {
    setSearch(value);
    setSubmittedSearch('');
  };

  const submitSearch = () => {
    const reference = parseQuranReference(search);
    return reference ?? (search.trim().length >= 2 ? { text: search.trim() } : null);
  };

  const submitTextSearch = () => {
    if (search.trim().length >= 2) {
      setSubmittedSearch(search.trim());
    }
  };

  const selectSection = (nextSection: QuranSection) => {
    setSection(nextSection);
    setSubmittedSearch('');
  };

  return {
    lang,
    isRTL,
    section,
    search,
    submittedSearch,
    sections,
    surahs,
    surahQuery,
    juzQuery,
    juzs,
    verseSearchQuery,
    saved,
    bookmarks,
    updateSearch,
    submitSearch,
    submitTextSearch,
    selectSection,
  };
}
