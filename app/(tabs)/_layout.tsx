import { Tabs } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TabIcon, TabIconName } from '../../src/components/TabIcon';
import { useResponsiveLayout } from '../../src/hooks/useResponsiveLayout';
import { useSettingsStore } from '../../src/settings/store';
import { useTheme } from '../../src/theme/useTheme';
import { tokens } from '../../src/theme/tokens';

const TAB_NAMES: ReadonlyArray<{ name: string; key: string; icon: TabIconName }> = [
  { name: 'index', key: 'home', icon: 'home' },
  { name: 'quran', key: 'quran', icon: 'quran' },
  { name: 'azkar', key: 'azkar', icon: 'azkar' },
  { name: 'prayer', key: 'prayer', icon: 'prayer' },
  { name: 'settings', key: 'settings', icon: 'settings' },
];

export default function TabLayout() {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const language = useSettingsStore((state) => state.lang);
  const { width, isDesktop } = useResponsiveLayout();
  const desktopSidePadding = isDesktop ? Math.max(24, (width - 820) / 2) : 0;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.muted,
        tabBarStyle: {
          height: isDesktop ? 68 : 72 + Math.max(8, insets.bottom),
          paddingTop: 6,
          paddingBottom: isDesktop ? 8 : Math.max(8, insets.bottom),
          paddingHorizontal: desktopSidePadding,
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.line,
          borderTopWidth: 1,
          borderTopLeftRadius: isDesktop ? 0 : tokens.radii.listCard,
          borderTopRightRadius: isDesktop ? 0 : tokens.radii.listCard,
          direction: language === 'ar' ? 'rtl' : 'ltr',
        },
        tabBarLabelStyle: {
          fontFamily: 'IBMPlexSansArabic_500Medium',
          fontSize: isDesktop ? 12 : 11,
          fontWeight: '500',
          marginTop: 2,
        },
        tabBarItemStyle: {
          paddingVertical: 2,
        },
      }}
    >
      {TAB_NAMES.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: t(`tabs.${tab.key}`),
            tabBarIcon: ({ color }) => <TabIcon name={tab.icon} color={color} />,
          }}
        />
      ))}
    </Tabs>
  );
}
