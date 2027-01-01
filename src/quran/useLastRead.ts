import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';
import { getSurahMetadata } from './useSurahs';

export type LastRead = { surah: number; verse: number };
export const LAST_READ_KEY = 'last_read';

export function parseLastRead(value: unknown): LastRead | null {
  if (typeof value !== 'object' || value === null) {
    return null;
  }
  const record = value as Record<string, unknown>;
  if (
    typeof record.surah === 'number' &&
    Number.isInteger(record.surah) &&
    record.surah >= 1 &&
    record.surah <= 114 &&
    typeof record.verse === 'number' &&
    Number.isInteger(record.verse) &&
    record.verse > 0 &&
    record.verse <= (getSurahMetadata(record.surah)?.versesCount ?? 0)
  ) {
    return { surah: record.surah, verse: record.verse };
  }
  return null;
}

export async function readLastRead(): Promise<LastRead | null> {
  const stored = await AsyncStorage.getItem(LAST_READ_KEY);
  if (!stored) {
    return null;
  }
  return parseLastRead(JSON.parse(stored));
}

export async function saveLastRead(position: LastRead): Promise<void> {
  if (!parseLastRead(position)) {
    throw new RangeError('The Quran reading position is outside the bundled text.');
  }
  await AsyncStorage.setItem(LAST_READ_KEY, JSON.stringify(position));
}

export function useLastRead() {
  const [lastRead, setLastRead] = useState<LastRead | null>(null);

  const refresh = useCallback(async () => {
    try {
      setLastRead(await readLastRead());
    } catch (error: unknown) {
      console.error('Unable to read the last Quran position.', error);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { lastRead, refresh };
}
