import * as Location from '../src/hooks/useLocation';
import { Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';
import { LocationPermissionCard } from '../src/components/LocationPermissionCard';
import { IslamicHeaderBackground } from '../src/components/IslamicHeaderBackground';
import { formatDegrees, formatKm } from '../src/format';
import { useResponsiveLayout } from '../src/hooks/useResponsiveLayout';
import { useDeviceLocation } from '../src/location/useDeviceLocation';
import {
  angularDifference,
  calculateQiblaBearing,
  distanceToKaabaKm,
  normalizeDegrees,
} from '../src/qibla/geometry';
import { useSettingsStore } from '../src/settings/store';
import { tokens } from '../src/theme/tokens';
import { useTheme } from '../src/theme/useTheme';

const CARDINAL_KEYS = [
  'north',
  'northEast',
  'east',
  'southEast',
  'south',
  'southWest',
  'west',
  'northWest',
] as const;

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

function getDirectionLabel(bearing: number, isArabic: boolean): string {
  const index = Math.round(normalizeDegrees(bearing) / 45) % 8;
  const key = CARDINAL_KEYS[index];
  if (!isArabic) {
    const map: Record<(typeof CARDINAL_KEYS)[number], string> = {
      north: 'N',
      northEast: 'NE',
      east: 'E',
      southEast: 'SE',
      south: 'S',
      southWest: 'SW',
      west: 'W',
      northWest: 'NW',
    };
    return map[key];
  }
  const arMap: Record<(typeof CARDINAL_KEYS)[number], string> = {
    north: 'شمال',
    northEast: 'شمال شرق',
    east: 'شرق',
    southEast: 'جنوب شرق',
    south: 'جنوب',
    southWest: 'جنوب غرب',
    west: 'غرب',
    northWest: 'شمال غرب',
  };
  return arMap[key];
}

export default function QiblaScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { theme } = useTheme();
  const lang = useSettingsStore((state) => state.lang);
  const isRTL = lang === 'ar';
  const location = useDeviceLocation();
  const [heading, setHeading] = useState<number | null>(null);
  const [headingAccuracy, setHeadingAccuracy] = useState<number | null>(null);
  const [headingLoading, setHeadingLoading] = useState(false);
  const [headingError, setHeadingError] = useState(false);
  const [headingRetryKey, setHeadingRetryKey] = useState(0);
  const isWeb = Platform.OS === 'web';

  const bearing = location.coordinates
    ? calculateQiblaBearing(location.coordinates.latitude, location.coordinates.longitude)
    : null;
  const distance = location.coordinates
    ? distanceToKaabaKm(location.coordinates.latitude, location.coordinates.longitude)
    : null;
  const relativeBearing =
    bearing !== null && heading !== null ? bearing - heading : bearing ?? 0;
  const aligned =
    bearing !== null &&
    heading !== null &&
    angularDifference(bearing, heading) <= tokens.geometry.qiblaAlignedDegrees;

  useEffect(() => {
    // On web, compass/heading is not reliably supported
    if (isWeb) {
      setHeading(null);
      setHeadingAccuracy(null);
      setHeadingLoading(false);
      setHeadingError(true);
      return;
    }

    if (location.permission !== 'granted') {
      setHeading(null);
      setHeadingAccuracy(null);
      setHeadingLoading(false);
      return;
    }
    let active = true;
    let hasHeading = false;
    let subscription: Location.LocationSubscription | null = null;
    setHeading(null);
    setHeadingAccuracy(null);
    setHeadingError(false);
    setHeadingLoading(true);
    const headingTimeout = setTimeout(() => {
      if (active && !hasHeading) {
        setHeadingLoading(false);
        setHeadingError(true);
      }
    }, 5000);
    void Location.watchHeadingAsync(
      (result) => {
        if (!active) {
          return;
        }
        const selectedHeading = result.trueHeading >= 0 ? result.trueHeading : result.magHeading;
        if (selectedHeading < 0 || !Number.isFinite(selectedHeading)) {
          setHeading(null);
          setHeadingLoading(false);
          setHeadingError(true);
          return;
        }
        hasHeading = true;
        clearTimeout(headingTimeout);
        setHeading(selectedHeading);
        setHeadingAccuracy(result.accuracy >= 0 ? result.accuracy : null);
        setHeadingLoading(false);
        setHeadingError(false);
      },
    )
      .then((sub) => {
        if (active) {
          subscription = sub;
        } else {
          sub.remove();
        }
      })
      .catch((error: unknown) => {
        if (!active) {
          return;
        }
        console.error('Unable to watch heading.', error);
        clearTimeout(headingTimeout);
        setHeading(null);
        setHeadingAccuracy(null);
        setHeadingLoading(false);
        setHeadingError(true);
      });

    return () => {
      active = false;
      clearTimeout(headingTimeout);
      subscription?.remove();
    };
  }, [location.permission, headingRetryKey, isWeb]);

  const compassSize = 300;
  const center = compassSize / 2;
  const outerRadius = 145;
  const tickInner = 135;
  const tickCount = 36;
  const bodyBgColor = theme.dark ? theme.colors.background : '#F7F4EB';
  const { isDesktop, contentMaxWidth } = useResponsiveLayout();

  return (
    <View style={[styles.screen, { backgroundColor: bodyBgColor }]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Top Header */}
        <View style={[styles.headerContainer, { paddingTop: isDesktop ? 20 : Math.max(insets.top, 16) }]}>
          <IslamicHeaderBackground colors={theme.colors} dark={theme.dark} />
          <GoldenLantern />

          <View style={[styles.headerRow, { maxWidth: contentMaxWidth, flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('accessibility.back')}
              onPress={() => router.back()}
              style={styles.backBtn}
            >
              <Text style={styles.backText}>{isRTL ? '›' : '‹'}</Text>
            </Pressable>

            <Text style={styles.headerTitle}>{t('qibla.title')}</Text>
            <View style={{ width: 40 }} />
          </View>

          <HeaderCurveDivider backgroundColor={bodyBgColor} />
        </View>

        {/* Permission / Loading Card */}
        {location.permission !== 'granted' || !location.coordinates ? (
          <View style={[styles.cardWrapper, { maxWidth: contentMaxWidth }]}>
            <LocationPermissionCard
              text={t('prayer.allowLocation')}
              buttonLabel={t('prayer.allowLocationButton')}
              onPress={() => void location.requestPermission()}
              themeColors={theme.colors}
            />
          </View>
        ) : null}

        {location.permission === 'granted' && location.refreshing && !location.coordinates ? (
          <View style={[styles.cardWrapper, { maxWidth: contentMaxWidth }]}>
            <View style={[styles.statusCard, { backgroundColor: theme.colors.surface }]}>
              <ActivityIndicator color={theme.colors.primary} />
              <Text style={[styles.tip, { color: theme.colors.muted }]}>
                {t('qibla.locationLoading')}
              </Text>
            </View>
          </View>
        ) : null}

        {bearing !== null ? (
          <View
            style={[
              styles.compassArea,
              { maxWidth: contentMaxWidth },
              isDesktop && {
                flexDirection: isRTL ? 'row-reverse' : 'row',
                alignItems: 'center',
                justifyContent: 'center',
              },
            ]}
          >
            {/* Compass Dial Card */}
            <View
              style={[
                styles.compassCard,
                isDesktop && styles.compassCardDesktop,
                {
                  backgroundColor: theme.dark ? theme.colors.surface : '#FFFFFF',
                  borderColor: aligned ? '#D4AF37' : '#EFE8DA',
                },
              ]}
            >
              <View style={styles.compassWrap}>
                <Svg width={compassSize} height={compassSize} viewBox={`0 0 ${compassSize} ${compassSize}`}>
                  {Array.from({ length: tickCount }, (_, i) => {
                    const angle = (i * 360) / tickCount;
                    const rad = ((angle - 90) * Math.PI) / 180;
                    const x1 = center + Math.cos(rad) * tickInner;
                    const y1 = center + Math.sin(rad) * tickInner;
                    const x2 = center + Math.cos(rad) * outerRadius;
                    const y2 = center + Math.sin(rad) * outerRadius;
                    return (
                      <Line
                        key={i}
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke={i % 6 === 0 ? '#D4AF37' : '#B0A898'}
                        strokeWidth={i % 6 === 0 ? 2.5 : 1.2}
                        strokeLinecap="round"
                      />
                    );
                  })}
                  <Circle cx={center} cy={center} r={126} fill={theme.dark ? theme.colors.background : '#F7F4EB'} />
                </Svg>

                <Text style={styles.cardinalTop}>{t('qibla.north')}</Text>
                <Text style={styles.cardinalRight}>{t('qibla.east')}</Text>
                <Text style={styles.cardinalBottom}>{t('qibla.south')}</Text>
                <Text style={styles.cardinalLeft}>{t('qibla.west')}</Text>

                {heading !== null ? (
                  <View
                    style={[
                      styles.needleLayer,
                      { transform: [{ rotate: `${relativeBearing}deg` }] },
                    ]}
                  >
                    <View style={styles.kaabaBadge}>
                      <KaabaIcon color="#FFFFFF" />
                    </View>
                    <View style={styles.needleStem} />
                  </View>
                ) : null}

                <View style={styles.centerDot} />
              </View>

              {aligned ? (
                <View style={styles.alignedBadge}>
                  <Text style={styles.alignedText}>
                    ✨ {t('qibla.aligned')}
                  </Text>
                </View>
              ) : null}
            </View>

            <View style={[styles.sideColumn, isDesktop && styles.sideColumnDesktop]}>
            {/* 2-Column Info Card */}
            <View
              style={[
                styles.infoCard,
                {
                  backgroundColor: theme.dark ? theme.colors.surface : '#FFFFFF',
                  flexDirection: isRTL ? 'row-reverse' : 'row',
                },
              ]}
            >
              <View style={styles.infoCol}>
                <Text style={styles.infoLabel}>{t('qibla.direction')}</Text>
                <Text style={[styles.infoValue, { color: theme.colors.text }]}>
                  {formatDegrees(bearing, lang)} {getDirectionLabel(bearing, isRTL)}
                </Text>
              </View>
              <View style={styles.infoDivider} />
              <View style={styles.infoCol}>
                <Text style={styles.infoLabel}>{t('qibla.distance')}</Text>
                <Text style={[styles.infoValue, { color: theme.colors.text }]}>
                  {distance !== null ? formatKm(distance, lang) : '—'}
                </Text>
              </View>
            </View>

            {/* Status & Tips */}
            <View style={styles.statusBlock}>
              {isWeb ? (
                <View style={styles.webCompassNotice}>
                  <Text style={[styles.tip, { color: theme.colors.muted }]}>
                    {t('qibla.compassNotSupportedWeb')}
                  </Text>
                </View>
              ) : headingLoading ? (
                <Text style={[styles.tip, { color: theme.colors.muted }]}>
                  {t('qibla.headingLoading')}
                </Text>
              ) : heading === null || headingError ? (
                <View style={styles.headingStatus}>
                  <Text style={[styles.tip, { color: theme.colors.muted }]}>
                    {t('qibla.noHeading')}
                  </Text>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={t('qibla.retry')}
                    onPress={() => setHeadingRetryKey((key) => key + 1)}
                    style={styles.retryBtn}
                  >
                    <Text style={styles.retryText}>{t('qibla.retry')}</Text>
                  </Pressable>
                </View>
              ) : headingAccuracy !== null ? (
                <Text style={[styles.tip, { color: theme.colors.muted }]}>
                  {t('qibla.headingAccuracy', {
                    degrees: formatDegrees(headingAccuracy, lang),
                  })}
                </Text>
              ) : null}
              <Text style={[styles.tip, { color: theme.colors.muted }]}>{t('qibla.tip')}</Text>
            </View>
            </View>
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

function KaabaIcon({ color }: { color: string }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" accessible={false}>
      <Rect x="4" y="4" width="16" height="16" rx="2" fill="#0C4538" stroke={color} strokeWidth={2} />
      <Line x1="4" y1="9" x2="20" y2="9" stroke="#D4AF37" strokeWidth={2} />
    </Svg>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingBottom: tokens.spacing[32] },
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
  curveContainer: {
    position: 'absolute',
    bottom: -1,
    left: 0,
    right: 0,
  },
  cardWrapper: {
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: 20,
    marginTop: 16,
  },
  statusCard: {
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    gap: 10,
  },
  compassArea: {
    width: '100%',
    alignSelf: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 16,
    gap: 20,
  },
  compassCard: {
    width: '100%',
    borderRadius: 24,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderBottomWidth: 3,
    elevation: 4,
  },
  compassCardDesktop: {
    flex: 1,
    maxWidth: 420,
  },
  sideColumn: {
    width: '100%',
    gap: 20,
    alignItems: 'center',
  },
  sideColumnDesktop: {
    flex: 1,
    maxWidth: 420,
  },
  compassWrap: {
    width: 300,
    height: 300,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  cardinalTop: {
    position: 'absolute',
    top: 18,
    fontSize: 14,
    fontWeight: '800',
    color: '#D4AF37',
  },
  cardinalRight: {
    position: 'absolute',
    right: 18,
    fontSize: 14,
    fontWeight: '700',
    color: '#0C4538',
  },
  cardinalBottom: {
    position: 'absolute',
    bottom: 18,
    fontSize: 14,
    fontWeight: '700',
    color: '#0C4538',
  },
  cardinalLeft: {
    position: 'absolute',
    left: 18,
    fontSize: 14,
    fontWeight: '700',
    color: '#0C4538',
  },
  needleLayer: {
    position: 'absolute',
    width: 300,
    height: 300,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kaabaBadge: {
    position: 'absolute',
    top: 36,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#0C4538',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#D4AF37',
    elevation: 5,
  },
  needleStem: {
    width: 4,
    height: 90,
    backgroundColor: '#D4AF37',
    borderRadius: 2,
    marginTop: -20,
  },
  centerDot: {
    position: 'absolute',
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#0C4538',
    borderWidth: 2,
    borderColor: '#D4AF37',
  },
  alignedBadge: {
    marginTop: 16,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#0C4538',
  },
  alignedText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#D4AF37',
  },
  infoCard: {
    width: '100%',
    borderRadius: 20,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'space-around',
    borderWidth: 1,
    borderColor: '#EFE8DA',
    elevation: 2,
  },
  infoCol: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  infoLabel: {
    fontSize: 12,
    color: '#808C88',
    fontWeight: '600',
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '700',
  },
  infoDivider: {
    width: 1,
    height: 32,
    backgroundColor: '#E2D8C3',
  },
  statusBlock: {
    alignItems: 'center',
    gap: 8,
  },
  tip: {
    fontSize: 12,
    textAlign: 'center',
  },
  headingStatus: {
    alignItems: 'center',
    gap: 8,
  },
  retryBtn: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 14,
    backgroundColor: '#0C4538',
  },
  webCompassNotice: {
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#FFF8E1',
    borderWidth: 1,
    borderColor: '#FFE082',
    marginBottom: 8,
  },
  retryText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
