import type { SurahMetadataData } from '../data/schemas';
import type { QuranBookmark } from './bookmarks';
import type { QuranJuz } from './offline';

const ARABIC_INDIC_DIGITS: Record<string, string> = {
  '٠': '0',
  '١': '1',
  '٢': '2',
  '٣': '3',
  '٤': '4',
  '٥': '5',
  '٦': '6',
  '٧': '7',
  '٨': '8',
  '٩': '9',
};

function compareReferences(
  first: { surah: number; verse: number },
  second: { surah: number; verse: number },
): number {
  return first.surah - second.surah || first.verse - second.verse;
}

export type QuranReference = {
  surah: number;
  verse: number;
};

export function normalizeQuranSearch(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/[ى]/g, 'ي')
    .replace(/[٠-٩]/g, (digit) => ARABIC_INDIC_DIGITS[digit] ?? digit)
    .toLocaleLowerCase()
    .trim();
}

export function parseQuranReference(value: string): QuranReference | null {
  const normalized = normalizeQuranSearch(value);
  const match = /^\s*(\d{1,3})\s*[:：]\s*(\d{1,3})\s*$/.exec(normalized);
  if (!match) {
    return null;
  }
  const surah = Number(match[1]);
  const verse = Number(match[2]);
  return surah >= 1 && surah <= 114 && verse >= 1
    ? { surah, verse }
    : null;
}

export function filterQuranJuz(
  query: string,
  juzs: readonly QuranJuz[],
  surahs: readonly SurahMetadataData[],
): QuranJuz[] {
  const normalizedQuery = normalizeQuranSearch(query);
  if (!normalizedQuery) {
    return [...juzs];
  }

  const reference = parseQuranReference(query);
  return juzs.filter((juz) => {
    if (reference) {
      return (
        compareReferences(reference, { surah: juz.startSurah, verse: juz.startVerse }) >= 0 &&
        compareReferences(reference, { surah: juz.endSurah, verse: juz.endVerse }) <= 0
      );
    }

    const startSurah = surahs.find((surah) => surah.id === juz.startSurah);
    const endSurah = surahs.find((surah) => surah.id === juz.endSurah);
    const searchable = [
      String(juz.number),
      `juz ${juz.number}`,
      `الجزء ${juz.number}`,
      String(juz.startSurah),
      String(juz.startVerse),
      String(juz.endSurah),
      String(juz.endVerse),
      startSurah?.nameArabic ?? '',
      startSurah?.nameEnglish ?? '',
      startSurah?.nameTransliterated ?? '',
      endSurah?.nameArabic ?? '',
      endSurah?.nameEnglish ?? '',
      endSurah?.nameTransliterated ?? '',
    ];
    return searchable.some((value) => normalizeQuranSearch(value).includes(normalizedQuery));
  });
}

export function filterQuranBookmarks(
  query: string,
  bookmarks: readonly QuranBookmark[],
  surahs: readonly SurahMetadataData[],
  getVerseText: (bookmark: QuranBookmark) => string | undefined,
): QuranBookmark[] {
  const normalizedQuery = normalizeQuranSearch(query);
  if (!normalizedQuery) {
    return [...bookmarks];
  }

  const reference = parseQuranReference(query);
  return bookmarks.filter((bookmark) => {
    if (reference) {
      return bookmark.surah === reference.surah && bookmark.verse === reference.verse;
    }

    const surah = surahs.find((entry) => entry.id === bookmark.surah);
    const searchable = [
      String(bookmark.surah),
      String(bookmark.verse),
      `${bookmark.surah}:${bookmark.verse}`,
      `${surah?.nameArabic ?? ''} ${bookmark.verse}`,
      `${surah?.nameEnglish ?? ''} ${bookmark.verse}`,
      `${surah?.nameTransliterated ?? ''} ${bookmark.verse}`,
      surah?.nameArabic ?? '',
      surah?.nameEnglish ?? '',
      surah?.nameTransliterated ?? '',
      getVerseText(bookmark) ?? '',
    ];
    return searchable.some((value) => normalizeQuranSearch(value).includes(normalizedQuery));
  });
}
