import surahsData from './data/surahs.json';

export type SurahMetadata = {
  id: number;
  nameArabic: string;
  nameEnglish: string;
  nameTransliterated: string;
  revelation: 'meccan' | 'medinan';
  versesCount: number;
  juzStart?: number;
  status?: string;
};

const surahs = surahsData as SurahMetadata[];

export function useSurahs(): SurahMetadata[] {
  return surahs;
}

export function getSurahMetadata(id: number): SurahMetadata | undefined {
  return surahs.find((surah) => surah.id === id);
}
