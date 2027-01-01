import { useRouter } from 'expo-router';
import { SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Button } from '../src/components/Button';
import { getRouteHref } from '../src/navigation/routes';
import { useTheme } from '../src/theme/useTheme';
import { tokens } from '../src/theme/tokens';

export default function NotFoundScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { theme } = useTheme();
  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: theme.colors.background }]}>
      <View style={styles.content}>
        <Text style={[styles.title, { color: theme.colors.text }]}>{t('navigation.notFoundTitle')}</Text>
        <Text style={[styles.message, { color: theme.colors.muted }]}>{t('navigation.notFoundBody')}</Text>
        <Button
          accessibilityLabel={t('navigation.goHome')}
          label={t('navigation.goHome')}
          onPress={() => router.replace(getRouteHref({ name: 'home' }))}
          themeColors={theme.colors}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    padding: tokens.spacing[24],
    gap: tokens.spacing[16],
  },
  title: {
    fontSize: tokens.type.title,
    textAlign: 'center',
  },
  message: {
    fontSize: tokens.type.body,
    textAlign: 'center',
  },
});
