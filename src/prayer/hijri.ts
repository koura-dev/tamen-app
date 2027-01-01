import { toHijri } from 'hijri-converter';
import { AppLanguage } from '../settings/store';
import i18n from '../i18n';

export type HijriDateParts = {
  day: number;
  monthName: string;
  year: number;
};

export function getHijriDate(
  date: Date,
  language: AppLanguage,
  adjustment = 0,
): HijriDateParts {
  const adjustedDate = new Date(date);
  adjustedDate.setDate(adjustedDate.getDate() + adjustment);
  const hijri = toHijri(
    adjustedDate.getFullYear(),
    adjustedDate.getMonth() + 1,
    adjustedDate.getDate(),
  );
  const monthName = i18n.t(`monthsHijri.${hijri.hm}`, {
    lng: language,
    defaultValue: '',
  });
  return {
    day: hijri.hd,
    monthName,
    year: hijri.hy,
  };
}
