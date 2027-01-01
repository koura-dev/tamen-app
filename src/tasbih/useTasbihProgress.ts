import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState, AppStateStatus } from 'react-native';
import { useCallback, useEffect, useRef, useState } from 'react';
import { tokens } from '../theme/tokens';
import {
  emptyTasbihProgress,
  incrementTasbih,
  TASBIH_STORAGE_KEY,
  TasbihProgress,
  tasbihProgressForDate,
  updateTasbihTarget,
  undoTasbih,
  TasbihTarget,
  TasbihPresetId,
} from './progress';

function isProgress(value: unknown): value is TasbihProgress {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const record = value as Record<string, unknown>;
  return (
    typeof record.date === 'string' &&
    typeof record.count === 'number' &&
    Number.isInteger(record.count) &&
    typeof record.total === 'number' &&
    Number.isInteger(record.total) &&
    (record.target === null || record.target === 33 || record.target === 99) &&
    (record.preset === 'subhanAllah' ||
      record.preset === 'alhamdulillah' ||
      record.preset === 'allahuAkbar' ||
      record.preset === 'tahlil')
  );
}

export function useTasbihProgress() {
  const [progress, setProgress] = useState(() => emptyTasbihProgress(new Date()));
  const [isLoaded, setIsLoaded] = useState(false);
  const progressRef = useRef(progress);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flush = useCallback(async () => {
    if (saveTimer.current) {
      clearTimeout(saveTimer.current);
      saveTimer.current = null;
    }
    await AsyncStorage.setItem(TASBIH_STORAGE_KEY, JSON.stringify(progressRef.current));
  }, []);

  const update = useCallback(
    (next: TasbihProgress) => {
      progressRef.current = next;
      setProgress(next);
      if (saveTimer.current) {
        clearTimeout(saveTimer.current);
      }
      saveTimer.current = setTimeout(() => {
        saveTimer.current = null;
        void AsyncStorage.setItem(TASBIH_STORAGE_KEY, JSON.stringify(next)).catch(
          (error: unknown) => console.error('Unable to save tasbih progress.', error),
        );
      }, tokens.count.azkarSaveDebounce);
    },
    [],
  );

  const load = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem(TASBIH_STORAGE_KEY);
      const parsed: unknown = stored ? JSON.parse(stored) : null;
      const candidate = isProgress(parsed) ? parsed : emptyTasbihProgress(new Date());
      const current = tasbihProgressForDate(candidate, new Date());
      progressRef.current = current;
      setProgress(current);
      if (current.date !== candidate.date) {
        await AsyncStorage.setItem(TASBIH_STORAGE_KEY, JSON.stringify(current));
      }
    } catch (error: unknown) {
      console.error('Unable to load tasbih progress.', error);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    void load();
    const subscription = AppState.addEventListener('change', (state: AppStateStatus) => {
      if (state === 'active' && progressRef.current.date !== emptyTasbihProgress(new Date()).date) {
        void load();
      } else if (state !== 'active') {
        void flush().catch((error: unknown) =>
          console.error('Unable to flush tasbih progress.', error),
        );
      }
    });
    return () => {
      subscription.remove();
      void flush().catch((error: unknown) =>
        console.error('Unable to flush tasbih progress on unmount.', error),
      );
    };
  }, [flush, load]);

  return {
    progress,
    isLoaded,
    increment: () => update(incrementTasbih(progressRef.current)),
    undo: () => update(undoTasbih(progressRef.current)),
    setTarget: (target: TasbihTarget) =>
      update(updateTasbihTarget(progressRef.current, target)),
    setPreset: (preset: TasbihPresetId) =>
      update({ ...progressRef.current, preset }),
    reset: () =>
      update({
        ...emptyTasbihProgress(new Date()),
        target: progressRef.current.target,
        preset: progressRef.current.preset,
      }),
    flush,
  };
}
