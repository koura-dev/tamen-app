import * as Haptics from '../src/hooks/useHaptics';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useEffect, useCallback } from 'react';
import { Alert, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { Toggle } from '../src/components/Toggle';
import { IslamicHeaderBackground } from '../src/components/IslamicHeaderBackground';
import { formatNumber } from '../src/format';
import { useReducedMotion } from '../src/hooks/useReducedMotion';
import { useResponsiveLayout } from '../src/hooks/useResponsiveLayout';
import { useSettingsStore } from '../src/settings/store';
import { TasbihPresetId, TasbihTarget } from '../src/tasbih/progress';
import { useTasbihProgress } from '../src/tasbih/useTasbihProgress';
import { tokens } from '../src/theme/tokens';
import { useTheme } from '../src/theme/useTheme';

const PRESETS: TasbihPresetId[] = ['subhanAllah', 'alhamdulillah', 'allahuAkbar', 'tahlil'];
const TARGETS: ReadonlyArray<{ value: TasbihTarget; labelKey: string }> = [
  { value: 33, labelKey: 'tasbih.target33' },
  { value: 99, labelKey: 'tasbih.target99' },
  { value: null, labelKey: 'tasbih.free' },
];

function GoldenLantern() {
  const goldColor = '#D4AF37';
  return (
    <View style={styles.lanternContainer} pointerEvents="none">
      <Svg width={40} height={80} viewBox="0 0 48 100" fill="none">
        <Line x1="24" y1="0" x2="24" y2="30" stroke={goldColor} strokeWidth="1.5" />
        <Circle cx="24" cy="32" r="3" stroke={goldColor} strokeWidth="1.5" fill="none" />
        <Path d="M16 40 C16 34 32 34 32 40 L34 44 L14 44 Z" fill={goldColor} />
        <Path d="M14 44 L18 72 L30 72 L34 44 Z" stroke={goldColor} strokeWidth="1.5" fill="#FFE899" fillOpacity={0.8} />
        <Line x1="24" y1="46" x2="24" y2="70" stroke="#FFFFFF" strokeWidth="2" opacity={0.9} />
        <Path d="M18 72 L16 78 L32 78 L30 72 Z" fill={goldColor} />
      </Svg>
    </View>
  );
}

function HeaderCurveDivider({ backgroundColor }: { backgroundColor: string }) {
  return (
    <View style={styles.curveContainer}>
      <Svg width="100%" height={24} viewBox="0 0 375 24" preserveAspectRatio="none">
        <Path d="M0,0 C120,24 255,24 375,0 L375,24 L0,24 Z" fill={backgroundColor} />
      </Svg>
    </View>
  );
}

export default function TasbihScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { theme } = useTheme();
  const lang = useSettingsStore((state) => state.lang);
  const vibration = useSettingsStore((state) => state.vibration);
  const setVibration = useSettingsStore((state) => state.setVibration);
  const isRTL = lang === 'ar';
  const reduceMotion = useReducedMotion();
  const tasbih = useTasbihProgress();
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const ringSize = 250;
  const strokeWidth = 14;
  const radius = (ringSize - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const ratio = tasbih.progress.target
    ? Math.min(1, tasbih.progress.count / tasbih.progress.target)
    : 0;
  const strokeDashoffset = circumference * (1 - ratio);

  const cyclePreset = () => {
    const idx = PRESETS.indexOf(tasbih.progress.preset);
    const next = PRESETS[(idx + 1) % PRESETS.length];
    tasbih.setPreset(next);
  };

  const count = useCallback(() => {
    if (!reduceMotion) {
      scale.value = withSequence(
        withTiming(tokens.sizes.tassbihPulseScale, {
          duration: tokens.motion.tasbihPulseDuration / 2,
        }),
        withTiming(1, { duration: tokens.motion.tasbihPulseDuration / 2 }),
      );
    }
    if (vibration) {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch((error: unknown) =>
        console.warn('Unable to play tasbih haptic.', error),
      );
      if (
        tasbih.progress.target &&
        (tasbih.progress.count + 1) % tasbih.progress.target === 0
      ) {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
          (error: unknown) => console.warn('Unable to play tasbih round haptic.', error),
        );
      }
    }
    tasbih.increment();
  }, [reduceMotion, scale, tasbih, vibration]);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code === 'Space' || event.code === 'Enter') {
        event.preventDefault();
        count();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [count]);

  const reset = () => {
    Alert.alert(t('tasbih.reset'), t('tasbih.resetConfirm'), [
      { text: t('settings.cancel'), style: 'cancel' },
      { text: t('tasbih.reset'), style: 'destructive', onPress: tasbih.reset },
    ]);
  };

  const bodyBgColor = theme.dark ? theme.colors.background : '#F7F4EB';
  const { isDesktop, compactMaxWidth } = useResponsiveLayout();

  return (
    <View style={[styles.screen, { backgroundColor: bodyBgColor }]}>
      {/* Top Header */}
      <View style={[styles.headerContainer, { paddingTop: isDesktop ? 20 : Math.max(insets.top, 16) }]}>
        <IslamicHeaderBackground colors={theme.colors} dark={theme.dark} />
        <GoldenLantern />

        <View style={[styles.headerRow, { maxWidth: compactMaxWidth, flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('accessibility.back')}
            onPress={() => router.back()}
            style={styles.backBtn}
          >
            <Text style={styles.backText}>{isRTL ? '›' : '‹'}</Text>
          </Pressable>

          <Text style={styles.headerTitle}>{t('tasbih.title')}</Text>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t(`tasbih.${tasbih.progress.preset}`)}
            onPress={cyclePreset}
            style={styles.cycleBtn}
          >
            <CycleIcon color="#D4AF37" />
          </Pressable>
        </View>

        <HeaderCurveDivider backgroundColor={bodyBgColor} />
      </View>

      <View style={[styles.mainContent, { maxWidth: compactMaxWidth }]}>
        {/* Large Dhikr Phrase Banner */}
        <Pressable onPress={cyclePreset} accessibilityRole="button" style={styles.dhikrBanner}>
          <Text style={styles.dhikrText}>
            {t(`dhikr.${tasbih.progress.preset}`)}
          </Text>
        </Pressable>

        {/* Target Selector (33 | 99 | Free) */}
        <View style={[styles.targetTrack, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          {TARGETS.map((target) => {
            const active = tasbih.progress.target === target.value;
            return (
              <Pressable
                key={target.labelKey}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => tasbih.setTarget(target.value)}
                style={[styles.targetPill, active && styles.activeTargetPill]}
              >
                <Text style={[styles.targetText, active ? styles.activeTargetText : styles.inactiveTargetText]}>
                  {t(target.labelKey)}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Circular Progress Ring Counter */}
        <View style={styles.counterArea}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('tasbih.tapToCount')}
            onPressIn={count}
          >
            <Animated.View style={[styles.ringContainer, animatedStyle]}>
              <Svg width={ringSize} height={ringSize} style={styles.ringSvg}>
                <Circle
                  cx={ringSize / 2}
                  cy={ringSize / 2}
                  r={radius}
                  stroke="#E2D8C3"
                  strokeWidth={strokeWidth}
                  fill={theme.dark ? theme.colors.surface : '#FFFFFF'}
                />
                {tasbih.progress.target ? (
                  <Circle
                    cx={ringSize / 2}
                    cy={ringSize / 2}
                    r={radius}
                    stroke="#D4AF37"
                    strokeWidth={strokeWidth}
                    strokeDasharray={`${circumference} ${circumference}`}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    fill="none"
                    rotation="-90"
                    origin={`${ringSize / 2}, ${ringSize / 2}`}
                  />
                ) : null}
              </Svg>
              <View style={styles.counterCenter}>
                <Text style={[styles.countText, { color: theme.colors.text }]}>
                  {formatNumber(tasbih.progress.count, lang)}
                </Text>
                <Text style={styles.countOfText}>
                  {tasbih.progress.target
                    ? t('tasbih.of', { n: formatNumber(tasbih.progress.target, lang) })
                    : t('tasbih.free')}
                </Text>
              </View>
            </Animated.View>
          </Pressable>
        </View>

        {/* Bottom Actions Card */}
        <View style={[styles.bottomCard, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          <View style={[styles.vibGroup, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <View style={styles.vibIconBox}>
              <VibrateIcon color="#D4AF37" />
            </View>
            <Text style={[styles.vibLabel, { color: theme.colors.text }]}>
              {t('tasbih.vibration')}
            </Text>
            <Toggle value={vibration} onValueChange={setVibration} />
          </View>

          <Pressable accessibilityRole="button" onPress={reset} style={styles.resetBtn}>
            <ResetIcon color="#0C4538" />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

function CycleIcon({ color }: { color: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" accessible={false}>
      <Path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function VibrateIcon({ color }: { color: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" accessible={false}>
      <Path d="M5 7s-1 2-1 5 1 5 1 5M19 7s1 2 1 5-1 5-1 5M9 4v16M15 4v16" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}

function ResetIcon({ color }: { color: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" accessible={false}>
      <Path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M3 3v5h5" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  headerContainer: {
    backgroundColor: '#0C4538',
    paddingBottom: 20,
    position: 'relative',
    overflow: 'hidden',
  },
  lanternContainer: {
    position: 'absolute',
    top: 0,
    left: 16,
    zIndex: 2,
  },
  headerRow: {
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: 20,
    marginTop: 8,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.4)',
  },
  backText: {
    fontSize: 24,
    color: '#D4AF37',
    marginTop: -2,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#FFFFFF',
    fontFamily: tokens.typography.title.fontFamily,
  },
  cycleBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.4)',
  },
  curveContainer: {
    position: 'absolute',
    bottom: -1,
    left: 0,
    right: 0,
  },
  mainContent: {
    flex: 1,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingBottom: 24,
  },
  dhikrBanner: {
    width: '100%',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 20,
    backgroundColor: '#0C4538',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#D4AF37',
    elevation: 4,
  },
  dhikrText: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
    fontFamily: 'Amiri_700Bold',
    textAlign: 'center',
  },
  targetTrack: {
    width: '100%',
    height: 46,
    borderRadius: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.06)',
    padding: 4,
    gap: 4,
  },
  targetPill: {
    flex: 1,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeTargetPill: {
    backgroundColor: '#D4AF37',
  },
  targetText: {
    fontSize: 14,
  },
  activeTargetText: {
    color: '#0C4538',
    fontWeight: '700',
  },
  inactiveTargetText: {
    color: '#606C68',
    fontWeight: '500',
  },
  counterArea: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 10,
  },
  ringContainer: {
    width: 250,
    height: 250,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  ringSvg: {
    position: 'absolute',
  },
  counterCenter: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  countText: {
    fontSize: 64,
    fontWeight: '800',
  },
  countOfText: {
    fontSize: 14,
    color: '#808C88',
    fontWeight: '600',
    marginTop: 4,
  },
  bottomCard: {
    width: '100%',
    padding: 12,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EFE8DA',
    alignItems: 'center',
    justifyContent: 'space-between',
    elevation: 3,
  },
  vibGroup: {
    alignItems: 'center',
    gap: 10,
  },
  vibIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#0C4538',
    alignItems: 'center',
    justifyContent: 'center',
  },
  vibLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  resetBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F4EFE6',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
