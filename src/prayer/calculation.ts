import {
  CalculationMethod,
  Coordinates,
  Madhab,
  Prayer,
  PrayerTimes,
} from 'adhan';
import { CalculationMethodName, AsrMadhab } from '../settings/store';
import { GeoCoordinates } from '../location/useDeviceLocation';

export type PrayerKey = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
type AdhanPrayerValue =
  | typeof Prayer.Fajr
  | typeof Prayer.Dhuhr
  | typeof Prayer.Asr
  | typeof Prayer.Maghrib
  | typeof Prayer.Isha;
export type PrayerTimeItem = { key: PrayerKey; time: Date };
export type PrayerDay = { prayers: PrayerTimeItem[]; sunrise: Date };

export type PrayerSelection = {
  nextPrayer: PrayerKey;
  nextPrayerTime: Date;
  previousPrayer: PrayerKey;
  previousPrayerTime: Date;
  msUntilNext: number;
  progress: number;
};

const PRAYERS: ReadonlyArray<{ key: PrayerKey; value: AdhanPrayerValue }> = [
  { key: 'fajr', value: Prayer.Fajr },
  { key: 'dhuhr', value: Prayer.Dhuhr },
  { key: 'asr', value: Prayer.Asr },
  { key: 'maghrib', value: Prayer.Maghrib },
  { key: 'isha', value: Prayer.Isha },
];

export function methodParameters(
  method: CalculationMethodName,
  madhab: AsrMadhab,
) {
  const parameters = CalculationMethod[method]();
  parameters.madhab = madhab === 'Hanafi' ? Madhab.Hanafi : Madhab.Shafi;
  return parameters;
}

export function calculatePrayerDay(
  coordinates: GeoCoordinates,
  date: Date,
  method: CalculationMethodName,
  madhab: AsrMadhab,
): PrayerDay {
  const adhanCoordinates = new Coordinates(coordinates.latitude, coordinates.longitude);
  const parameters = methodParameters(method, madhab);
  const times = new PrayerTimes(adhanCoordinates, date, parameters);
  const prayers = PRAYERS.map(({ key, value }) => {
    const time = times.timeForPrayer(value);
    if (!time) {
      throw new Error(`The adhan library did not return ${key} for ${date.toDateString()}.`);
    }
    return { key, time };
  });
  if (!times.sunrise) {
    throw new Error(`The adhan library did not return sunrise for ${date.toDateString()}.`);
  }
  return { prayers, sunrise: times.sunrise };
}

export function toDate(value: Date | string): Date {
  return value instanceof Date ? value : new Date(value);
}

export function normalizePrayerDay(day: PrayerDay): PrayerDay {
  return {
    prayers: day.prayers.map((item) => ({
      key: item.key,
      time: toDate(item.time),
    })),
    sunrise: toDate(day.sunrise),
  };
}

export function getPrayerSelection(
  todayInput: PrayerDay,
  tomorrowInput: PrayerDay,
  yesterdayInput: PrayerDay,
  now: Date,
): PrayerSelection {
  const today = normalizePrayerDay(todayInput);
  const tomorrow = normalizePrayerDay(tomorrowInput);
  const yesterday = normalizePrayerDay(yesterdayInput);
  const next = today.prayers.find((prayer) => prayer.time.getTime() > now.getTime());
  const nextPrayer = next ?? tomorrow.prayers[0];
  const previous = [...today.prayers]
    .reverse()
    .find((prayer) => prayer.time.getTime() <= now.getTime());
  const previousPrayer = previous ?? yesterday.prayers[yesterday.prayers.length - 1];
  const totalInterval = nextPrayer.time.getTime() - previousPrayer.time.getTime();
  const elapsed = now.getTime() - previousPrayer.time.getTime();
  return {
    nextPrayer: nextPrayer.key,
    nextPrayerTime: nextPrayer.time,
    previousPrayer: previousPrayer.key,
    previousPrayerTime: previousPrayer.time,
    msUntilNext: Math.max(0, nextPrayer.time.getTime() - now.getTime()),
    progress: totalInterval > 0 ? Math.max(0, Math.min(1, elapsed / totalInterval)) : 0,
  };
}

export function dateOffset(date: Date, offsetDays: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + offsetDays);
  return result;
}
