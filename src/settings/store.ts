import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { z } from 'zod';

export type AppLanguage = 'en' | 'ar';
export type ThemePreference = 'system' | 'light' | 'dark';
export type CalculationMethodName =
  | 'Egyptian'
  | 'MuslimWorldLeague'
  | 'UmmAlQura'
  | 'Karachi'
  | 'NorthAmerica'
  | 'Dubai'
  | 'Qatar'
  | 'Kuwait'
  | 'Singapore'
  | 'Turkey'
  | 'Tehran';
export type AsrMadhab = 'Shafi' | 'Hanafi';
export type AthanSound = 'makkah' | 'madinah' | 'beep' | 'silent';
export type QuranReciter =
  | 'alafasy'
  | 'abdulBasetMujawwad'
  | 'sudais'
  | 'shuraim'
  | 'maherMuaiqly'
  | 'saadGhamdi'
  | 'ahmadHudhaifi'
  | 'abubakrShatri'
  | 'minshawi'
  | 'tablawi'
  | 'husary';

type SettingsState = {
  lang: AppLanguage;
  theme: ThemePreference;
  method: CalculationMethodName;
  madhab: AsrMadhab;
  hijriAdjust: number;
  notificationsEnabled: boolean;
  athanSound: AthanSound;
  vibration: boolean;
  showTransliteration: boolean;
  showTranslation: boolean;
  azkarReminders: boolean;
  quranFontSize: number;
  keepScreenOnReading: boolean;
  quranReciter: QuranReciter;
  setLang: (lang: AppLanguage) => void;
  setTheme: (theme: ThemePreference) => void;
  setMethod: (method: CalculationMethodName) => void;
  setMadhab: (madhab: AsrMadhab) => void;
  setHijriAdjust: (hijriAdjust: number) => void;
  setNotificationsEnabled: (enabled: boolean) => void;
  setAthanSound: (sound: AthanSound) => void;
  setVibration: (enabled: boolean) => void;
  setShowTransliteration: (enabled: boolean) => void;
  setShowTranslation: (enabled: boolean) => void;
  setAzkarReminders: (enabled: boolean) => void;
  setQuranFontSize: (size: number) => void;
  setKeepScreenOnReading: (enabled: boolean) => void;
  setQuranReciter: (reciter: QuranReciter) => void;
};

export const SETTINGS_STORAGE_KEY = 'tamen-settings';

type PersistedSettings = Pick<
  SettingsState,
  | 'lang'
  | 'theme'
  | 'method'
  | 'madhab'
  | 'hijriAdjust'
  | 'notificationsEnabled'
  | 'athanSound'
  | 'vibration'
  | 'showTransliteration'
  | 'showTranslation'
  | 'azkarReminders'
  | 'quranFontSize'
  | 'keepScreenOnReading'
  | 'quranReciter'
>;

const persistedSettingsSchema = z
  .object({
    lang: z.enum(['en', 'ar']).optional(),
    theme: z.enum(['system', 'light', 'dark']).optional(),
    method: z
      .enum([
        'Egyptian',
        'MuslimWorldLeague',
        'UmmAlQura',
        'Karachi',
        'NorthAmerica',
        'Dubai',
        'Qatar',
        'Kuwait',
        'Singapore',
        'Turkey',
        'Tehran',
      ])
      .optional(),
    madhab: z.enum(['Shafi', 'Hanafi']).optional(),
    hijriAdjust: z.number().int().min(-2).max(2).optional(),
    notificationsEnabled: z.boolean().optional(),
    athanSound: z.enum(['makkah', 'madinah', 'beep', 'silent']).optional(),
    vibration: z.boolean().optional(),
    showTransliteration: z.boolean().optional(),
    showTranslation: z.boolean().optional(),
    azkarReminders: z.boolean().optional(),
    quranFontSize: z.number().int().min(24).max(48).optional(),
    keepScreenOnReading: z.boolean().optional(),
    quranReciter: z.enum([
      'alafasy',
      'abdulBasetMujawwad',
      'sudais',
      'shuraim',
      'maherMuaiqly',
      'saadGhamdi',
      'ahmadHudhaifi',
      'abubakrShatri',
      'minshawi',
      'tablawi',
      'husary',
    ]).optional(),
  })
  .partial();

const DEFAULT_PERSISTED_SETTINGS: PersistedSettings = {
  lang: 'en',
  theme: 'system',
  method: 'Egyptian',
  madhab: 'Shafi',
  hijriAdjust: 0,
  notificationsEnabled: false,
  athanSound: 'makkah',
  vibration: true,
  showTransliteration: false,
  showTranslation: true,
  azkarReminders: false,
  quranFontSize: 31,
  keepScreenOnReading: true,
  quranReciter: 'alafasy',
};

export function normalizePersistedSettings(value: unknown): PersistedSettings {
  if (value === undefined || value === null) {
    return DEFAULT_PERSISTED_SETTINGS;
  }
  const parsed = persistedSettingsSchema.safeParse(value);
  if (!parsed.success) {
    console.error('Stored settings have an invalid format.', parsed.error);
    return DEFAULT_PERSISTED_SETTINGS;
  }
  return { ...DEFAULT_PERSISTED_SETTINGS, ...parsed.data };
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      lang: 'en',
      theme: 'system',
      method: 'Egyptian',
      madhab: 'Shafi',
      hijriAdjust: 0,
      notificationsEnabled: false,
      athanSound: 'makkah',
      vibration: true,
      showTransliteration: false,
      showTranslation: true,
      azkarReminders: false,
      quranFontSize: 31,
      keepScreenOnReading: true,
      quranReciter: 'alafasy',
      setLang: (lang) => set({ lang }),
      setTheme: (theme) => set({ theme }),
      setMethod: (method) => set({ method }),
      setMadhab: (madhab) => set({ madhab }),
      setHijriAdjust: (hijriAdjust) => set({ hijriAdjust }),
      setNotificationsEnabled: (notificationsEnabled) => set({ notificationsEnabled }),
      setAthanSound: (athanSound) => set({ athanSound }),
      setVibration: (vibration) => set({ vibration }),
      setShowTransliteration: (showTransliteration) => set({ showTransliteration }),
      setShowTranslation: (showTranslation) => set({ showTranslation }),
      setAzkarReminders: (azkarReminders) => set({ azkarReminders }),
      setQuranFontSize: (quranFontSize) => set({ quranFontSize }),
      setKeepScreenOnReading: (keepScreenOnReading) => set({ keepScreenOnReading }),
      setQuranReciter: (quranReciter) => set({ quranReciter }),
    }),
    {
      name: SETTINGS_STORAGE_KEY,
      storage: createJSONStorage(() => AsyncStorage),
      skipHydration: true,
      version: 3,
      partialize: (state): PersistedSettings => ({
        lang: state.lang,
        theme: state.theme,
        method: state.method,
        madhab: state.madhab,
        hijriAdjust: state.hijriAdjust,
        notificationsEnabled: state.notificationsEnabled,
        athanSound: state.athanSound,
        vibration: state.vibration,
        showTransliteration: state.showTransliteration,
        showTranslation: state.showTranslation,
        azkarReminders: state.azkarReminders,
        quranFontSize: state.quranFontSize,
        keepScreenOnReading: state.keepScreenOnReading,
        quranReciter: state.quranReciter,
      }),
      migrate: (persistedState, version) => {
        const settings = normalizePersistedSettings(persistedState);
        return version < 3 ? { ...settings, notificationsEnabled: false } : settings;
      },
      merge: (persistedState, currentState) => ({
        ...currentState,
        ...normalizePersistedSettings(persistedState),
      }),
    },
  ),
);
