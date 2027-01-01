import { Amiri_400Regular, Amiri_700Bold } from '@expo-google-fonts/amiri';
import { AmiriQuran_400Regular } from '@expo-google-fonts/amiri-quran';
import {
  IBMPlexSansArabic_400Regular,
  IBMPlexSansArabic_500Medium,
  IBMPlexSansArabic_600SemiBold,
  IBMPlexSansArabic_700Bold,
} from '@expo-google-fonts/ibm-plex-sans-arabic';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Stack } from 'expo-router';
import { useRouter } from 'expo-router';
import * as Notifications from '../src/hooks/useNotifications';
import * as Localization from 'expo-localization';
import * as SplashScreen from '../src/hooks/useSplashScreen';
import * as Updates from '../src/hooks/useUpdates';
import { useFonts } from 'expo-font';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from '../src/hooks/useStatusBar';
import { useEffect, useRef, useState } from 'react';
import { Image, I18nManager, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider, useTheme } from '../src/theme/useTheme';
import { DataProvider } from '../src/data/DataProvider';
import i18n from '../src/i18n';
import { STORAGE_KEYS } from '../src/storage';
import { tokens } from '../src/theme/tokens';
import { SETTINGS_STORAGE_KEY, useSettingsStore } from '../src/settings/store';
import { getNotificationResponseRoute } from '../src/navigation/routes';
import { registerPrayerNotificationActions } from '../src/prayer/notifications';

void SplashScreen.preventAutoHideAsync().catch((error: unknown) => {
  console.error('Unable to hold the native splash screen.', error);
});

Notifications.setNotificationHandler({
  handleNotification: async (notification) => {
    const silentAthan = notification.request.content.data?.athanSound === 'silent';
    return {
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: !silentAthan,
      shouldSetBadge: false,
    };
  },
});

export default function RootLayout() {
  const router = useRouter();
  const [fontsLoaded, fontError] = useFonts({
    Amiri_400Regular,
    Amiri_700Bold,
    AmiriQuran_400Regular,
    IBMPlexSansArabic_400Regular,
    IBMPlexSansArabic_500Medium,
    IBMPlexSansArabic_600SemiBold,
    IBMPlexSansArabic_700Bold,
  });
  const [localeReady, setLocaleReady] = useState(false);
  const [bootError, setBootError] = useState<string | null>(null);
  const handledNotificationResponse = useRef<string | null>(null);

  useEffect(() => {
    let active = true;

    async function prepareLocale() {
      try {
        const [legacyLanguage, persistedSettings] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.language),
          AsyncStorage.getItem(SETTINGS_STORAGE_KEY),
        ]);
        await useSettingsStore.persist.rehydrate();
        const settings = useSettingsStore.getState();
        const deviceLanguage = Localization.getLocales()[0]?.languageCode;
        let language = settings.lang;
        if (!persistedSettings && (legacyLanguage === 'ar' || legacyLanguage === 'en')) {
          language = legacyLanguage;
          settings.setLang(language);
        } else if (!persistedSettings && deviceLanguage === 'ar') {
          language = 'ar';
          settings.setLang(language);
        }
        if (legacyLanguage !== null) {
          await AsyncStorage.removeItem(STORAGE_KEYS.language);
        }
        await i18n.changeLanguage(language);

        const isArabic = language === 'ar';
        I18nManager.allowRTL(isArabic);
        I18nManager.forceRTL(isArabic);
        if (I18nManager.isRTL !== isArabic && Updates.isEnabled && !__DEV__) {
          // Expo Go reloads the JS runtime without restarting native RTL state, which can loop.
          await Updates.reloadAsync();
        }

        if (active) {
          setLocaleReady(true);
        }
      } catch (error: unknown) {
        console.error('Unable to initialize the app language.', error);
        if (active) {
          setBootError('Unable to load language settings. Please restart the app.');
        }
      }
    }

    void prepareLocale();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!localeReady) {
      return;
    }
    let active = true;
    void registerPrayerNotificationActions().catch((error: unknown) => {
      console.error('Unable to register prayer notification actions.', error);
    });
    const handleResponse = async (response: Notifications.NotificationResponse) => {
      const requestId = response.notification.request.identifier;
      const responseKey = `${requestId}:${response.actionIdentifier}`;
      if (!active || handledNotificationResponse.current === responseKey) {
        return;
      }
      handledNotificationResponse.current = responseKey;
      const responseRoute = getNotificationResponseRoute(
        response.actionIdentifier,
        Notifications.DEFAULT_ACTION_IDENTIFIER,
        response.notification.request.content.data?.url,
        requestId,
        response.notification.request.content.data?.athanSound,
      );
      if (!responseRoute) {
        return;
      }
      if (responseRoute.dismissNotification) {
        try {
          await Notifications.dismissNotificationAsync(requestId);
        } catch (error: unknown) {
          console.error('Unable to dismiss the prayer notification.', error);
        }
        if (active) {
          router.replace(responseRoute.href);
        }
      } else {
        router.push(responseRoute.href);
      }
    };
    const subscription = Notifications.addNotificationResponseReceivedListener(handleResponse);
    void Notifications.getLastNotificationResponseAsync()
      .then(async (response) => {
        if (active && response) {
          await handleResponse(response);
          await Notifications.clearLastNotificationResponseAsync();
        }
      })
      .catch((error: unknown) => {
        console.error('Unable to handle the last notification response.', error);
      });
    return () => {
      active = false;
      subscription.remove();
    };
  }, [localeReady, router]);

  useEffect(() => {
    if (fontError) {
      console.error('Unable to load the app fonts.', fontError);
    }
  }, [fontError]);

  useEffect(() => {
    if ((fontsLoaded || fontError) && (localeReady || bootError)) {
      void SplashScreen.hideAsync().catch((error: unknown) => {
        console.error('Unable to hide the native splash screen.', error);
      });
    }
  }, [bootError, fontError, fontsLoaded, localeReady]);

  if (!fontsLoaded || !localeReady) {
    if (bootError || fontError) {
      return (
        <View style={styles.error}>
          <Text style={styles.errorText}>
            {bootError ?? 'Unable to load the app fonts. Please restart the app.'}
          </Text>
        </View>
      );
    }
    return <LaunchSplash />;
  }

  return (
    <SafeAreaProvider>
      <DataProvider>
        <ThemeProvider>
          <ThemedStack />
        </ThemeProvider>
      </DataProvider>
    </SafeAreaProvider>
  );
}

import { ResponsiveContainer } from '../src/components/ResponsiveContainer';

function ThemedStack() {
  const { theme } = useTheme();
  return (
    <ResponsiveContainer>
      <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
        <Stack
          screenOptions={{
            headerShown: false,
            animation: 'fade',
            gestureEnabled: true,
            contentStyle: { backgroundColor: theme.colors.background },
          }}
        >
          <Stack.Screen name="index" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="tasbih" />
          <Stack.Screen name="qibla" />
          <Stack.Screen name="azkar/[category]" />
          <Stack.Screen name="azkar/favorites" />
          <Stack.Screen name="quran/[surah]" />
      <Stack.Screen name="athan" options={{ presentation: 'fullScreenModal', animation: 'fade' }} />
        </Stack>
      </View>
    </ResponsiveContainer>
  );
}

function LaunchSplash() {
  return (
    <LinearGradient
      colors={[...tokens.colors.light.splashGradient]}
      style={styles.splash}
    >
      <StatusBar hidden />
      <Image
        accessible={false}
        resizeMode="contain"
        source={require('../assets/logo.png')}
        style={styles.splashLogo}
      />
      <View style={styles.splashProgress} />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  splashLogo: {
    width: 260,
    height: 260,
  },
  splashProgress: {
    position: 'absolute',
    bottom: tokens.spacing[96],
    width: tokens.sizes.splashProgressWidth,
    height: tokens.sizes.splashProgressHeight,
    borderRadius: tokens.sizes.splashProgressRadius,
    backgroundColor: tokens.colors.light.gold,
  },
  error: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: tokens.spacing[24],
    backgroundColor: tokens.colors.light.background,
  },
  errorText: {
    color: tokens.colors.light.text,
    fontSize: tokens.type.body,
    textAlign: 'center',
  },
});
