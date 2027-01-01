import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState } from 'react-native';
import { useCallback, useEffect, useRef, useState } from 'react';
import { getLocalDateKey } from '../format';
import { setAzkarCategoryCompletedToday } from './dailyHistory';
import { AzkarCategory, AzkarItem, CategoryProgress } from './types';
import { tokens } from '../theme/tokens';

function emptyProgress(date: string): CategoryProgress {
  return { date, counts: {}, completedIds: [] };
}

function isProgress(value: unknown): value is CategoryProgress {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const record = value as Record<string, unknown>;
  return (
    typeof record.date === 'string' &&
    typeof record.counts === 'object' &&
    record.counts !== null &&
    Array.isArray(record.completedIds)
  );
}

export function progressForDate(
  progress: CategoryProgress,
  date: Date,
): CategoryProgress {
  const key = getLocalDateKey(date);
  return progress.date === key ? progress : emptyProgress(key);
}

export function completedCount(
  category: AzkarCategory,
  progress: CategoryProgress,
): number {
  return category.items.reduce(
    (count, item) => count + (progress.completedIds.includes(item.id) ? 1 : 0),
    0,
  );
}

export function isCategoryDone(
  category: AzkarCategory,
  progress: CategoryProgress,
): boolean {
  return category.items.length > 0 && completedCount(category, progress) === category.items.length;
}

export function nextUnfinishedIndex(
  category: AzkarCategory,
  progress: CategoryProgress,
): number {
  const next = category.items.findIndex((item) => !progress.completedIds.includes(item.id));
  return next < 0 ? category.items.length : next;
}

export function updatedProgress(
  progress: CategoryProgress,
  item: AzkarItem,
): CategoryProgress {
  const count = Math.min(item.repeat, (progress.counts[item.id] ?? 0) + 1);
  const completedIds = new Set(progress.completedIds);
  if (count >= item.repeat) {
    completedIds.add(item.id);
  }
  return {
    ...progress,
    counts: { ...progress.counts, [item.id]: count },
    completedIds: [...completedIds],
  };
}

export function undoProgress(
  progress: CategoryProgress,
  item: AzkarItem,
): CategoryProgress {
  const count = Math.max(0, (progress.counts[item.id] ?? 0) - 1);
  const completedIds = new Set(progress.completedIds);
  if (count < item.repeat) {
    completedIds.delete(item.id);
  }
  const counts = { ...progress.counts, [item.id]: count };
  if (count === 0) {
    delete counts[item.id];
  }
  return { ...progress, counts, completedIds: [...completedIds] };
}

export function useAzkarProgress(category: AzkarCategory) {
  const [progress, setProgress] = useState<CategoryProgress>(() =>
    emptyProgress(getLocalDateKey(new Date())),
  );
  const [isLoaded, setIsLoaded] = useState(false);
  const progressRef = useRef(progress);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const storageKey = `azkar-progress:${category.id}`;

  const flush = useCallback(async () => {
    if (saveTimer.current) {
      clearTimeout(saveTimer.current);
      saveTimer.current = null;
    }
    await AsyncStorage.setItem(storageKey, JSON.stringify(progressRef.current));
  }, [storageKey]);

  const queueSave = useCallback(
    (next: CategoryProgress) => {
      progressRef.current = next;
      setProgress(next);
      if (saveTimer.current) {
        clearTimeout(saveTimer.current);
      }
      saveTimer.current = setTimeout(() => {
        saveTimer.current = null;
        void AsyncStorage.setItem(storageKey, JSON.stringify(next)).catch((error: unknown) => {
          console.error('Unable to save azkar progress.', error);
        });
      }, tokens.count.azkarSaveDebounce);
    },
    [storageKey],
  );

  const refreshForDay = useCallback(async () => {
    try {
      const currentDate = getLocalDateKey(new Date());
      const stored = await AsyncStorage.getItem(storageKey);
      if (!stored) {
        const fresh = emptyProgress(currentDate);
        progressRef.current = fresh;
        setProgress(fresh);
        setIsLoaded(true);
        return;
      }
      const parsed: unknown = JSON.parse(stored);
      const existing = isProgress(parsed) ? parsed : emptyProgress(currentDate);
      const current = progressForDate(existing, new Date());
      progressRef.current = current;
      setProgress(current);
      void setAzkarCategoryCompletedToday(
        category.id,
        isCategoryDone(category, current),
      ).catch((error: unknown) => {
        console.error('Unable to restore azkar completion history.', error);
      });
      if (current.date !== existing.date) {
        await AsyncStorage.setItem(storageKey, JSON.stringify(current));
      }
      setIsLoaded(true);
    } catch (error: unknown) {
      console.error('Unable to load azkar progress.', error);
      setIsLoaded(true);
    }
  }, [category, storageKey]);

  const updateProgress = useCallback(
    (next: CategoryProgress) => {
      const wasComplete = isCategoryDone(category, progressRef.current);
      const isComplete = isCategoryDone(category, next);
      queueSave(next);
      if (wasComplete !== isComplete) {
        void setAzkarCategoryCompletedToday(category.id, isComplete).catch((error: unknown) => {
          console.error('Unable to update azkar completion history.', error);
        });
      }
    },
    [category, queueSave],
  );

  const increment = useCallback(
    (item: AzkarItem) => updateProgress(updatedProgress(progressRef.current, item)),
    [updateProgress],
  );

  const undo = useCallback(
    (item: AzkarItem) => updateProgress(undoProgress(progressRef.current, item)),
    [updateProgress],
  );

  useEffect(() => {
    void refreshForDay();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active' && progressRef.current.date !== getLocalDateKey(new Date())) {
        void refreshForDay();
      } else if (state !== 'active') {
        void flush().catch((error: unknown) =>
          console.error('Unable to flush azkar progress on background.', error),
        );
      }
    });
    return () => {
      subscription.remove();
      void flush().catch((error: unknown) =>
        console.error('Unable to flush azkar progress on unmount.', error),
      );
    };
  }, [flush, refreshForDay]);

  return {
    progress,
    isLoaded,
    counts: progress.counts,
    completedCount: completedCount(category, progress),
    isCategoryDone: isCategoryDone(category, progress),
    nextUnfinishedIndex: nextUnfinishedIndex(category, progress),
    increment,
    undo,
    refreshForDay,
    flush,
  };
}
