import * as Notifications from '../../src/hooks/useNotifications';
import * as Updates from '../../src/hooks/useUpdates';
import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  I18nManager,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';
import { BellIcon } from '../../src/components/PrayerIcon';
import { Toggle } from '../../src/components/Toggle';
import { IslamicHeaderBackground } from '../../src/components/IslamicHeaderBackground';
import { useResponsiveLayout } from '../../src/hooks/useResponsiveLayout';
import i18n from '../../src/i18n';
import { usePrayerTimes } from '../../src/prayer/usePrayerTimes';
import {
  AppLanguage,
  AthanSound,
  CalculationMethodName,
  useSettingsStore,
} from '../../src/settings/store';
import { tokens } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/useTheme';

const METHODS: readonly CalculationMethodName[] = [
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
];

const SOUNDS: readonly AthanSound[] = ['makkah', 'madinah', 'beep', 'silent'];

function HeaderCurveDivider({ backgroundColor }: { backgroundColor: string }) {
  return (
    <View style={styles.curveContainer}>
      <Svg width="100%" height={24} viewBox="0 0 375 24" preserveAspectRatio="none">
        <Path d="M0,0 C120,24 255,24 375,0 L375,24 L0,24 Z" fill={backgroundColor} />
      </Svg>
    </View>
  );
}

export default function SettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { theme, preference, setMode } = useTheme();
  const lang = useSettingsStore((state) => state.lang);
  const setLang = useSettingsStore((state) => state.setLang);
  const method = useSettingsStore((state) => state.method);
  const setMethod = useSettingsStore((state) => state.setMethod);
  const madhab = useSettingsStore((state) => state.madhab);
  const setMadhab = useSettingsStore((state) => state.setMadhab);
  const hijriAdjust = useSettingsStore((state) => state.hijriAdjust);
  const setHijriAdjust = useSettingsStore((state) => state.setHijriAdjust);
  const notificationsEnabled = useSettingsStore((state) => state.notificationsEnabled);
  const athanSound = useSettingsStore((state) => state.athanSound);
  const setAthanSound = useSettingsStore((state) => state.setAthanSound);
  const vibration = useSettingsStore((state) => state.vibration);
  const setVibration = useSettingsStore((state) => state.setVibration);
  const showTransliteration = useSettingsStore((state) => state.showTransliteration);
  const setShowTransliteration = useSettingsStore((state) => state.setShowTransliteration);
  const showTranslation = useSettingsStore((state) => state.showTranslation);
  const setShowTranslation = useSettingsStore((state) => state.setShowTranslation);
  const azkarReminders = useSettingsStore((state) => state.azkarReminders);
  const setAzkarReminders = useSettingsStore((state) => state.setAzkarReminders);
  const keepScreenOnReading = useSettingsStore((state) => state.keepScreenOnReading);
  const setKeepScreenOnReading = useSettingsStore((state) => state.setKeepScreenOnReading);

  const [permissionBusy, setPermissionBusy] = useState(false);
  const [activeSheet, setActiveSheet] = useState<'method' | 'sound' | 'developer' | null>(null);
  const prayer = usePrayerTimes();
  const isRTL = lang === 'ar';

  const changeLanguage = async (next: AppLanguage) => {
    setLang(next);
    await i18n.changeLanguage(next);
    const shouldBeRTL = next === 'ar';
    I18nManager.allowRTL(shouldBeRTL);
    I18nManager.forceRTL(shouldBeRTL);
    if (I18nManager.isRTL !== shouldBeRTL) {
      if (Updates.isEnabled && !__DEV__) {
        await Updates.reloadAsync();
      } else {
        Alert.alert(t('settings.languageReload'));
      }
    }
  };

  const changeNotifications = async (enabled: boolean) => {
    setPermissionBusy(true);
    try {
      const saved = await prayer.setNotificationsEnabled(enabled);
      if (!saved) {
        Alert.alert(t('errors.title'), t('settings.blockedPermission'), [
          { text: t('settings.cancel', { defaultValue: 'إلغاء' }), style: 'cancel' },
          {
            text: t('settings.openSettings', { defaultValue: 'فتح الإعدادات' }),
            onPress: () => void Linking.openSettings(),
          },
        ]);
      }
    } catch (error: unknown) {
      console.error('Unable to update prayer notifications.', error);
    } finally {
      setPermissionBusy(false);
    }
  };

  const changeAzkarReminders = async (enabled: boolean) => {
    setPermissionBusy(true);
    try {
      if (!enabled) {
        setAzkarReminders(false);
        return;
      }
      const permissions = await Notifications.getPermissionsAsync();
      let granted = permissions.granted;
      if (!granted && permissions.canAskAgain) {
        const requested = await Notifications.requestPermissionsAsync();
        granted = requested.granted;
      }

      if (!granted) {
        Alert.alert(t('errors.title'), t('settings.reminderPermissionDenied'), [
          { text: t('settings.cancel', { defaultValue: 'إلغاء' }), style: 'cancel' },
          {
            text: t('settings.openSettings', { defaultValue: 'فتح الإعدادات' }),
            onPress: () => void Linking.openSettings(),
          },
        ]);
        return;
      }

      setAzkarReminders(true);
    } catch (error: unknown) {
      setAzkarReminders(false);
      console.error('Unable to enable azkar reminders.', error);
      Alert.alert(t('errors.title'), t('settings.blockedPermission'), [
        { text: t('settings.cancel', { defaultValue: 'إلغاء' }), style: 'cancel' },
        {
          text: t('settings.openSettings', { defaultValue: 'فتح الإعدادات' }),
          onPress: () => void Linking.openSettings(),
        },
      ]);
    } finally {
      setPermissionBusy(false);
    }
  };

  const bodyBgColor = theme.dark ? theme.colors.background : '#F7F4EB';
  const { isDesktop, readingMaxWidth } = useResponsiveLayout();

  return (
    <View style={[styles.screen, { backgroundColor: bodyBgColor }]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Top Header Container */}
        <View style={[styles.headerContainer, { paddingTop: isDesktop ? 20 : Math.max(insets.top, 16) }]}>
          <IslamicHeaderBackground colors={theme.colors} dark={theme.dark} />

          <View style={[styles.headerContent, { maxWidth: readingMaxWidth }]}>
            <Text style={styles.headerTitle}>{t('settings.title')}</Text>
          </View>

          <HeaderCurveDivider backgroundColor={bodyBgColor} />
        </View>

        <View style={[styles.sectionsContainer, { maxWidth: readingMaxWidth }]}>
          {/* Section 1: Appearance & Language */}
          <Text style={[styles.sectionHeader, { color: theme.colors.muted, textAlign: isRTL ? 'right' : 'left' }]}>
            {isRTL ? `${t('settings.language')} و ${t('settings.theme')}` : `${t('settings.language')} & ${t('settings.theme')}`}
          </Text>
          <View style={[styles.groupedCard, { backgroundColor: theme.dark ? theme.colors.surface : '#FFFFFF' }]}>
            <View style={[styles.groupRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              <View style={styles.rowIconBox}>
                <GlobeIcon color="#D4AF37" />
              </View>
              <View style={[styles.rowTextWrap, { alignItems: isRTL ? 'flex-end' : 'flex-start' }]}>
                <Text style={[styles.rowTitle, { color: theme.colors.text }]}>
                  {t('settings.language')}
                </Text>
                <Text style={[styles.rowSub, { color: theme.colors.muted }]}>
                  {lang === 'ar' ? 'العربية' : 'English'}
                </Text>
              </View>
              <View style={{ width: 140 }}>
                <SegmentedPicker
                  options={[
                    { label: 'العربية', value: 'ar' as const },
                    { label: 'English', value: 'en' as const },
                  ]}
                  selected={lang}
                  onSelect={(value) => void changeLanguage(value)}
                  themeColors={theme.colors}
                  isRTL={isRTL}
                />
              </View>
            </View>

            <View style={[styles.divider, { backgroundColor: theme.colors.line }]} />

            <View style={[styles.groupRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              <View style={styles.rowIconBox}>
                <MoonIcon color="#D4AF37" />
              </View>
              <View style={[styles.rowTextWrap, { alignItems: isRTL ? 'flex-end' : 'flex-start' }]}>
                <Text style={[styles.rowTitle, { color: theme.colors.text }]}>
                  {t('settings.theme')}
                </Text>
                <Text style={[styles.rowSub, { color: theme.colors.muted }]}>
                  {preference === 'system' ? t('settings.system') : preference === 'light' ? t('settings.light') : t('settings.dark')}
                </Text>
              </View>
              <View style={{ width: 160 }}>
                <SegmentedPicker
                  options={[
                    { label: t('settings.system'), value: 'system' as const },
                    { label: t('settings.light'), value: 'light' as const },
                    { label: t('settings.dark'), value: 'dark' as const },
                  ]}
                  selected={preference}
                  onSelect={setMode}
                  themeColors={theme.colors}
                  isRTL={isRTL}
                />
              </View>
            </View>
          </View>

          {/* Section 2: Prayer & Athan Settings */}
          <Text style={[styles.sectionHeader, { color: theme.colors.muted, textAlign: isRTL ? 'right' : 'left' }]}>
            {t('settings.prayer')}
          </Text>
          <View style={[styles.groupedCard, { backgroundColor: theme.dark ? theme.colors.surface : '#FFFFFF' }]}>
            <Pressable
              accessibilityRole="button"
              onPress={() => setActiveSheet('method')}
              style={[styles.groupRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}
            >
              <View style={styles.rowIconBox}>
                <CalcIcon color="#D4AF37" />
              </View>
              <View style={[styles.rowTextWrap, { alignItems: isRTL ? 'flex-end' : 'flex-start' }]}>
                <Text style={[styles.rowTitle, { color: theme.colors.text }]}>
                  {t('settings.calculationMethod')}
                </Text>
                <Text style={[styles.rowSub, { color: theme.colors.muted }]} numberOfLines={1}>
                  {t(`settings.methodNames.${method}`)}
                </Text>
              </View>
              <Text style={[styles.chevron, { color: theme.colors.muted }]}>
                {isRTL ? '‹' : '›'}
              </Text>
            </Pressable>

            <View style={[styles.divider, { backgroundColor: theme.colors.line }]} />

            <SettingToggleRow
              icon={<BellIcon color="#D4AF37" size={20} />}
              title={t('settings.prayerNotifications')}
              value={notificationsEnabled}
              onChange={(v) => void changeNotifications(v)}
              themeColors={theme.colors}
              isRTL={isRTL}
              disabled={permissionBusy}
            />

            <View style={[styles.divider, { backgroundColor: theme.colors.line }]} />

            <Pressable
              accessibilityRole="button"
              onPress={() => setActiveSheet('sound')}
              style={[styles.groupRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}
            >
              <View style={styles.rowIconBox}>
                <SpeakerIcon color="#D4AF37" />
              </View>
              <View style={[styles.rowTextWrap, { alignItems: isRTL ? 'flex-end' : 'flex-start' }]}>
                <Text style={[styles.rowTitle, { color: theme.colors.text }]}>
                  {t('settings.athanSound')}
                </Text>
                <Text style={[styles.rowSub, { color: theme.colors.muted }]}>
                  {t(`settings.soundNames.${athanSound}`)}
                </Text>
              </View>
              <Text style={[styles.chevron, { color: theme.colors.muted }]}>
                {isRTL ? '‹' : '›'}
              </Text>
            </Pressable>

            <View style={[styles.divider, { backgroundColor: theme.colors.line }]} />

            <SettingToggleRow
              icon={<VibrationIcon color="#D4AF37" />}
              title={t('settings.vibration')}
              value={vibration}
              onChange={setVibration}
              themeColors={theme.colors}
              isRTL={isRTL}
            />
          </View>

          {/* Section 3: Quran Reading & Display */}
          <Text style={[styles.sectionHeader, { color: theme.colors.muted, textAlign: isRTL ? 'right' : 'left' }]}>
            {t('settings.quranReading')}
          </Text>
          <View style={[styles.groupedCard, { backgroundColor: theme.dark ? theme.colors.surface : '#FFFFFF' }]}>
            <SettingToggleRow
              icon={<BookIcon color="#D4AF37" />}
              title={t('settings.showTransliteration')}
              value={showTransliteration}
              onChange={setShowTransliteration}
              themeColors={theme.colors}
              isRTL={isRTL}
            />

            <View style={[styles.divider, { backgroundColor: theme.colors.line }]} />

            <SettingToggleRow
              icon={<BookIcon color="#D4AF37" />}
              title={t('settings.showTranslation')}
              value={showTranslation}
              onChange={setShowTranslation}
              themeColors={theme.colors}
              isRTL={isRTL}
            />

            <View style={[styles.divider, { backgroundColor: theme.colors.line }]} />

            <SettingToggleRow
              icon={<MoonIcon color="#D4AF37" />}
              title={t('settings.keepScreenOnReading')}
              value={keepScreenOnReading}
              onChange={setKeepScreenOnReading}
              themeColors={theme.colors}
              isRTL={isRTL}
            />
          </View>

          {/* Section 4: Azkar & Prayer Adjustments */}
          <Text style={[styles.sectionHeader, { color: theme.colors.muted, textAlign: isRTL ? 'right' : 'left' }]}>
            {isRTL ? `${t('settings.azkar')} و ${t('settings.prayer')}` : `${t('settings.azkar')} & ${t('settings.prayer')}`}
          </Text>
          <View style={[styles.groupedCard, { backgroundColor: theme.dark ? theme.colors.surface : '#FFFFFF' }]}>
            <SettingToggleRow
              icon={<BellIcon color="#D4AF37" size={20} />}
              title={t('settings.azkarReminders')}
              value={azkarReminders}
              onChange={(v) => void changeAzkarReminders(v)}
              themeColors={theme.colors}
              isRTL={isRTL}
              disabled={permissionBusy}
            />

            <View style={[styles.divider, { backgroundColor: theme.colors.line }]} />

            <View style={[styles.groupRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              <View style={styles.rowIconBox}>
                <CalendarIcon color="#D4AF37" />
              </View>
              <View style={[styles.rowTextWrap, { alignItems: isRTL ? 'flex-end' : 'flex-start' }]}>
                <Text style={[styles.rowTitle, { color: theme.colors.text }]}>
                  {t('settings.hijriAdjust')}
                </Text>
                <Text style={[styles.rowSub, { color: theme.colors.muted }]}>
                  {t('settings.hijriAdjustHint')}
                </Text>
              </View>
              <View style={styles.adjustment}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setHijriAdjust(Math.max(-2, hijriAdjust - 1))}
                  style={[styles.adjustButton, { backgroundColor: theme.colors.tint }]}
                >
                  <Text style={{ color: theme.colors.primary, fontSize: 18, fontWeight: '700' }}>-</Text>
                </Pressable>
                <Text style={{ color: theme.colors.text, fontSize: 16, fontWeight: '700', minWidth: 24, textAlign: 'center' }}>
                  {hijriAdjust > 0 ? `+${hijriAdjust}` : hijriAdjust}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setHijriAdjust(Math.min(2, hijriAdjust + 1))}
                  style={[styles.adjustButton, { backgroundColor: theme.colors.tint }]}
                >
                  <Text style={{ color: theme.colors.primary, fontSize: 18, fontWeight: '700' }}>+</Text>
                </Pressable>
              </View>
            </View>
          </View>

          {/* Section 5: Privacy Policy & About */}
          <Text style={[styles.sectionHeader, { color: theme.colors.muted, textAlign: isRTL ? 'right' : 'left' }]}>
            {t('settings.about', { defaultValue: 'حول التطبيق وسياسة الخصوصية' })}
          </Text>
          <View style={[styles.groupedCard, { backgroundColor: theme.dark ? theme.colors.surface : '#FFFFFF' }]}>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push('/privacy-policy')}
              style={[styles.groupRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}
            >
              <View style={styles.rowIconBox}>
                <ShieldIcon color="#D4AF37" />
              </View>
              <View style={[styles.rowTextWrap, { alignItems: isRTL ? 'flex-end' : 'flex-start' }]}>
                <Text style={[styles.rowTitle, { color: theme.colors.text }]}>
                  {t('privacyPolicy.title')}
                </Text>
              </View>
              <Text style={[styles.chevron, { color: theme.colors.muted }]}>
                {isRTL ? '‹' : '›'}
              </Text>
            </Pressable>

            <View style={[styles.divider, { backgroundColor: theme.colors.line }]} />

            <Pressable
              accessibilityRole="button"
              onPress={() => setActiveSheet('developer')}
              style={[styles.groupRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}
            >
              <View style={styles.rowIconBox}>
                <HeartIcon color="#D4AF37" />
              </View>
              <View style={[styles.rowTextWrap, { alignItems: isRTL ? 'flex-end' : 'flex-start' }]}>
                <Text style={[styles.rowTitle, { color: theme.colors.text }]}>
                  {t('settings.aboutDeveloper')}
                </Text>
              </View>
              <Text style={[styles.chevron, { color: theme.colors.muted }]}>
                {isRTL ? '‹' : '›'}
              </Text>
            </Pressable>

            <View style={[styles.divider, { backgroundColor: theme.colors.line }]} />

            <View style={[styles.groupRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              <View style={styles.rowIconBox}>
                <InfoIcon color="#D4AF37" />
              </View>
              <View style={[styles.rowTextWrap, { alignItems: isRTL ? 'flex-end' : 'flex-start' }]}>
                <Text style={[styles.rowTitle, { color: theme.colors.text }]}>
                  {t('settings.appVersion')}
                </Text>
              </View>
              <Text style={{ color: theme.colors.muted, fontSize: 15, fontWeight: '600' }}>
                {Constants.expoConfig?.version ?? '1.0.0'}
              </Text>
            </View>
          </View>
        </View>

        {/* Sheets */}
        <Modal
          visible={activeSheet !== null}
          transparent
          animationType={isDesktop ? 'fade' : 'slide'}
          onRequestClose={() => setActiveSheet(null)}
        >
          <View style={[styles.modalBackdrop, isDesktop && styles.modalBackdropDesktop]}>
            <View
              style={[
                styles.modalSheet,
                isDesktop && styles.modalSheetDesktop,
                { backgroundColor: theme.colors.surface },
              ]}
            >
              <View style={[styles.modalHeader, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
                <Text style={[styles.modalTitle, { color: theme.colors.text }]}>
                  {activeSheet === 'method'
                    ? t('settings.calculationMethod')
                    : activeSheet === 'sound'
                    ? t('settings.athanSound')
                    : t('settings.aboutDeveloper')}
                </Text>
                <Pressable accessibilityRole="button" onPress={() => setActiveSheet(null)}>
                  <Text style={[styles.doneBtn, { color: theme.colors.primary }]}>
                    {t('settings.done')}
                  </Text>
                </Pressable>
              </View>

              <ScrollView showsVerticalScrollIndicator={false}>
                {activeSheet === 'method'
                  ? METHODS.map((m) => (
                      <Pressable
                        key={m}
                        accessibilityRole="button"
                        onPress={() => {
                          setMethod(m);
                          setActiveSheet(null);
                        }}
                        style={[styles.optionRow, { flexDirection: isRTL ? 'row-reverse' : 'row', borderBottomColor: theme.colors.line }]}
                      >
                        <Text style={[styles.optionLabel, { color: theme.colors.text }]}>
                          {t(`settings.methodNames.${m}`)}
                        </Text>
                        {method === m ? (
                          <Text style={[styles.check, { color: theme.colors.primary }]}>✓</Text>
                        ) : null}
                      </Pressable>
                    ))
                  : activeSheet === 'sound'
                  ? SOUNDS.map((s) => (
                      <Pressable
                        key={s}
                        accessibilityRole="button"
                        onPress={() => {
                          setAthanSound(s);
                          setActiveSheet(null);
                        }}
                        style={[styles.optionRow, { flexDirection: isRTL ? 'row-reverse' : 'row', borderBottomColor: theme.colors.line }]}
                      >
                        <Text style={[styles.optionLabel, { color: theme.colors.text }]}>
                          {t(`settings.soundNames.${s}`)}
                        </Text>
                        {athanSound === s ? (
                          <Text style={[styles.check, { color: theme.colors.primary }]}>✓</Text>
                        ) : null}
                      </Pressable>
                    ))
                  : (
                      <View style={{ padding: 24, gap: 16, alignItems: 'center' }}>
                        <Text style={{ fontSize: 24, fontWeight: '800', color: theme.colors.text, textAlign: 'center', fontFamily: tokens.typography.title.fontFamily }}>
                          {t('settings.developer.name')}
                        </Text>

                        <View style={{ width: '100%', gap: 12, marginTop: 8 }}>
                          <Pressable
                            onPress={() => void Linking.openURL('https://wa.me/201145237482')}
                            style={({ pressed }) => [
                              styles.devButton,
                              {
                                backgroundColor: theme.dark ? theme.colors.surface : '#F7F4EB',
                                borderColor: '#D4AF37',
                                opacity: pressed ? 0.85 : 1,
                              },
                            ]}
                          >
                            <PhoneIcon color="#D4AF37" />
                            <Text style={[styles.devButtonText, { color: theme.colors.text, fontFamily: tokens.typography.label.fontFamily }]}>
                              {t('settings.developer.phone')}
                            </Text>
                          </Pressable>

                          <Pressable
                            onPress={() => void Linking.openURL('https://t.me/qoura_x')}
                            style={({ pressed }) => [
                              styles.devButton,
                              {
                                backgroundColor: theme.dark ? theme.colors.surface : '#F7F4EB',
                                borderColor: '#D4AF37',
                                opacity: pressed ? 0.85 : 1,
                              },
                            ]}
                          >
                            <TelegramIcon color="#D4AF37" />
                            <Text style={[styles.devButtonText, { color: theme.colors.text, fontFamily: tokens.typography.label.fontFamily }]}>
                              {t('settings.developer.telegram')}
                            </Text>
                          </Pressable>

                          <Pressable
                            onPress={() => void Linking.openURL('https://instagram.com/qoura.x')}
                            style={({ pressed }) => [
                              styles.devButton,
                              {
                                backgroundColor: theme.dark ? theme.colors.surface : '#F7F4EB',
                                borderColor: '#D4AF37',
                                opacity: pressed ? 0.85 : 1,
                              },
                            ]}
                          >
                            <InstagramIcon color="#D4AF37" />
                            <Text style={[styles.devButtonText, { color: theme.colors.text, fontFamily: tokens.typography.label.fontFamily }]}>
                              {t('settings.developer.instagram')}
                            </Text>
                          </Pressable>

                          <Pressable
                            onPress={() => void Linking.openURL('https://tiktok.com/@qoura.x')}
                            style={({ pressed }) => [
                              styles.devButton,
                              {
                                backgroundColor: theme.dark ? theme.colors.surface : '#F7F4EB',
                                borderColor: '#D4AF37',
                                opacity: pressed ? 0.85 : 1,
                              },
                            ]}
                          >
                            <TiktokIcon color="#D4AF37" />
                            <Text style={[styles.devButtonText, { color: theme.colors.text, fontFamily: tokens.typography.label.fontFamily }]}>
                              {t('settings.developer.tiktok')}
                            </Text>
                          </Pressable>
                        </View>
                      </View>
                    )}
              </ScrollView>
            </View>
          </View>
        </Modal>
      </ScrollView>
    </View>
  );
}

function SettingToggleRow({
  icon,
  title,
  value,
  onChange,
  themeColors,
  isRTL,
  disabled = false,
}: {
  icon: React.ReactNode;
  title: string;
  value: boolean;
  onChange: (v: boolean) => void;
  themeColors: ReturnType<typeof useTheme>['theme']['colors'];
  isRTL: boolean;
  disabled?: boolean;
}) {
  return (
    <View style={[styles.groupRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
      <View style={styles.rowIconBox}>{icon}</View>
      <View style={[styles.rowTextWrap, { alignItems: isRTL ? 'flex-end' : 'flex-start' }]}>
        <Text style={[styles.rowTitle, { color: themeColors.text }]}>{title}</Text>
      </View>
      <Toggle value={value} onValueChange={onChange} disabled={disabled} />
    </View>
  );
}

function SegmentedPicker<T extends string>({
  options,
  selected,
  onSelect,
  themeColors,
  isRTL,
}: {
  options: ReadonlyArray<{ label: string; value: T }>;
  selected: T;
  onSelect: (value: T) => void;
  themeColors: ReturnType<typeof useTheme>['theme']['colors'];
  isRTL: boolean;
}) {
  return (
    <View
      style={[
        styles.segmentTrack,
        { backgroundColor: themeColors.tint, flexDirection: isRTL ? 'row-reverse' : 'row' },
      ]}
    >
      {options.map((opt) => {
        const active = selected === opt.value;
        return (
          <Pressable
            key={opt.value}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => onSelect(opt.value)}
            style={[
              styles.segmentPill,
              active && { backgroundColor: themeColors.surface, elevation: 1 },
            ]}
          >
            <Text
              style={[
                styles.segmentText,
                {
                  color: active ? themeColors.text : themeColors.muted,
                  fontWeight: active ? '600' : '400',
                },
              ]}
            >
              {opt.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function GlobeIcon({ color }: { color: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" accessible={false}>
      <Circle cx="12" cy="12" r="10" fill="none" stroke={color} strokeWidth={2} />
      <Path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" fill="none" stroke={color} strokeWidth={2} />
    </Svg>
  );
}

function MoonIcon({ color }: { color: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" accessible={false}>
      <Path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function BookIcon({ color }: { color: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" accessible={false}>
      <Path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" fill="none" stroke={color} strokeWidth={2} />
      <Path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" fill="none" stroke={color} strokeWidth={2} />
    </Svg>
  );
}

function VibrationIcon({ color }: { color: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" accessible={false}>
      <Path
        d="M5 7s-1 2-1 5 1 5 1 5M19 7s1 2 1 5-1 5-1 5M2 9s-.5 1.5-.5 3 .5 3 .5 3M22 9s.5 1.5.5 3-.5 3-.5 3M9 4v16M15 4v16"
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function HeartIcon({ color }: { color: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" accessible={false}>
      <Path
        d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function PhoneIcon({ color }: { color: string }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function TelegramIcon({ color }: { color: string }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path d="m22 2-7 20-4-9-9-4Z" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M22 2 11 13" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function InstagramIcon({ color }: { color: string }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Rect x="2" y="2" width="20" height="20" rx="5" ry="5" stroke={color} strokeWidth={2} />
      <Path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" stroke={color} strokeWidth={2} />
      <Line x1="17.5" y1="6.5" x2="17.51" y2="6.5" stroke={color} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}

function TiktokIcon({ color }: { color: string }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function CalendarIcon({ color }: { color: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" accessible={false}>
      <Rect
        x={3}
        y={4}
        width={18}
        height={18}
        rx={2}
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M16 2v4M8 2v4M3 10h18"
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function CalcIcon({ color }: { color: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" accessible={false}>
      <Rect
        x="5"
        y="3"
        width="14"
        height="18"
        rx="2"
        fill="none"
        stroke={color}
        strokeWidth={2}
      />
      <Path
        d="M8 7h8M8 12h2M12 12h2M8 16h2M12 16h2"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
      />
    </Svg>
  );
}

function SpeakerIcon({ color }: { color: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" accessible={false}>
      <Path
        d="M11 5 6 9H3v6h3l5 4V5Zm4.5 3.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12"
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function ShieldIcon({ color }: { color: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" accessible={false}>
      <Path
        d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function InfoIcon({ color }: { color: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" accessible={false}>
      <Circle cx="12" cy="12" r="10" fill="none" stroke={color} strokeWidth={2} />
      <Path d="M12 16v-4M12 8h.01" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    paddingBottom: tokens.spacing[32],
  },
  devButton: {
    minHeight: 48,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 16,
  },
  devButtonText: {
    fontSize: 15,
    fontWeight: '600',
  },
  headerContainer: {
    backgroundColor: '#0C4538',
    paddingBottom: 20,
    position: 'relative',
    overflow: 'hidden',
  },
  headerContent: {
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: 20,
    marginTop: 8,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 32,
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
  sectionsContainer: {
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: 20,
    marginTop: 10,
  },
  sectionHeader: {
    fontSize: tokens.type.caption,
    fontWeight: '700',
    marginBottom: tokens.spacing[8],
    marginTop: tokens.spacing[20],
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  segmentTrack: {
    borderRadius: tokens.radii.segmented,
    padding: tokens.sizes.segmentedPadding,
  },
  segmentPill: {
    flex: 1,
    minHeight: 36,
    borderRadius: tokens.radii.medium,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentText: {
    fontSize: tokens.type.caption,
  },
  groupedCard: {
    marginTop: tokens.spacing[4],
    borderRadius: 20,
    paddingHorizontal: tokens.spacing[16],
    borderWidth: 1,
    borderColor: '#EFE8DA',
    elevation: 2,
  },
  groupRow: {
    minHeight: 64,
    paddingVertical: tokens.spacing[10],
    alignItems: 'center',
    gap: tokens.spacing[12],
  },
  rowIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#0C4538',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTextWrap: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    fontSize: tokens.type.body,
    fontWeight: tokens.type.weight.semibold,
  },
  rowSub: {
    fontSize: tokens.type.caption,
  },
  chevron: {
    fontSize: 22,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modalBackdropDesktop: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: tokens.spacing[24],
  },
  modalSheet: {
    maxHeight: '75%',
    borderTopLeftRadius: tokens.radii.header,
    borderTopRightRadius: tokens.radii.header,
    padding: tokens.spacing[20],
  },
  modalSheetDesktop: {
    width: '100%',
    maxWidth: 520,
    maxHeight: '80%',
    borderRadius: tokens.radii.header,
  },
  modalHeader: {
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: tokens.spacing[16],
  },
  modalTitle: {
    fontSize: tokens.type.section,
    fontWeight: tokens.type.weight.semibold,
  },
  doneBtn: {
    fontSize: tokens.type.body,
    fontWeight: tokens.type.weight.semibold,
  },
  optionRow: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  optionLabel: {
    fontSize: tokens.type.body,
  },
  check: {
    fontSize: tokens.type.body,
    fontWeight: tokens.type.weight.semibold,
  },
  adjustment: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing[8],
  },
  adjustButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: tokens.radii.medium,
  },
});
