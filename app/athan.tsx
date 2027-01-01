import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from '../src/hooks/useAudio';
import * as Notifications from '../src/hooks/useNotifications';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StatusBar } from '../src/hooks/useStatusBar';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import type { AthanSound } from '../src/settings/store';
import { useSettingsStore } from '../src/settings/store';
import { useTheme } from '../src/theme/useTheme';
import { tokens } from '../src/theme/tokens';

const SOUND_OPTIONS: readonly AthanSound[] = ['makkah', 'madinah', 'beep', 'silent'];

const SOUND_SOURCES: Record<AthanSound, string | number | null> = {
  makkah: require('../assets/audio/athan_makkah.mp3'),
  madinah: 'https://download.quranicaudio.com/adhans/madinah.mp3',
  beep: null,
  silent: null,
};

export default function AthanScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { theme } = useTheme();
  const params = useLocalSearchParams<{
    prayer?: string;
    notificationId?: string;
    notificationSound?: AthanSound;
  }>();
  const athanSound = useSettingsStore((state) => state.athanSound);
  const setAthanSound = useSettingsStore((state) => state.setAthanSound);
  const lang = useSettingsStore((state) => state.lang);
  const [previewRequest, setPreviewRequest] = useState<AthanSound | null>(null);
  const [previewError, setPreviewError] = useState(false);
  const didAutoPlay = useRef(false);

  const prayerKey = params.prayer ?? 'fajr';
  const prayerName = t(`prayerNames.${prayerKey}`);
  const audioSource = SOUND_SOURCES[athanSound];
  const player = useAudioPlayer(audioSource);
  const status = useAudioPlayerStatus(player);
  const isRTL = lang === 'ar';
  const time = new Intl.DateTimeFormat(lang, {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date());

  useEffect(() => {
    void setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: true,
      interruptionMode: 'doNotMix',
    }).catch((error: unknown) => {
      console.error('Unable to configure Athan audio mode.', error);
    });
  }, []);

  useEffect(
    () => () => {
      try {
        player.pause();
      } catch (error: unknown) {
        console.warn('Unable to stop Athan playback while leaving the screen.', error);
      }
    },
    [player],
  );

  useEffect(() => {
    if (
      didAutoPlay.current ||
      !audioSource ||
      !status.isLoaded ||
      (params.notificationId && params.notificationSound === 'makkah')
    ) {
      return;
    }
    didAutoPlay.current = true;
    try {
      player.seekTo(0);
      player.play();
    } catch (error: unknown) {
      setPreviewError(true);
      console.error('Unable to start Athan playback.', error);
    }
  }, [audioSource, params.notificationId, params.notificationSound, player, status.isLoaded]);

  useEffect(() => {
    let retry: ReturnType<typeof setTimeout> | null = null;
    if (!previewRequest) {
      return;
    }
    if (
      !audioSource ||
      previewRequest !== athanSound
    ) {
      return;
    }
    const startPreview = () => {
      try {
        player.replace(audioSource);
        player.seekTo(0);
        player.play();
        setPreviewError(false);
      } catch (error: unknown) {
        setPreviewError(true);
        console.error('Unable to preview Athan audio.', error);
      }
    };
    retry = setTimeout(startPreview, 350);
    setPreviewRequest(null);
    return () => {
      if (retry) {
        clearTimeout(retry);
      }
    };
    setPreviewRequest(null);
  }, [
    athanSound,
    audioSource,
    player,
    previewRequest,
    status.isLoaded,
  ]);

  const handleSelectSound = (sound: AthanSound) => {
    try {
      player.pause();
    } catch (error: unknown) {
      console.warn('Unable to pause the previous Athan preview.', error);
    }
    setPreviewError(false);
    setAthanSound(sound);
    if (SOUND_SOURCES[sound]) {
      setPreviewRequest(sound);
      return;
    }
    setPreviewRequest(null);
  };

  const handlePreview = () => {
    if (!audioSource || !status.isLoaded) {
      return;
    }
    if (status.playing) {
      try {
        player.pause();
      } catch (error: unknown) {
        setPreviewError(true);
        console.error('Unable to pause the Athan preview.', error);
      }
      return;
    }
    try {
      player.seekTo(0);
      player.play();
      setPreviewError(false);
    } catch (error: unknown) {
      setPreviewError(true);
      console.error('Unable to preview Athan audio.', error);
    }
  };

  const handleDismiss = async () => {
    setPreviewRequest(null);
    try {
      player.pause();
    } catch (error: unknown) {
      console.warn('Unable to stop Athan playback.', error);
    }
    if (params.notificationId) {
      try {
        await Notifications.dismissNotificationAsync(params.notificationId);
      } catch (error: unknown) {
        console.error('Unable to dismiss the athan notification.', error);
      }
    }
    router.replace('/(tabs)/prayer');
  };

  const soundMessage =
    previewError
      ? t('quran.audioError')
      : athanSound === 'silent'
      ? t('athanScreen.silentDescription')
      : athanSound === 'beep'
        ? t('athanScreen.systemSoundDescription')
        : params.notificationId && params.notificationSound === 'makkah'
          ? t('athanScreen.notificationSoundPlaying')
        : status.playing
          ? t('athanScreen.playing')
          : status.isLoaded
            ? t('athanScreen.ready')
            : t('athanScreen.loading');

  return (
    <LinearGradient
      colors={['#071B16', theme.colors.headerPrimary, '#0B211A']}
      style={styles.container}
    >
      <StatusBar style="light" />
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.brandRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <View style={styles.brandMark}>
              <Text style={styles.brandCrescent}>☾</Text>
            </View>
            <Text style={styles.brandName}>{t('athanScreen.brand')}</Text>
          </View>

          <View style={styles.hero}>
            <View style={styles.heroHalo}>
              <View style={styles.heroIcon}>
                <Svg width={34} height={34} viewBox="0 0 24 24" fill="none">
                  <Path
                    d="M4 10v4h3l5 4V6l-5 4H4Zm11-2a5 5 0 0 1 0 8m2-11a9 9 0 0 1 0 14"
                    stroke="#F0D28A"
                    strokeWidth={1.7}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </Svg>
              </View>
            </View>
            <Text style={styles.kicker}>{t('athanScreen.timeFor')}</Text>
            <Text style={styles.prayerName}>{prayerName}</Text>
            <Text style={styles.time}>{time}</Text>
          </View>

          <View style={styles.soundSection}>
            <View style={[styles.sectionHeading, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              <Text style={styles.sectionTitle}>{t('athanScreen.chooseSound')}</Text>
              <Text style={styles.sectionCaption}>{t('athanScreen.saved')}</Text>
            </View>

            <View style={styles.soundGrid}>
              {SOUND_OPTIONS.map((sound) => {
                const selected = athanSound === sound;
                return (
                  <Pressable
                    key={sound}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: selected }}
                    onPress={() => handleSelectSound(sound)}
                    style={[
                      styles.soundOption,
                      { flexDirection: isRTL ? 'row-reverse' : 'row' },
                      selected && styles.soundOptionSelected,
                    ]}
                  >
                    <View style={styles.soundOptionText}>
                      <Text style={styles.soundName}>
                        {t(`settings.soundNames.${sound}`)}
                      </Text>
                      <Text style={styles.soundDescription}>
                        {t(`athanScreen.soundDescriptions.${sound}`)}
                      </Text>
                    </View>
                    <View style={[styles.radio, selected && styles.radioSelected]}>
                      {selected ? <View style={styles.radioDot} /> : null}
                    </View>
                  </Pressable>
                );
              })}
            </View>

            <View style={[styles.statusRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              {audioSource && !status.isLoaded ? (
                <ActivityIndicator size="small" color="#F0D28A" />
              ) : (
                <View
                  style={[
                    styles.statusDot,
                    status.playing && styles.statusDotActive,
                  ]}
                />
              )}
              <Text style={styles.statusText}>{soundMessage}</Text>
              {audioSource ? (
                <Pressable
                  accessibilityRole="button"
                  disabled={!status.isLoaded}
                  onPress={handlePreview}
                  style={styles.previewButton}
                >
                  <Text style={styles.previewText}>
                    {status.playing ? t('athanScreen.pausePreview') : t('athanScreen.preview')}
                  </Text>
                </Pressable>
              ) : null}
            </View>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('athanScreen.stop')}
            onPress={() => void handleDismiss()}
            style={styles.stopButton}
          >
            <Text style={styles.stopText}>{t('athanScreen.stop')}</Text>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safe: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: tokens.spacing[20],
    paddingTop: tokens.spacing[16],
    paddingBottom: tokens.spacing[20],
    gap: tokens.spacing[24],
  },
  brandRow: {
    alignItems: 'center',
    gap: tokens.spacing[10],
  },
  brandMark: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(240,210,138,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(240,210,138,0.3)',
  },
  brandCrescent: {
    fontSize: 24,
    color: '#F0D28A',
    lineHeight: 30,
  },
  brandName: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.72)',
    fontFamily: 'Cairo_600SemiBold',
  },
  hero: {
    alignItems: 'center',
    paddingTop: tokens.spacing[8],
  },
  heroHalo: {
    width: 104,
    height: 104,
    borderRadius: 52,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(240,210,138,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(240,210,138,0.2)',
    marginBottom: tokens.spacing[20],
  },
  heroIcon: {
    width: 76,
    height: 76,
    borderRadius: 38,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(240,210,138,0.13)',
  },
  kicker: {
    fontSize: 17,
    color: 'rgba(255,255,255,0.7)',
    fontFamily: 'Cairo_400Regular',
  },
  prayerName: {
    marginTop: tokens.spacing[4],
    fontSize: 46,
    lineHeight: 66,
    color: '#FFFFFF',
    fontFamily: 'Cairo_700Bold',
    textAlign: 'center',
  },
  time: {
    marginTop: tokens.spacing[4],
    fontSize: 20,
    color: '#F0D28A',
    fontFamily: 'Cairo_600SemiBold',
  },
  soundSection: {
    gap: tokens.spacing[12],
  },
  sectionHeading: {
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontSize: 16,
    color: '#FFFFFF',
    fontFamily: 'Cairo_700Bold',
  },
  sectionCaption: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.55)',
    fontFamily: 'Cairo_400Regular',
  },
  soundGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: tokens.spacing[8],
  },
  soundOption: {
    width: '48%',
    minHeight: 68,
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: tokens.spacing[8],
    paddingHorizontal: tokens.spacing[12],
    paddingVertical: tokens.spacing[10],
    borderRadius: tokens.radii.medium,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  soundOptionSelected: {
    borderColor: '#D6B25E',
    backgroundColor: 'rgba(214,178,94,0.14)',
  },
  soundOptionText: {
    flex: 1,
    alignItems: 'flex-start',
  },
  soundName: {
    fontSize: 14,
    color: '#FFFFFF',
    fontFamily: 'Cairo_600SemiBold',
  },
  soundDescription: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.58)',
    fontFamily: 'Cairo_400Regular',
  },
  radio: {
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.5)',
  },
  radioSelected: {
    borderColor: '#F0D28A',
  },
  radioDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#F0D28A',
  },
  statusRow: {
    minHeight: tokens.sizes.touchTarget,
    alignItems: 'center',
    gap: tokens.spacing[8],
    paddingHorizontal: tokens.spacing[12],
    borderRadius: tokens.radii.medium,
    backgroundColor: 'rgba(0,0,0,0.16)',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#A8B5AF',
  },
  statusDotActive: {
    backgroundColor: '#6BE0A8',
  },
  statusText: {
    flex: 1,
    fontSize: 12,
    color: 'rgba(255,255,255,0.76)',
    fontFamily: 'Cairo_400Regular',
  },
  previewButton: {
    minHeight: 34,
    justifyContent: 'center',
    paddingHorizontal: tokens.spacing[10],
    borderRadius: tokens.radii.pill,
    backgroundColor: 'rgba(240,210,138,0.16)',
  },
  previewText: {
    fontSize: 12,
    color: '#F0D28A',
    fontFamily: 'Cairo_600SemiBold',
  },
  stopButton: {
    minHeight: tokens.sizes.buttonHeight,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: tokens.radii.button,
    backgroundColor: '#D6B25E',
    paddingHorizontal: tokens.spacing[20],
  },
  stopText: {
    fontSize: 16,
    color: '#17251F',
    fontFamily: 'Cairo_700Bold',
  },
});
