import { useEffect, useState } from 'react';
import { AppState, Pressable, StyleSheet, Text, View } from 'react-native';
import * as Network from 'expo-network';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../theme/useTheme';
import { tokens } from '../theme/tokens';

type OfflineBannerProps = {
  remoteRefreshNeeded: boolean;
};

export function OfflineBanner({ remoteRefreshNeeded }: OfflineBannerProps) {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const [offline, setOffline] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    let active = true;
    const refresh = async () => {
      try {
        const state = await Network.getNetworkStateAsync();
        if (active) {
          setOffline(state.isConnected === false || state.isInternetReachable === false);
        }
      } catch (error: unknown) {
        console.error('Unable to check network status.', error);
      }
    };
    void refresh();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        void refresh();
        setDismissed(false);
      }
    });
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  if (!offline || !remoteRefreshNeeded || dismissed) {
    return null;
  }

  return (
    <View style={[styles.banner, { backgroundColor: theme.colors.tint }]}>
      <Text style={[styles.text, { color: theme.colors.muted }]}>{t('network.offline')}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('network.dismiss')}
        onPress={() => setDismissed(true)}
      >
        <Text style={[styles.dismiss, { color: theme.colors.primary }]}>
          {t('network.dismiss')}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    minHeight: tokens.sizes.touchTarget,
    borderRadius: tokens.radii.medium,
    paddingHorizontal: tokens.spacing[12],
    paddingVertical: tokens.spacing[8],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: tokens.spacing[8],
  },
  text: {
    flex: 1,
    fontSize: tokens.type.caption,
  },
  dismiss: {
    minHeight: tokens.sizes.touchTarget,
    textAlignVertical: 'center',
    fontSize: tokens.type.caption,
    fontWeight: tokens.type.weight.semibold,
  },
});
