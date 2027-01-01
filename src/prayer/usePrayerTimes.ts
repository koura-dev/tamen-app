import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState } from 'react-native';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocalPrayerDay } from '../data/hooks';
import { useDeviceLocation } from '../location/useDeviceLocation';
import { useSettingsStore } from '../settings/store';
import { tokens } from '../theme/tokens';
import {
  dateOffset,
  getPrayerSelection,
  normalizePrayerDay,
  PrayerKey,
  PrayerTimeItem,
} from './calculation';
import {
  AthanPreferences,
  cancelScheduledNotificationSync,
  hasNotificationPermission,
  readAthanPreferences,
  requestNotificationPermission,
  scheduleNotificationSync,
  syncNotifications,
  writeAthanPreferences,
} from './notifications';

type CalculatedTimes = {
  prayers: PrayerTimeItem[];
  sunrise: Date;
  nextPrayer: PrayerKey;
  nextPrayerTime: Date;
  previousPrayer: PrayerKey;
  previousPrayerTime: Date;
  msUntilNext: number;
  progress: number;
};

function withCurrentClock(day: Date, current: Date): Date {
  const result = new Date(day);
  result.setHours(
    current.getHours(),
    current.getMinutes(),
    current.getSeconds(),
    current.getMilliseconds(),
  );
  return result;
}

function isSameLocalDay(first: Date, second: Date): boolean {
  return (
    first.getFullYear() === second.getFullYear() &&
    first.getMonth() === second.getMonth() &&
    first.getDate() === second.getDate()
  );
}

export function usePrayerTimes(selectedDate: Date = new Date()) {
  const location = useDeviceLocation();
  const method = useSettingsStore((state) => state.method);
  const madhab = useSettingsStore((state) => state.madhab);
  const notificationsEnabled = useSettingsStore((state) => state.notificationsEnabled);
  const athanSound = useSettingsStore((state) => state.athanSound);
  const language = useSettingsStore((state) => state.lang);
  const azkarReminders = useSettingsStore((state) => state.azkarReminders);
  const setGlobalNotifications = useSettingsStore((state) => state.setNotificationsEnabled);
  const setMethod = useSettingsStore((state) => state.setMethod);
  const setMadhab = useSettingsStore((state) => state.setMadhab);
  const [now, setNow] = useState(() => new Date());
  const [preferences, setPreferences] = useState<AthanPreferences | null>(null);
  const [preferenceError, setPreferenceError] = useState<Error | null>(null);
  const preferencesRef = useRef<AthanPreferences | null>(null);
  const preferencesLoaded = preferences !== null;
  const todayQuery = useLocalPrayerDay(location.coordinates, selectedDate, method, madhab);
  const tomorrowQuery = useLocalPrayerDay(
    location.coordinates,
    dateOffset(selectedDate, 1),
    method,
    madhab,
  );
  const yesterdayQuery = useLocalPrayerDay(
    location.coordinates,
    dateOffset(selectedDate, -1),
    method,
    madhab,
  );

  useEffect(() => {
    let active = true;
    void readAthanPreferences()
      .then((value) => {
        if (active) {
          preferencesRef.current = value;
          setPreferences(value);
        }
      })
      .catch((error: unknown) => {
        console.error('Unable to load prayer notification preferences.', error);
        if (active) {
          setPreferenceError(
            error instanceof Error ? error : new Error('Unable to load prayer preferences.'),
          );
        }
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const updateTime = () => setNow(new Date());
    const interval = setInterval(updateTime, tokens.time.prayerUpdate);
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        updateTime();
      }
    });
    return () => {
      clearInterval(interval);
      subscription.remove();
    };
  }, []);

  const times = useMemo(() => {
    if (!todayQuery.data || !tomorrowQuery.data || !yesterdayQuery.data) {
      return null;
    }
    const todayData = normalizePrayerDay(todayQuery.data);
    const tomorrowData = normalizePrayerDay(tomorrowQuery.data);
    const yesterdayData = normalizePrayerDay(yesterdayQuery.data);
    const currentDate = isSameLocalDay(selectedDate, now)
      ? now
      : withCurrentClock(selectedDate, now);
    return {
      prayers: todayData.prayers,
      sunrise: todayData.sunrise,
      ...getPrayerSelection(todayData, tomorrowData, yesterdayData, currentDate),
    };
  }, [now, selectedDate, todayQuery.data, tomorrowQuery.data, yesterdayQuery.data]);

  useEffect(() => {
    if (location.coordinates && preferencesLoaded) {
      scheduleNotificationSync(location.coordinates);
    }
  }, [
    athanSound,
    azkarReminders,
    language,
    location.coordinates,
    madhab,
    method,
    notificationsEnabled,
    preferencesLoaded,
  ]);

  const setAthanEnabled = useCallback(
    async (key: PrayerKey, enabled: boolean): Promise<boolean> => {
      const previous = preferencesRef.current;
      if (!previous) {
        throw new Error('Prayer notification preferences are not loaded.');
      }
      if (enabled && !(await hasNotificationPermission())) {
        return false;
      }

      const next = { ...previous, [key]: enabled };
      await writeAthanPreferences(next);
      try {
        cancelScheduledNotificationSync();
        await syncNotifications(location.coordinates, next);
      } catch (error: unknown) {
        console.warn('Unable to sync prayer notifications:', error);
      }

      preferencesRef.current = next;
      setPreferences(next);
      return true;
    },
    [location.coordinates],
  );

  const setNotificationsEnabled = useCallback(
    async (enabled: boolean): Promise<boolean> => {
      if (enabled) {
        const granted = await requestNotificationPermission();
        if (!granted) {
          return false;
        }
      }
      setGlobalNotifications(enabled);
      scheduleNotificationSync(location.coordinates);
      return true;
    },
    [location.coordinates, setGlobalNotifications],
  );

  const refresh = useCallback(async () => {
    await location.refresh();
    setNow(new Date());
  }, [location.refresh]);

  return {
    ...(times ?? {
      prayers: [],
      sunrise: null,
      nextPrayer: null,
      nextPrayerTime: null,
      previousPrayer: null,
      previousPrayerTime: null,
      msUntilNext: 0,
      progress: 0,
    }),
    location: location.coordinates,
    locationName: location.locationName,
    permission: location.permission,
    refreshing: location.refreshing,
    isLoading:
      location.permission === 'loading' ||
      location.refreshing ||
      todayQuery.isPending ||
      tomorrowQuery.isPending ||
      yesterdayQuery.isPending,
    preferences: preferences ?? undefined,
    preferenceError,
    setAthanEnabled,
    setNotificationsEnabled,
    setMethod,
    setMadhab,
    refresh,
    requestLocationPermission: location.requestPermission,
  };
}
