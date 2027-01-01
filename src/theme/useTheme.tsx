import { createContext, useContext, useMemo } from 'react';
import type { PropsWithChildren } from 'react';
import { useColorScheme } from 'react-native';
import { ThemeColors, tokens } from './tokens';
import { ThemePreference, useSettingsStore } from '../settings/store';

export type ThemeMode = ThemePreference;

type Theme = {
  colors: ThemeColors;
  gradients: {
    splash: readonly [string, string];
  };
  dark: boolean;
};

type ThemeContextValue = {
  theme: Theme;
  mode: 'light' | 'dark';
  preference: ThemeMode;
  setMode: (mode: ThemeMode) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: PropsWithChildren) {
  const systemScheme = useColorScheme();
  const preference = useSettingsStore((state) => state.theme);
  const setPreference = useSettingsStore((state) => state.setTheme);
  const mode = preference === 'system' ? (systemScheme === 'dark' ? 'dark' : 'light') : preference;
  const palette = tokens.colors[mode];

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme: {
        colors: palette,
        gradients: { splash: palette.splashGradient },
        dark: mode === 'dark',
      },
      mode,
      preference,
      setMode: setPreference,
    }),
    [mode, palette, preference],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const value = useContext(ThemeContext);
  if (!value) {
    throw new Error('useTheme must be used within ThemeProvider.');
  }
  return value;
}
