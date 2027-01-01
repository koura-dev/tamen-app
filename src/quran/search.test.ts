import { describe, expect, it } from 'vitest';
import { getOfflineJuzs, getOfflineSurahText, getOfflineSurahs } from './offline';
import {
  filterQuranBookmarks,
  filterQuranJuz,
  normalizeQuranSearch,
  parseQuranReference,
} from './search';

describe('Quran search helpers', () => {
  it('normalizes Arabic diacritics and common letter variants', () => {
    expect(normalizeQuranSearch('إِقْرَأْ ٱلْقُرْآن')).toBe('اقرا القران');
  });

  it('parses references with both Western and Arabic-Indic digits', () => {
    expect(parseQuranReference('2:255')).toEqual({ surah: 2, verse: 255 });
    expect(parseQuranReference('٢:٢٥٥')).toEqual({ surah: 2, verse: 255 });
    expect(parseQuranReference('115:1')).toBeNull();
  });

  it('filters juz ranges by Arabic numbers, surah names, and verse references', () => {
    const juzs = getOfflineJuzs();
    const surahs = getOfflineSurahs();

    expect(filterQuranJuz('٣', juzs, surahs).map((juz) => juz.number)).toContain(3);
    expect(filterQuranJuz('البقرة', juzs, surahs).length).toBeGreaterThan(0);
    expect(filterQuranJuz('٢:٢٥٥', juzs, surahs).map((juz) => juz.number)).toContain(3);
  });

  it('filters bookmarks by surah, verse reference, and verse text', () => {
    const bookmarks = [
      { surah: 1, verse: 2 },
      { surah: 2, verse: 255 },
    ];
    const surahs = getOfflineSurahs();
    const getVerseText = ({ surah, verse }: { surah: number; verse: number }) =>
      getOfflineSurahText(surah).verses.find((entry) => entry.number === verse)?.arabic;

    expect(filterQuranBookmarks('الفاتحة', bookmarks, surahs, getVerseText)).toEqual([
      bookmarks[0],
    ]);
    expect(filterQuranBookmarks('٢:٢٥٥', bookmarks, surahs, getVerseText)).toEqual([
      bookmarks[1],
    ]);
    expect(filterQuranBookmarks('الحمد', bookmarks, surahs, getVerseText)).toEqual([
      bookmarks[0],
    ]);
  });
});
