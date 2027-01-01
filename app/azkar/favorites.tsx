import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { Button } from '../../src/components/Button';
import { TabIcon } from '../../src/components/TabIcon';
import { IslamicHeaderBackground } from '../../src/components/IslamicHeaderBackground';
import { getAzkarCategory } from '../../src/azkar/useCategory';
import { AzkarItem } from '../../src/azkar/types';
import { useAzkarFavorites } from '../../src/azkar/useAzkarFavorites';
import { formatNumber } from '../../src/format';
import { useResponsiveLayout } from '../../src/hooks/useResponsiveLayout';
import { getRouteHref } from '../../src/navigation/routes';
import { useSettingsStore } from '../../src/settings/store';
import { useTheme } from '../../src/theme/useTheme';
import { tokens } from '../../src/theme/tokens';

type FavoriteEntry = {
  categoryId: 'morning' | 'evening' | 'after-prayer' | 'sleep';
  item: AzkarItem;
  index: number;
};

function HeaderCurveDivider({ backgroundColor }: { backgroundColor: string }) {
  return (
    <View style={styles.curveContainer}>
      <Svg width="100%" height={24} viewBox="0 0 375 24" preserveAspectRatio="none">
        <Path d="M0,0 C120,24 255,24 375,0 L375,24 L0,24 Z" fill={backgroundColor} />
      </Svg>
    </View>
  );
}

export default function AzkarFavoritesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { theme } = useTheme();
  const lang = useSettingsStore((state) => state.lang);
  const isRTL = lang === 'ar';
  const favorites = useAzkarFavorites();

  useFocusEffect(
    useCallback(() => {
      void favorites.refresh();
    }, [favorites.refresh]),
  );

  const entries = useMemo(
    () =>
      favorites.favorites.flatMap((favorite): FavoriteEntry[] => {
        const category = getAzkarCategory(favorite.categoryId);
        const index = category.items.findIndex((item) => item.id === favorite.itemId);
        const item = category.items[index];
        return item ? [{ categoryId: favorite.categoryId, item, index }] : [];
      }),
    [favorites.favorites],
  );

  const removeFavorite = async (entry: FavoriteEntry) => {
    try {
      await favorites.toggleFavorite({
        categoryId: entry.categoryId,
        itemId: entry.item.id,
      });
    } catch (error: unknown) {
      console.error('Unable to remove azkar favorite.', error);
      Alert.alert(t('errors.title'), t('azkar.favoriteSaveError'));
    }
  };

  const bodyBgColor = theme.dark ? theme.colors.background : '#F7F4EB';
  const { isDesktop, readingMaxWidth } = useResponsiveLayout();

  return (
    <View style={[styles.screen, { backgroundColor: bodyBgColor }]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Top Header */}
        <View style={[styles.headerContainer, { paddingTop: isDesktop ? 20 : Math.max(insets.top, 16) }]}>
          <IslamicHeaderBackground colors={theme.colors} dark={theme.dark} />

          <View style={[styles.headerRow, { maxWidth: readingMaxWidth, flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('azkar.back')}
              onPress={() => router.replace(getRouteHref({ name: 'azkarTab' }))}
              style={styles.backButton}
            >
              <Text style={styles.backText}>{isRTL ? '›' : '‹'}</Text>
            </Pressable>

            <View style={[styles.heading, { alignItems: 'center' }]}>
              <Text style={styles.title}>{t('azkar.favorites')}</Text>
              <Text style={styles.subtitle}>{t('azkar.favoritesSubtitle')}</Text>
            </View>

            <View style={{ width: 40 }} />
          </View>

          <HeaderCurveDivider backgroundColor={bodyBgColor} />
        </View>

        <View style={[styles.listSection, { maxWidth: readingMaxWidth }]}>
          {!favorites.isLoaded ? (
            <View style={styles.list}>
              {Array.from({ length: 3 }, (_, index) => (
                <View
                  key={index}
                  style={[styles.skeletonCard, { backgroundColor: theme.colors.surface }]}
                >
                  <View style={[styles.skeletonLine, { backgroundColor: theme.colors.line }]} />
                  <View style={[styles.skeletonLineShort, { backgroundColor: theme.colors.line }]} />
                </View>
              ))}
            </View>
          ) : favorites.hasError ? (
            <View style={styles.emptyState}>
              <Text style={[styles.emptyTitle, { color: theme.colors.text }]}>
                {t('azkar.favoritesLoadError')}
              </Text>
              <Button
                accessibilityLabel={t('azkar.retry')}
                label={t('azkar.retry')}
                onPress={() => void favorites.refresh()}
                themeColors={theme.colors}
                variant="ghost"
              />
            </View>
          ) : entries.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={[styles.emptyTitle, { color: theme.colors.text }]}>
                {t('azkar.favoritesEmpty')}
              </Text>
              <Text style={[styles.emptyHint, { color: theme.colors.muted }]}>
                {t('azkar.favoritesHint')}
              </Text>
            </View>
          ) : (
            <View style={styles.list}>
              {entries.map((entry) => (
                <View
                  key={`${entry.categoryId}:${entry.item.id}`}
                  style={styles.card}
                >
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`${t(`azkar.categories.${entry.categoryId}`)}, ${t(
                      'azkar.openFavorite',
                      { defaultValue: 'افتح الذكر' },
                    )}`}
                    onPress={() =>
                      router.push(
                        getRouteHref({
                          name: 'azkarCategory',
                          category: entry.categoryId,
                          item: entry.index,
                        }),
                      )
                    }
                    style={styles.cardContent}
                  >
                    <View
                      style={[
                        styles.cardHeader,
                        { flexDirection: isRTL ? 'row-reverse' : 'row' },
                      ]}
                    >
                      <View style={styles.categoryBadge}>
                        <Text style={styles.categoryBadgeText}>
                          {t(`azkar.categories.${entry.categoryId}`)}
                        </Text>
                      </View>
                      <Text style={styles.repeatBadge}>
                        {t('azkar.repeat', { n: formatNumber(entry.item.repeat, lang) })}
                      </Text>
                    </View>

                    <Text style={styles.arabicText}>
                      {entry.item.arabic}
                    </Text>
                  </Pressable>

                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={t('azkar.removeFavorite')}
                    onPress={() => void removeFavorite(entry)}
                    style={styles.removeButton}
                  >
                    <TabIcon name="favorite" color="#D4AF37" size={20} />
                  </Pressable>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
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
  headerRow: {
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: 20,
    marginTop: 8,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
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
  heading: {
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
    fontFamily: tokens.typography.title.fontFamily,
  },
  subtitle: {
    marginTop: 2,
    fontSize: 14,
    color: '#D4AF37',
  },
  curveContainer: {
    position: 'absolute',
    bottom: -1,
    left: 0,
    right: 0,
  },
  listSection: {
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: 16,
    marginTop: 16,
  },
  list: {
    gap: 14,
  },
  card: {
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderWidth: 1,
    borderColor: '#EFE8DA',
    borderBottomWidth: 3,
    borderBottomColor: '#D4AF37',
    elevation: 3,
    position: 'relative',
  },
  cardContent: {
    gap: 12,
  },
  cardHeader: {
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  categoryBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: '#0C4538',
  },
  categoryBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#D4AF37',
  },
  repeatBadge: {
    fontSize: 12,
    color: '#606C68',
    fontWeight: '600',
  },
  arabicText: {
    fontSize: 18,
    lineHeight: 32,
    fontFamily: 'Amiri_400Regular',
    textAlign: 'center',
    color: '#0C4538',
  },
  removeButton: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F4EFE6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  skeletonCard: {
    borderRadius: 20,
    padding: 16,
    gap: 12,
    borderWidth: 1,
  },
  skeletonLine: {
    height: 16,
    borderRadius: 8,
  },
  skeletonLineShort: {
    width: '60%',
    height: 12,
    borderRadius: 6,
  },
  emptyState: {
    padding: 32,
    alignItems: 'center',
    gap: 8,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
  emptyHint: {
    fontSize: 13,
    textAlign: 'center',
  },
});
