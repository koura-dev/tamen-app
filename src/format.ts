import { AppLanguage } from './settings/store';

const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'] as const;
const SECONDS_PER_HOUR = 3600;
const SECONDS_PER_MINUTE = 60;

export function formatNumber(value: number, language: AppLanguage, minimumDigits = 1): string {
  const formatted = new Intl.NumberFormat(language === 'ar' ? 'ar' : 'en', {
    useGrouping: true,
    minimumIntegerDigits: minimumDigits,
    maximumFractionDigits: 0,
  }).format(value);
  return language === 'ar'
    ? formatted.replace(/\d/g, (digit) => ARABIC_DIGITS[Number(digit)])
    : formatted;
}

export function formatTime(date: Date, language: AppLanguage): string {
  const hour24 = date.getHours();
  const hour12 = hour24 % 12 || 12;
  const minutes = formatNumber(date.getMinutes(), language, 2);
  if (language === 'ar') {
    return `${formatNumber(hour12, language)}:${minutes} ${hour24 < 12 ? 'ص' : 'م'}`;
  }
  return `${hour12}:${minutes} ${hour24 < 12 ? 'AM' : 'PM'}`;
}

export function formatCountdown(milliseconds: number, language: AppLanguage): string {
  const totalSeconds = Math.max(0, Math.floor(milliseconds / 1000));
  const hours = Math.floor(totalSeconds / SECONDS_PER_HOUR);
  const minutes = Math.floor((totalSeconds % SECONDS_PER_HOUR) / SECONDS_PER_MINUTE);
  const seconds = totalSeconds % SECONDS_PER_MINUTE;
  return [
    formatNumber(hours, language, 2),
    formatNumber(minutes, language, 2),
    formatNumber(seconds, language, 2),
  ].join(':');
}

export function formatLongDate(date: Date, language: AppLanguage): string {
  return new Intl.DateTimeFormat(language === 'ar' ? 'ar' : 'en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function formatShortDate(date: Date, language: AppLanguage): string {
  return new Intl.DateTimeFormat(language === 'ar' ? 'ar' : 'en-US', {
    day: 'numeric',
    month: 'short',
  }).format(date);
}

export function getLocalDateKey(date: Date): string {
  const year = date.getFullYear().toString().padStart(4, '0');
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatKm(value: number, language: AppLanguage): string {
  return `${formatNumber(Math.round(value), language)} ${language === 'ar' ? 'كم' : 'km'}`;
}

export function formatDegrees(value: number, language: AppLanguage): string {
  return `${formatNumber(Math.round(value), language)}°`;
}
