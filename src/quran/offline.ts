import type { SurahMetadataData, SurahTextData } from '../data/schemas';
import { surahTextSchema } from '../data/schemas';
import juzData from './data/juz.json';
import surahsData from './data/surahs.json';
import { SURAH_TEXTS } from './data/surahIndex';
import { normalizeQuranSearch } from './search';

export type QuranJuz = {
  number: number;
  startSurah: number;
  startVerse: number;
  endSurah: number;
  endVerse: number;
};

export type QuranSearchResult = {
  surah: number;
  verse: number;
  text: string;
};

const surahs = surahsData as SurahMetadataData[];
const juzs = juzData as QuranJuz[];

export function getOfflineSurahs(): SurahMetadataData[] {
  return surahs;
}

export function getOfflineSurahText(
  id: number,
  expectedVerseCount?: number,
): SurahTextData {
  if (!Number.isInteger(id) || id < 1 || id > 114) {
    throw new RangeError('Surah ID must be an integer from 1 to 114.');
  }
  const text = SURAH_TEXTS[id];
  if (!text) {
    throw new Error(`Bundled Quran text for surah ${id} is missing.`);
  }
  const parsed = surahTextSchema.parse(text);
  if (
    expectedVerseCount !== undefined &&
    parsed.verses.length !== expectedVerseCount
  ) {
    throw new Error(
      `Bundled surah ${id} has ${parsed.verses.length} verses; expected ${expectedVerseCount}.`,
    );
  }
  return parsed;
}

export function getOfflineJuzs(): QuranJuz[] {
  return juzs;
}

export function searchOfflineQuran(
  query: string,
  limit = 10,
): QuranSearchResult[] {
  const normalizedQuery = normalizeQuranSearch(query);
  if (normalizedQuery.length < 2 || !Number.isInteger(limit) || limit < 1) {
    return [];
  }

  const results: QuranSearchResult[] = [];
  for (const surah of surahs) {
    const text = SURAH_TEXTS[surah.id];
    if (!text) {
      throw new Error(`Bundled Quran text for surah ${surah.id} is missing.`);
    }
    for (const verse of text.verses) {
      if (normalizeQuranSearch(verse.arabic).includes(normalizedQuery)) {
        results.push({ surah: surah.id, verse: verse.number, text: verse.arabic });
        if (results.length >= limit) {
          return results;
        }
      }
    }
  }
  return results;
}
