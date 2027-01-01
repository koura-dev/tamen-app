import { useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { dateOffset } from '../prayer/calculation';
import type { PrayerKey } from '../prayer/calculation';
import { getHijriDate } from '../prayer/hijri';
import { useCountdown } from '../prayer/useCountdown';
import { usePrayerProgress } from '../prayer/usePrayerProgress';
import { usePrayerTimes } from '../prayer/usePrayerTimes';
import { useLastRead } from '../quran/useLastRead';
import { getSurahMetadata } from '../quran/useSurahs';
import { useSettingsStore } from '../settings/store';
import { formatLongDate, formatNumber, formatTime } from '../format';

function startOfToday(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export type HomePrayerRow = {
  key: PrayerKey | 'sunrise';
  time: Date | null | undefined;
  trackable: boolean;
};

export function useHomeScreen() {
  const { t } = useTranslation();
  const lang = useSettingsStore((state) => state.lang);
  const hijriAdjust = useSettingsStore((state) => state.hijriAdjust);
  const [selectedDate, setSelectedDate] = useState(() => startOfToday(new Date()));
  const { lastRead, refresh: refreshLastRead } = useLastRead();
  const prayer = usePrayerTimes(selectedDate);
  const prayerProgress = usePrayerProgress(selectedDate);
  const countdown = useCountdown(prayer.nextPrayerTime, lang);

  useFocusEffect(
    useCallback(() => {
      setSelectedDate(startOfToday(new Date()));
    }, []),
  );

  useFocusEffect(
    useCallback(() => {
      void refreshLastRead();
      void prayerProgress.refresh();
    }, [prayerProgress.refresh, refreshLastRead]),
  );

  const hijri = getHijriDate(selectedDate, lang, hijriAdjust);
  const hijriText = `${formatNumber(hijri.day, lang)} ${hijri.monthName} ${formatNumber(hijri.year, lang)}`;
  const gregorianText = formatLongDate(selectedDate, lang);

  const metadata = getSurahMetadata(lastRead?.surah ?? 1);
  const surahName = lang === 'ar' && metadata
    ? metadata.nameArabic
    : metadata?.nameTransliterated ?? t('surahs.alFatihah');
  const surahCount = metadata?.versesCount ?? 7;
  const readingProgress = lastRead ? lastRead.verse / surahCount : 0;

  const prayerRows = useMemo<ReadonlyArray<HomePrayerRow>>(() => [
    { key: 'fajr', time: prayer.prayers.find((item) => item.key === 'fajr')?.time, trackable: true },
    { key: 'sunrise', time: prayer.sunrise, trackable: false },
    { key: 'dhuhr', time: prayer.prayers.find((item) => item.key === 'dhuhr')?.time, trackable: true },
    { key: 'asr', time: prayer.prayers.find((item) => item.key === 'asr')?.time, trackable: true },
    { key: 'maghrib', time: prayer.prayers.find((item) => item.key === 'maghrib')?.time, trackable: true },
    { key: 'isha', time: prayer.prayers.find((item) => item.key === 'isha')?.time, trackable: true },
  ], [prayer.prayers, prayer.sunrise]);

  const goToPreviousDay = useCallback(() => {
    setSelectedDate((date) => dateOffset(date, -1));
  }, []);

  const goToNextDay = useCallback(() => {
    setSelectedDate((date) => dateOffset(date, 1));
  }, []);

  const refresh = useCallback(async () => {
    await prayer.refresh();
    await refreshLastRead();
    await prayerProgress.refresh();
  }, [prayer.refresh, prayerProgress.refresh, refreshLastRead]);

  const formatPrayerTime = useCallback((time: Date | null | undefined) =>
    time ? formatTime(time, lang) : t('common.noTime'), [lang, t]);

  return {
    lang,
    isRTL: lang === 'ar',
    selectedDate,
    hijriText,
    gregorianText,
    prayer,
    prayerProgress,
    countdown,
    prayerRows,
    lastRead,
    metadata,
    surahName,
    surahCount,
    readingProgress,
    goToPreviousDay,
    goToNextDay,
    refresh,
    formatPrayerTime,
  };
}
