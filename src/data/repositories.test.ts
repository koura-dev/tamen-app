import { describe, expect, it } from 'vitest';
import { localAzkarRepository, localQuranRepository, BundledDataError } from './repositories';
import { azkarCategorySchema } from './schemas';

describe('local repositories', () => {
  it('loads vetted azkar with repeat counts, references, and grades', async () => {
    const morning = await localAzkarRepository.getCategory('morning');
    const afterPrayer = await localAzkarRepository.getCategory('after-prayer');
    const evening = await localAzkarRepository.getCategory('evening');
    const sleep = await localAzkarRepository.getCategory('sleep');

    expect(azkarCategorySchema.safeParse(morning).success).toBe(true);
    expect(morning.items.length).toBeGreaterThan(1);
    expect(afterPrayer.items.length).toBeGreaterThan(0);
    expect(evening.items.length).toBeGreaterThan(0);
    expect(sleep.items.length).toBeGreaterThan(0);
    for (const category of [morning, evening, afterPrayer, sleep]) {
      expect(
        category.items.every(
          (item) =>
            item.arabic.trim().length > 0 &&
            item.repeat > 0 &&
            item.source.trim().length > 0 &&
            item.textSource.trim().length > 0 &&
            item.reference.trim().length > 0 &&
            ['sahih', 'hasan'].includes(item.grade),
        ),
      ).toBe(true);
    }
  });

  it('returns bundled Quran metadata and complete offline surah text', async () => {
    const surahs = await localQuranRepository.listSurahs();
    const alFatihah = await localQuranRepository.getSurah(1);
    const alBaqarah = await localQuranRepository.getSurah(2);

    expect(surahs).toHaveLength(114);
    expect(alFatihah.verses).toHaveLength(7);
    expect(alBaqarah.verses).toHaveLength(286);
    await expect(localQuranRepository.getSurah(115)).rejects.toBeInstanceOf(BundledDataError);
  });
});
