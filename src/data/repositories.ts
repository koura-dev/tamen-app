import afterPrayerData from '../azkar/data/after-prayer.json';
import eveningData from '../azkar/data/evening.json';
import morningData from '../azkar/data/morning.json';
import sleepData from '../azkar/data/sleep.json';
import { calculatePrayerDay } from '../prayer/calculation';
import type { PrayerDay } from '../prayer/calculation';
import type { GeoCoordinates } from '../location/useDeviceLocation';
import {
  getOfflineSurahText,
  getOfflineSurahs,
} from '../quran/offline';
import {
  azkarCategorySchema,
  type AzkarCategoryData,
  surahMetadataSchema,
  type SurahMetadataData,
  type SurahTextData,
} from './schemas';

const categoryData = {
  morning: morningData,
  evening: eveningData,
  'after-prayer': afterPrayerData,
  sleep: sleepData,
} as const;

export class BundledDataError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'BundledDataError';
  }
}

export interface QuranRepository {
  listSurahs(): Promise<SurahMetadataData[]>;
  getSurah(id: number): Promise<SurahTextData>;
}

export interface AzkarRepository {
  getCategory(id: keyof typeof categoryData): Promise<AzkarCategoryData>;
}

export interface PrayerRepository {
  getDay(
    location: GeoCoordinates,
    date: Date,
    method: Parameters<typeof calculatePrayerDay>[2],
    madhab: Parameters<typeof calculatePrayerDay>[3],
  ): Promise<PrayerDay>;
}

export const localQuranRepository: QuranRepository = {
  async listSurahs() {
    const parsed = surahMetadataSchema.array().safeParse(getOfflineSurahs());
    if (!parsed.success) {
      throw new BundledDataError('The bundled surah metadata is invalid.', {
        cause: parsed.error,
      });
    }
    return parsed.data;
  },
  async getSurah(id) {
    const metadata = await this.listSurahs();
    const surah = metadata.find((item) => item.id === id);
    if (!surah) {
      throw new BundledDataError(`No bundled Quran metadata is available for surah ${id}.`);
    }
    try {
      return getOfflineSurahText(id, surah.versesCount);
    } catch (error: unknown) {
      throw new BundledDataError(`The bundled Quran text for surah ${id} is invalid.`, {
        cause: error,
      });
    }
  },
};

export const localAzkarRepository: AzkarRepository = {
  async getCategory(id) {
    const parsed = azkarCategorySchema.safeParse(categoryData[id]);
    if (!parsed.success) {
      throw new BundledDataError(`The bundled ${id} azkar category is invalid.`, {
        cause: parsed.error,
      });
    }
    return parsed.data;
  },
};

export const localPrayerRepository: PrayerRepository = {
  async getDay(location, date, method, madhab) {
    return calculatePrayerDay(location, date, method, madhab);
  },
};
