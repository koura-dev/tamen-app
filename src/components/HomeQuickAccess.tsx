import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import type { AppRoute } from '../navigation/routes';
import type { ThemeColors } from '../theme/tokens';
import { tokens } from '../theme/tokens';
import { Icon } from './Icon';
import type { IllustrationIconName } from './Icon';

type HomeQuickAccessProps = {
  colors: ThemeColors;
  isRTL: boolean;
  onNavigate: (route: AppRoute) => void;
};

export function HomeQuickAccess({ colors, isRTL, onNavigate }: HomeQuickAccessProps) {
  const { t } = useTranslation();
  const items: ReadonlyArray<{ key: 'tasbih' | 'qibla'; label: string; icon: IllustrationIconName; route: AppRoute }> = [
    { key: 'tasbih', label: t('quick.tasbih'), icon: 'beads', route: { name: 'tasbih' } },
    { key: 'qibla', label: t('quick.qibla'), icon: 'compass', route: { name: 'qibla' } },
  ];

  return (
    <View style={[styles.quickRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
      {items.map((item) => (
        <Pressable
          key={item.key}
          accessibilityRole="button"
          accessibilityLabel={item.label}
          onPress={() => onNavigate(item.route)}
          style={({ pressed }) => [
            styles.quickItem,
            {
              opacity: pressed ? 0.85 : 1,
              transform: [{ scale: pressed ? 0.97 : 1 }],
            },
          ]}
        >
          <View style={styles.quickBox}>
            <Icon name={item.icon} color="#D4AF37" accentColor="#FFFFFF" size={28} />
          </View>
          <Text style={[styles.quickLabel, { color: colors.text }]} numberOfLines={1}>
            {item.label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  quickRow: {
    marginTop: tokens.spacing[16],
    paddingHorizontal: tokens.spacing[20],
    justifyContent: 'space-around',
    gap: 16,
  },
  quickItem: {
    alignItems: 'center',
    gap: 8,
    flex: 1,
    padding: 12,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EFE8DA',
    borderBottomWidth: 3,
    borderBottomColor: '#D4AF37',
    elevation: 3,
  },
  quickBox: {
    width: 52,
    height: 52,
    borderRadius: 18,
    backgroundColor: '#0C4538',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickLabel: {
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
});
