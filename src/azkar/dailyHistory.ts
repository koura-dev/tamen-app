import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocalDateKey } from '../format';
import { AzkarCategoryId } from './types';

export const AZKAR_DAILY_HISTORY_KEY = 'azkar-completion-history';
export type AzkarDailyHistory = Record<string, AzkarCategoryId[]>;

const CATEGORY_IDS: ReadonlySet<string> = new Set([
  'morning',
  'evening',
  'after-prayer',
  'sleep',
]);
const MAX_HISTORY_DAYS = 400;
let writeQueue: Promise<void> = Promise.resolve();

function isDateKey(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function isDailyHistory(value: unknown): value is AzkarDailyHistory {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }
  return Object.entries(value).every(
    ([date, categories]) =>
      isDateKey(date) &&
      Array.isArray(categories) &&
      categories.every(
        (category): category is AzkarCategoryId =>
          typeof category === 'string' && CATEGORY_IDS.has(category),
      ),
  );
}

export async function readAzkarDailyHistory(): Promise<AzkarDailyHistory> {
  const stored = await AsyncStorage.getItem(AZKAR_DAILY_HISTORY_KEY);
  if (!stored) {
    return {};
  }
  const parsed: unknown = JSON.parse(stored);
  if (!isDailyHistory(parsed)) {
    throw new Error('Stored azkar completion history has an invalid format.');
  }
  return parsed;
}

export function setAzkarCategoryCompletedToday(
  category: AzkarCategoryId,
  completed: boolean,
  date = new Date(),
): Promise<void> {
  const dateKey = getLocalDateKey(date);
  const operation = writeQueue.then(async () => {
    const history = await readAzkarDailyHistory();
    const categories = new Set(history[dateKey] ?? []);
    const wasCompleted = categories.has(category);
    if (wasCompleted === completed) {
      return;
    }

    if (completed) {
      categories.add(category);
    } else {
      categories.delete(category);
    }
    if (categories.size > 0) {
      history[dateKey] = [...categories];
    } else {
      delete history[dateKey];
    }

    const dates = Object.keys(history).sort();
    for (const oldDate of dates.slice(0, Math.max(0, dates.length - MAX_HISTORY_DAYS))) {
      delete history[oldDate];
    }
    await AsyncStorage.setItem(AZKAR_DAILY_HISTORY_KEY, JSON.stringify(history));
  });
  writeQueue = operation.catch(() => undefined);
  return operation;
}

export function calculateAzkarStreak(history: AzkarDailyHistory, today: Date): number {
  const completedDays = new Set(
    Object.entries(history)
      .filter(([, categories]) => categories.length > 0)
      .map(([date]) => date),
  );
  const anchor = new Date(today);
  const todayKey = getLocalDateKey(anchor);
  if (!completedDays.has(todayKey)) {
    anchor.setDate(anchor.getDate() - 1);
    if (!completedDays.has(getLocalDateKey(anchor))) {
      return 0;
    }
  }

  let streak = 0;
  while (completedDays.has(getLocalDateKey(anchor))) {
    streak += 1;
    anchor.setDate(anchor.getDate() - 1);
  }
  return streak;
}
