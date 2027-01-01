import { AppState } from 'react-native';
import { useCallback, useEffect, useState } from 'react';
import { calculateAzkarStreak, AzkarDailyHistory, readAzkarDailyHistory } from './dailyHistory';

export function useAzkarDailyStreak() {
  const [history, setHistory] = useState<AzkarDailyHistory>({});
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  const refresh = useCallback(async () => {
    try {
      setHistory(await readAzkarDailyHistory());
      setHasError(false);
    } catch (error: unknown) {
      console.error('Unable to load azkar completion history.', error);
      setHasError(true);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    void refresh();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        void refresh();
      }
    });
    return () => subscription.remove();
  }, [refresh]);

  return {
    streak: hasError ? null : calculateAzkarStreak(history, new Date()),
    isLoaded,
    hasError,
    refresh,
  };
}
