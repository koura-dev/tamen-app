import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';
import { getLocalDateKey } from '../format';
import type { PrayerKey } from './calculation';

export type PrayerCompletionMap = Record<PrayerKey, boolean>;

const EMPTY_COMPLETION: PrayerCompletionMap = {
  fajr: false,
  dhuhr: false,
  asr: false,
  maghrib: false,
  isha: false,
};

const STORAGE_PREFIX = 'tamen-prayer-done:';

export function usePrayerProgress(date: Date) {
  const dateKey = getLocalDateKey(date);
  const [completed, setCompleted] = useState<PrayerCompletionMap>(EMPTY_COMPLETION);

  const load = useCallback(async () => {
    try {
      const raw = await AsyncStorage.getItem(`${STORAGE_PREFIX}${dateKey}`);
      if (!raw) {
        setCompleted(EMPTY_COMPLETION);
        return;
      }
      const parsed = JSON.parse(raw) as Partial<PrayerCompletionMap>;
      setCompleted({
        fajr: Boolean(parsed.fajr),
        dhuhr: Boolean(parsed.dhuhr),
        asr: Boolean(parsed.asr),
        maghrib: Boolean(parsed.maghrib),
        isha: Boolean(parsed.isha),
      });
    } catch (error: unknown) {
      console.error('Unable to load prayer completion state.', error);
    }
  }, [dateKey]);

  useEffect(() => {
    void load();
  }, [load]);

  const toggle = useCallback(
    async (prayer: PrayerKey) => {
      const next = { ...completed, [prayer]: !completed[prayer] };
      setCompleted(next);
      try {
        await AsyncStorage.setItem(`${STORAGE_PREFIX}${dateKey}`, JSON.stringify(next));
      } catch (error: unknown) {
        console.error('Unable to save prayer completion state.', error);
      }
    },
    [completed, dateKey],
  );

  const completedCount = Object.values(completed).filter(Boolean).length;

  return { completed, completedCount, toggle, refresh: load };
}
