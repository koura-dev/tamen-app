import AsyncStorage from '@react-native-async-storage/async-storage';

export const STORAGE_KEYS = {
  onboardingDone: 'onboarding_done',
  language: 'lang',
} as const;

export async function completeOnboarding(): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.onboardingDone, '1');
}

export async function replayOnboarding(): Promise<void> {
  await AsyncStorage.removeItem(STORAGE_KEYS.onboardingDone);
}

export async function setStoredLanguage(language: 'en' | 'ar'): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.language, language);
}
