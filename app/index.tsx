import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StatusBar } from '../src/hooks/useStatusBar';
import { useEffect } from 'react';
import { Alert, Image, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';
import { APP_BOOT_STARTED_AT } from '../src/boot';
import { useReducedMotion } from '../src/hooks/useReducedMotion';
import { STORAGE_KEYS } from '../src/storage';
import { useTheme } from '../src/theme/useTheme';
import { tokens } from '../src/theme/tokens';

function wait(duration: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, duration));
}

export default function SplashRoute() {
  const router = useRouter();
  const { t } = useTranslation();
  const { theme, mode } = useTheme();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const opacity = useSharedValue(reduceMotion ? 1 : 0);
  const scale = useSharedValue(reduceMotion ? 1 : tokens.motion.logoInitialScale);
  const progress = useSharedValue(reduceMotion ? 1 : 0);

  useEffect(() => {
    if (!reduceMotion) {
      opacity.value = withTiming(1, {
        duration: tokens.motion.logoFadeDuration,
        easing: Easing.out(Easing.cubic),
      });
      scale.value = withTiming(1, {
        duration: tokens.motion.logoFadeDuration,
        easing: Easing.out(Easing.cubic),
      });
      progress.value = withTiming(1, {
        duration: tokens.motion.progressDuration,
        easing: Easing.out(Easing.quad),
      });
    } else {
      opacity.value = 1;
      scale.value = 1;
      progress.value = 1;
    }
  }, [opacity, progress, reduceMotion, scale]);

  useEffect(() => {
    let active = true;

    async function continueToApp() {
      try {
        const [onboardingDone] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.onboardingDone),
          wait(
            Math.max(
              0,
              tokens.motion.splashDuration - (Date.now() - APP_BOOT_STARTED_AT),
            ),
          ),
        ]);
        if (!active) {
          return;
        }
        router.replace(onboardingDone === '1' ? '/(tabs)' : '/onboarding');
      } catch (error: unknown) {
        console.error('Unable to read onboarding status.', error);
        if (active) {
          Alert.alert(t('errors.title'), t('errors.storage'));
        }
      }
    }

    void continueToApp();
    return () => {
      active = false;
    };
  }, [router, t]);

  const logoStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));
  const progressStyle = useAnimatedStyle(() => ({
    transform: [{ scaleX: progress.value }],
  }));
  const isDark = mode === 'dark';

  return (
    <LinearGradient
      colors={theme.gradients.splash}
      style={styles.screen}
      start={tokens.gradients.start}
      end={tokens.gradients.end}
    >
      <StatusBar hidden />
      <View style={styles.center}>
        <Animated.View style={[styles.logoWrap, logoStyle]}>
          <View
            style={[
              styles.logoSurface,
              isDark && {
                backgroundColor: 'transparent',
                borderRadius: 0,
                padding: 0,
              },
            ]}
          >
            <Image
              source={require('../assets/logo.png')}
              resizeMode="contain"
              style={styles.logo}
              accessibilityIgnoresInvertColors
            />
          </View>
        </Animated.View>
      </View>
      <View
        style={[
          styles.progressTrack,
          {
            backgroundColor: theme.colors.line,
            marginBottom: insets.bottom + tokens.spacing[32],
          },
        ]}
        accessibilityElementsHidden
        importantForAccessibility="no"
      >
        <Animated.View style={[styles.progressBar, { backgroundColor: theme.colors.gold }, progressStyle]} />
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoSurface: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 260,
    height: 260,
  },
  progressTrack: {
    width: tokens.sizes.splashProgressWidth,
    height: tokens.sizes.splashProgressHeight,
    overflow: 'hidden',
    borderRadius: tokens.sizes.splashProgressRadius,
  },
  progressBar: {
    width: '100%',
    height: '100%',
    borderRadius: tokens.sizes.splashProgressRadius,
  },
});
