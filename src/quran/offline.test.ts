import { describe, expect, it } from 'vitest';
import {
  getOfflineJuzs,
  getOfflineSurahText,
  getOfflineSurahs,
  searchOfflineQuran,
} from './offline';
import { normalizeQuranSearch } from './search';

describe('bundled Quran data', () => {
  it('provides all surahs and complete verse records without network access', () => {
    const surahs = getOfflineSurahs();
    expect(surahs).toHaveLength(114);
    expect(getOfflineSurahText(1, surahs[0].versesCount).verses).toHaveLength(
      surahs[0].versesCount,
    );
    expect(getOfflineSurahText(2, 286).verses).toHaveLength(286);
  });

  it('provides ordered juz ranges', () => {
    const juzs = getOfflineJuzs();
    expect(juzs).toHaveLength(30);
    expect(juzs.map((juz) => juz.number)).toEqual(
      Array.from({ length: 30 }, (_, index) => index + 1),
    );
  });

  it('searches bundled verses using normalized Arabic and returns navigable references', () => {
    const verse = getOfflineSurahText(1).verses[0];
    const query = normalizeQuranSearch(verse.arabic).slice(0, 4);
    const results = searchOfflineQuran(query);
    expect(results).toContainEqual({ surah: 1, verse: 1, text: verse.arabic });
    expect(results.length).toBeLessThanOrEqual(10);
  });
});
