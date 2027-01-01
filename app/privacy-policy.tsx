import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Alert, Linking, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { useSettingsStore } from '../src/settings/store';
import { tokens } from '../src/theme/tokens';
import { useTheme } from '../src/theme/useTheme';

export default function PrivacyPolicyScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { theme } = useTheme();
  const lang = useSettingsStore((state) => state.lang);
  const isRTL = lang === 'ar';

  const hostedUrl = 'https://github.com';
  const contactEmail = 'support@tamen.app';

  const openHostedPolicy = async () => {
    try {
      await Linking.openURL(hostedUrl);
    } catch {
      await Clipboard.setStringAsync(hostedUrl);
      Alert.alert(t('privacyPolicy.title'), t('privacyPolicy.copied', { defaultValue: 'تم نسخ الرابط إلى الحافظة.' }));
    }
  };

  const openEmail = async () => {
    try {
      await Linking.openURL(`mailto:${contactEmail}`);
    } catch {
      await Clipboard.setStringAsync(contactEmail);
      Alert.alert(t('privacyPolicy.title'), t('privacyPolicy.copiedEmail', { defaultValue: 'تم نسخ البريد الإلكتروني إلى الحافظة.' }));
    }
  };

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: theme.colors.background }]}>
      <View style={[styles.header, { flexDirection: isRTL ? 'row-reverse' : 'row', borderBottomColor: theme.colors.line }]}>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Text style={[styles.backIcon, { color: theme.colors.text }]}>
            {isRTL ? '›' : '‹'}
          </Text>
        </Pressable>
        <Text style={[styles.headerTitle, { color: theme.colors.text }]}>
          {t('privacyPolicy.title')}
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { direction: isRTL ? 'rtl' : 'ltr' }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.effectiveDate, { color: theme.colors.muted, textAlign: isRTL ? 'right' : 'left' }]}>
          {t('privacyPolicy.effectiveDate')}
        </Text>

        <View style={[styles.card, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text, textAlign: isRTL ? 'right' : 'left' }]}>
            {t('privacyPolicy.overviewTitle')}
          </Text>
          <Text style={[styles.sectionBody, { color: theme.colors.muted, textAlign: isRTL ? 'right' : 'left' }]}>
            {t('privacyPolicy.overviewBody')}
          </Text>
        </View>

        <View style={[styles.card, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text, textAlign: isRTL ? 'right' : 'left' }]}>
            {t('privacyPolicy.locationTitle')}
          </Text>
          <Text style={[styles.sectionBody, { color: theme.colors.muted, textAlign: isRTL ? 'right' : 'left' }]}>
            {t('privacyPolicy.locationBody')}
          </Text>
        </View>

        <View style={[styles.card, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text, textAlign: isRTL ? 'right' : 'left' }]}>
            {t('privacyPolicy.networkTitle')}
          </Text>
          <Text style={[styles.sectionBody, { color: theme.colors.muted, textAlign: isRTL ? 'right' : 'left' }]}>
            {t('privacyPolicy.networkBody')}
          </Text>
        </View>

        <View style={[styles.card, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text, textAlign: isRTL ? 'right' : 'left' }]}>
            {t('privacyPolicy.permissionsTitle')}
          </Text>
          <Text style={[styles.sectionBody, { color: theme.colors.muted, textAlign: isRTL ? 'right' : 'left' }]}>
            {t('privacyPolicy.permissionsBody')}
          </Text>
        </View>

        <View style={[styles.card, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text, textAlign: isRTL ? 'right' : 'left' }]}>
            {t('privacyPolicy.contactTitle')}
          </Text>
          <Text style={[styles.sectionBody, { color: theme.colors.muted, textAlign: isRTL ? 'right' : 'left', marginBottom: tokens.spacing[12] }]}>
            {t('privacyPolicy.contactBody')}
          </Text>

          <Pressable
            accessibilityRole="button"
            onPress={() => void openHostedPolicy()}
            style={[styles.linkButton, { backgroundColor: theme.colors.tint }]}
          >
            <Text style={[styles.linkButtonText, { color: theme.colors.primary }]}>
              {hostedUrl}
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={() => void openEmail()}
            style={[styles.linkButton, { backgroundColor: theme.colors.tint, marginTop: tokens.spacing[8] }]}
          >
            <Text style={[styles.linkButtonText, { color: theme.colors.primary }]}>
              {contactEmail}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  header: {
    height: 56,
    width: '100%',
    maxWidth: 880,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: tokens.spacing[16],
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backIcon: {
    fontSize: 28,
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: tokens.type.section,
    fontWeight: tokens.type.weight.semibold,
  },
  headerSpacer: {
    width: 40,
  },
  content: {
    width: '100%',
    maxWidth: 880,
    alignSelf: 'center',
    padding: tokens.spacing[20],
    gap: tokens.spacing[16],
    paddingBottom: tokens.spacing[32],
  },
  effectiveDate: {
    fontSize: tokens.type.caption,
  },
  card: {
    borderRadius: tokens.radii.card,
    padding: tokens.spacing[16],
    gap: tokens.spacing[8],
  },
  sectionTitle: {
    fontSize: tokens.type.body,
    fontWeight: tokens.type.weight.semibold,
  },
  sectionBody: {
    fontSize: tokens.type.caption,
    lineHeight: tokens.type.caption * 1.6,
  },
  linkButton: {
    minHeight: tokens.sizes.touchTarget,
    borderRadius: tokens.radii.medium,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: tokens.spacing[12],
  },
  linkButtonText: {
    fontSize: tokens.type.caption,
    fontWeight: tokens.type.weight.medium,
    textDecorationLine: 'underline',
  },
});
