import { AppState, AppStateStatus } from 'react-native';
import { useEffect, useState } from 'react';
import { AppLanguage } from '../settings/store';
import { formatCountdown } from '../format';
import { tokens } from '../theme/tokens';

export function useCountdown(target: Date | null, language: AppLanguage) {
  const [now, setNow] = useState(() => Date.now());
  const [appState, setAppState] = useState<AppStateStatus>(() =>
    AppState.currentState === 'active' ? 'active' : 'background',
  );

  useEffect(() => {
    if (!target || appState !== 'active') {
      return;
    }
    const interval = setInterval(() => setNow(Date.now()), tokens.time.countdownTick);
    return () => clearInterval(interval);
  }, [appState, target]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      setAppState(nextState);
      if (nextState === 'active') {
        setNow(Date.now());
      }
    });
    return () => subscription.remove();
  }, []);

  const milliseconds = target ? Math.max(0, target.getTime() - now) : 0;
  return {
    milliseconds,
    text: formatCountdown(milliseconds, language),
    minuteText: formatCountdown(
      Math.ceil(milliseconds / tokens.time.millisecondsPerMinute) *
        tokens.time.millisecondsPerMinute,
      language,
    ),
  };
}
