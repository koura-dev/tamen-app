import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  Alert,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { useTranslation } from 'react-i18next';

import { LocationPermissionCard } from '../../src/components/LocationPermissionCard';
import { PinIcon } from '../../src/components/PrayerIcon';
import { PrayerRow } from '../../src/components/PrayerRow';
import { IslamicHeaderBackground } from '../../src/components/IslamicHeaderBackground';
import { formatLongDate, formatNumber, formatTime } from '../../src/format';
import { useResponsiveLayout } from '../../src/hooks/useResponsiveLayout';
import { dateOffset } from '../../src/prayer/calculation';
import { getHijriDate } from '../../src/prayer/hijri';
import { usePrayerProgress } from '../../src/prayer/usePrayerProgress';
import { usePrayerTimes } from '../../src/prayer/usePrayerTimes';
import type { PrayerKey } from '../../src/prayer/calculation';
import { useSettingsStore } from '../../src/settings/store';
import { useTheme } from '../../src/theme/useTheme';
import { tokens } from '../../src/theme/tokens';

const PRAYER_KEYS: PrayerKey[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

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

export default function PrayerScreen() {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { theme } = useTheme();

  const lang = useSettingsStore((state) => state.lang);
  const hijriAdjust = useSettingsStore((state) => state.hijriAdjust);
  const notificationsEnabled = useSettingsStore((state) => state.notificationsEnabled);
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [pendingPrayer, setPendingPrayer] = useState<PrayerKey | null>(null);
  const prayer = usePrayerTimes(selectedDate);
  const prayerProgress = usePrayerProgress(selectedDate);
  const isRTL = lang === 'ar';
  const hijri = getHijriDate(selectedDate, lang, hijriAdjust);
  const hijriLine = `${formatNumber(hijri.day, lang)} ${hijri.monthName} ${formatNumber(hijri.year, lang)}`;

  useFocusEffect(
    useCallback(() => {
      void prayerProgress.refresh();
    }, [prayerProgress.refresh]),
  );

  const moveDay = (offset: number) => setSelectedDate((current) => dateOffset(current, offset));
  const setAthan = async (key: PrayerKey, enabled: boolean): Promise<boolean> => {
    setPendingPrayer(key);
    try {
      const saved = await prayer.setAthanEnabled(key, enabled);
      if (!saved) {
        Alert.alert(t('prayer.athan'), t('prayer.notificationPermissionMessage'), [
          {
            text: t('settings.title'),
            onPress: () => {
              void Linking.openSettings().catch((error: unknown) =>
                console.error('Unable to open notification settings.', error),
              );
            },
          },
        ]);
        return false;
      }
      return true;
    } catch (error: unknown) {
      console.error('Unable to update prayer notification.', error);
      Alert.alert(t('errors.title'), t('prayer.notificationScheduleError'));
      return false;
    } finally {
      setPendingPrayer(null);
    }
  };

  const bodyBgColor = theme.dark ? theme.colors.background : '#F7F4EB';
  const { isDesktop, contentMaxWidth } = useResponsiveLayout();

  const progressCard = (
    <View style={styles.progressCard}>
      <View style={[styles.progressHeader, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
        <Text style={styles.progressTitle}>
          {t('prayer.prayedToday')}
        </Text>
        <Text style={styles.progressCount}>
          {t('prayer.prayedOf', {
            done: formatNumber(prayerProgress.completedCount, lang),
            total: formatNumber(5, lang),
          })}
        </Text>
      </View>
      <View style={[styles.segmentsRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
        {PRAYER_KEYS.map((key) => {
          const isComplete = prayerProgress.completed[key];
          return (
            <View
              key={key}
              accessible
              accessibilityLabel={`${t(`prayerNames.${key}`)} ${
                isComplete ? t('prayer.progressDone') : t('prayer.progressPending')
              }`}
              style={styles.segmentBar}
            >
              {isComplete ? <View style={styles.segmentFill} /> : null}
            </View>
          );
        })}
      </View>
    </View>
  );

  const timesCard = (
    <View style={[styles.timesCard, { backgroundColor: theme.dark ? theme.colors.surface : '#FFFFFF' }]}>
      <View style={[styles.tableHeader, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
        <View style={styles.headerIconSlot} />
        <Text
          numberOfLines={1}
          style={[
            styles.headerPrayer,
            { color: theme.colors.muted, textAlign: isRTL ? 'right' : 'left' },
          ]}
        >
          {t('prayer.prayer')}
        </Text>
        <Text style={[styles.headerTime, { color: theme.colors.muted }]}>
          {t('prayer.time')}
        </Text>
        <Text style={[styles.headerToggle, { color: theme.colors.muted }]}>
          {t('prayer.athan')}
        </Text>
      </View>
      {prayer.prayers.map((item, index) => {
        const isNext = item.key === prayer.nextPrayer;
        const preferences = prayer.preferences;
        return (
          <PrayerRow
            key={item.key}
            prayer={item.key}
            name={t(`prayerNames.${item.key}`)}
            time={formatTime(item.time, lang)}
            nextLabel={
              isNext
                ? t('prayer.nextInShort', {
                    time: t('prayer.timeInShort', {
                      hours: formatNumber(
                        Math.floor(prayer.msUntilNext / tokens.time.millisecondsPerMinute / 60),
                        lang,
                      ),
                      minutes: formatNumber(
                        Math.floor(prayer.msUntilNext / tokens.time.millisecondsPerMinute) % 60,
                        lang,
                        2,
                      ),
                    }),
                  })
                : undefined
            }
            statusOnLabel={t('prayer.athanEnabled')}
            statusOffLabel={t('prayer.athanDisabled')}
            past={item.time.getTime() < Date.now()}
            enabled={notificationsEnabled && Boolean(preferences?.[item.key])}
            disabled={!notificationsEnabled || !preferences || pendingPrayer !== null}
            onToggle={(value) => setAthan(item.key, value)}
            themeColors={theme.colors}
            isRTL={isRTL}
            athanLabel={t('prayer.athan')}
            last={index === prayer.prayers.length - 1}
          />
        );
      })}
    </View>
  );

  return (
    <View style={[styles.safeArea, { backgroundColor: bodyBgColor }]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Top Header */}
        <View style={[styles.headerContainer, { paddingTop: isDesktop ? 20 : Math.max(insets.top, 16) }]}>
          <IslamicHeaderBackground colors={theme.colors} dark={theme.dark} />
          <GoldenLantern />

          <View style={[styles.headerInner, { maxWidth: contentMaxWidth }]}>
            <View style={[styles.headerRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              <Text style={styles.title}>{t('prayer.title')}</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={prayer.locationName ?? t('home.currentLocation')}
                onPress={() => void prayer.requestLocationPermission()}
                style={[styles.locationPill, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}
              >
                <PinIcon color="#D4AF37" size={15} />
                <Text numberOfLines={1} style={styles.locationPillText}>
                  {prayer.locationName ?? t('home.currentLocation')}
                </Text>
              </Pressable>
            </View>

            {/* Date Switcher */}
            <View style={[styles.dateCard, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('accessibility.previousDay')}
                onPress={() => moveDay(-1)}
                style={styles.dateButton}
              >
                <Chevron rtl={isRTL} previous color="#D4AF37" />
              </Pressable>
              <View style={styles.dateText}>
                <Text style={styles.longDate}>
                  {formatLongDate(selectedDate, lang)}
                </Text>
                <Text style={styles.caption}>{hijriLine}</Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('accessibility.nextDay')}
                onPress={() => moveDay(1)}
                style={styles.dateButton}
              >
                <Chevron rtl={isRTL} color="#D4AF37" />
              </Pressable>
            </View>
          </View>

          <HeaderCurveDivider backgroundColor={bodyBgColor} />
        </View>

        <View style={[styles.bodyInner, { maxWidth: contentMaxWidth }]}>
          {/* Location permission card if needed */}
          {prayer.permission !== 'granted' || !prayer.location ? (
            <View style={styles.cardWrapper}>
              <LocationPermissionCard
                text={t('prayer.allowLocation')}
                buttonLabel={t('prayer.allowLocationButton')}
                onPress={() => void prayer.requestLocationPermission()}
                themeColors={theme.colors}
              />
            </View>
          ) : null}

          {isDesktop ? (
            <View style={[styles.desktopColumns, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              <View style={styles.desktopTimesCol}>{timesCard}</View>
              <View style={styles.desktopSideCol}>
                {progressCard}
                {prayer.sunrise ? (
                  <Text style={[styles.locationCaption, { color: theme.colors.muted }]}>
                    {t('prayer.sunrise')} {formatTime(prayer.sunrise, lang)} · {t('prayer.locationHint')}
                  </Text>
                ) : null}
              </View>
            </View>
          ) : (
            <>
              <View style={styles.cardWrapper}>{progressCard}</View>
              <View style={styles.cardWrapper}>{timesCard}</View>
              {prayer.sunrise ? (
                <Text style={[styles.locationCaption, { color: theme.colors.muted }]}>
                  {t('prayer.sunrise')} {formatTime(prayer.sunrise, lang)} · {t('prayer.locationHint')}
                </Text>
              ) : null}
            </>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

function Chevron({
  rtl,
  previous = false,
  color,
}: {
  rtl: boolean;
  previous?: boolean;
  color: string;
}) {
  const pointsLeft = previous !== rtl;
  return (
    <Svg
      width={24}
      height={24}
      viewBox="0 0 24 24"
      style={{ transform: [{ scaleX: pointsLeft ? 1 : -1 }] }}
      accessible={false}
    >
      <Path
        d="m14 5-7 7 7 7"
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  content: {
    paddingBottom: tokens.spacing[32],
  },
  headerContainer: {
    backgroundColor: '#0C4538',
    paddingBottom: 20,
    position: 'relative',
    overflow: 'hidden',
  },
  headerInner: {
    width: '100%',
    alignSelf: 'center',
  },
  bodyInner: {
    width: '100%',
    alignSelf: 'center',
  },
  desktopColumns: {
    paddingHorizontal: 20,
    marginTop: 20,
    gap: 20,
    alignItems: 'flex-start',
  },
  desktopTimesCol: {
    flex: 1.4,
    minWidth: 0,
  },
  desktopSideCol: {
    flex: 1,
    minWidth: 0,
  },
  lanternContainer: {
    position: 'absolute',
    top: 0,
    left: 16,
    zIndex: 2,
  },
  headerRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginTop: 8,
    marginBottom: 14,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#FFFFFF',
    fontFamily: tokens.typography.title.fontFamily,
  },
  locationPill: {
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.4)',
  },
  locationPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#D4AF37',
  },
  dateCard: {
    marginHorizontal: 20,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.25)',
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.3)',
    alignItems: 'center',
  },
  dateButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
  },
  dateText: {
    flex: 1,
    alignItems: 'center',
  },
  longDate: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  caption: {
    marginTop: 2,
    fontSize: 12,
    color: '#D4AF37',
  },
  curveContainer: {
    position: 'absolute',
    bottom: -1,
    left: 0,
    right: 0,
  },
  cardWrapper: {
    paddingHorizontal: 16,
    marginTop: 16,
  },
  progressCard: {
    backgroundColor: '#0C4538',
    borderRadius: 24,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.4)',
    elevation: 4,
  },
  progressHeader: {
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  progressTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  progressCount: {
    fontSize: 13,
    color: '#D4AF37',
    fontWeight: '600',
  },
  segmentsRow: {
    gap: 8,
  },
  segmentBar: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    overflow: 'hidden',
  },
  segmentFill: {
    width: '100%',
    height: '100%',
    backgroundColor: '#D4AF37',
  },
  timesCard: {
    borderRadius: 24,
    padding: 12,
    borderWidth: 1,
    borderColor: '#EFE8DA',
    elevation: 3,
  },
  tableHeader: {
    minHeight: 40,
    paddingHorizontal: 8,
    alignItems: 'center',
    gap: 8,
  },
  headerIconSlot: {
    width: 36,
  },
  headerPrayer: {
    flex: 1,
    minWidth: 0,
    fontSize: 13,
    fontWeight: '700',
  },
  headerTime: {
    width: 84,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
  headerToggle: {
    width: 48,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
  locationCaption: {
    marginTop: 20,
    fontSize: 12,
    textAlign: 'center',
  },
});
