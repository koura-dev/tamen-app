import { useQuery } from '@tanstack/react-query';
import type { AzkarCategoryId } from '../azkar/types';
import type { GeoCoordinates } from '../location/useDeviceLocation';
import type { AsrMadhab, CalculationMethodName } from '../settings/store';
import {
  getOfflineJuzs,
  getOfflineSurahText,
  getOfflineSurahs,
  searchOfflineQuran,
} from '../quran/offline';
import {
  localAzkarRepository,
  localPrayerRepository,
} from './repositories';
import { queryStaleTimes } from './queryClient';

const QURAN_QUERY_VERSION = 'tanzil-uthmani-1.1';

export function useSurahList() {
  return useQuery({
    queryKey: ['quran', QURAN_QUERY_VERSION, 'surahs'],
    queryFn: () => getOfflineSurahs(),
    staleTime: Infinity,
  });
}

export function useSurahText(id: number, expectedVerseCount?: number) {
  return useQuery({
    queryKey: ['quran', QURAN_QUERY_VERSION, 'surah', id],
    queryFn: () => getOfflineSurahText(id, expectedVerseCount),
    staleTime: Infinity,
    enabled:
      Number.isInteger(id) &&
      id > 0 &&
      expectedVerseCount !== undefined,
  });
}

export function useJuzList() {
  return useQuery({
    queryKey: ['quran', QURAN_QUERY_VERSION, 'juzs'],
    queryFn: () => getOfflineJuzs(),
    staleTime: Infinity,
  });
}

export function useQuranSearch(query: string) {
  const normalizedQuery = query.trim();
  return useQuery({
    queryKey: ['quran', QURAN_QUERY_VERSION, 'search', normalizedQuery],
    queryFn: () => searchOfflineQuran(normalizedQuery),
    staleTime: Infinity,
    enabled: normalizedQuery.length >= 2,
  });
}

export function useAzkarCategory(id: AzkarCategoryId) {
  return useQuery({
    queryKey: ['azkar', id],
    queryFn: () => localAzkarRepository.getCategory(id),
    staleTime: queryStaleTimes.azkar,
  });
}

export function useLocalPrayerDay(
  location: GeoCoordinates | null,
  date: Date,
  method: CalculationMethodName,
  madhab: AsrMadhab,
) {
  const dateKey = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
  return useQuery({
    queryKey: [
      'prayer',
      dateKey,
      location?.latitude,
      location?.longitude,
      method,
      madhab,
    ],
    queryFn: () => {
      if (!location) {
        throw new Error('A location is required to calculate prayer times.');
      }
      return localPrayerRepository.getDay(location, date, method, madhab);
    },
    staleTime: queryStaleTimes.prayer,
    enabled: location !== null,
  });
}
