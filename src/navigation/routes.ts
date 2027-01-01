import type { Href } from 'expo-router';
import type { AzkarCategoryId } from '../azkar/types';
import type { AthanSound } from '../settings/store';

export const OPEN_ATHAN_NOTIFICATION_ACTION = 'open_athan';
export const DISMISS_ATHAN_NOTIFICATION_ACTION = 'dismiss_athan';

export type AppRoute =
  | { name: 'home' }
  | { name: 'quranTab' }
  | { name: 'azkarTab' }
  | { name: 'prayerTab' }
  | { name: 'settingsTab' }
  | { name: 'tasbih' }
  | { name: 'qibla' }
  | {
      name: 'athan';
      prayer: string;
      notificationId?: string;
      notificationSound?: AthanSound;
    }
  | { name: 'quranReader'; surah: number; verse?: number }
  | { name: 'azkarCategory'; category: AzkarCategoryId; item?: number }
  | { name: 'azkarFavorites' }
  | { name: 'privacyPolicy' };

export function getRouteHref(route: AppRoute): Href {
  switch (route.name) {
    case 'home':
      return '/(tabs)' as Href;
    case 'quranTab':
      return '/(tabs)/quran' as Href;
    case 'azkarTab':
      return '/(tabs)/azkar' as Href;
    case 'prayerTab':
      return '/(tabs)/prayer' as Href;
    case 'settingsTab':
      return '/(tabs)/settings' as Href;
    case 'tasbih':
      return '/tasbih' as Href;
    case 'qibla':
      return '/qibla' as Href;
    case 'privacyPolicy':
      return '/privacy-policy' as Href;
    case 'athan':
      return {
        pathname: '/athan',
        params: {
          prayer: route.prayer,
          notificationId: route.notificationId,
          notificationSound: route.notificationSound,
        },
      } as Href;
    case 'quranReader':
      return {
        pathname: '/quran/[surah]',
        params: {
          surah: String(route.surah),
          verse: route.verse === undefined ? undefined : String(route.verse),
        },
      } as Href;
    case 'azkarCategory':
      return {
        pathname: '/azkar/[category]',
        params: {
          category: route.category,
          item: route.item === undefined ? undefined : String(route.item),
        },
      } as Href;
    case 'azkarFavorites':
      return '/azkar/favorites' as Href;
    default: {
      const unreachable: never = route;
      return unreachable;
    }
  }
}

export function getNotificationRoute(
  value: unknown,
  notificationId?: string,
  notificationSound?: unknown,
): Href | null {
  if (typeof value !== 'string') {
    return null;
  }

  if (value.startsWith('/athan')) {
    const url = new URL(value, 'app://tamen');
    const prayer = url.searchParams.get('prayer') ?? 'fajr';
    const sound =
      notificationSound === 'makkah' ||
      notificationSound === 'madinah' ||
      notificationSound === 'beep' ||
      notificationSound === 'silent'
        ? notificationSound
        : undefined;
    return getRouteHref({ name: 'athan', prayer, notificationId, notificationSound: sound });
  }
  if (value === '/(tabs)/prayer') {
    return getRouteHref({ name: 'prayerTab' });
  }
  if (value === '/azkar/morning') {
    return getRouteHref({ name: 'azkarCategory', category: 'morning' });
  }
  if (value === '/azkar/evening') {
    return getRouteHref({ name: 'azkarCategory', category: 'evening' });
  }
  return null;
}

export function getNotificationResponseRoute(
  actionIdentifier: string,
  defaultActionIdentifier: string,
  value: unknown,
  notificationId?: string,
  notificationSound?: unknown,
): { href: Href; dismissNotification: boolean } | null {
  if (actionIdentifier === DISMISS_ATHAN_NOTIFICATION_ACTION) {
    return {
      href: getRouteHref({ name: 'prayerTab' }),
      dismissNotification: true,
    };
  }
  if (
    actionIdentifier !== defaultActionIdentifier &&
    actionIdentifier !== OPEN_ATHAN_NOTIFICATION_ACTION
  ) {
    return null;
  }
  const href = getNotificationRoute(value, notificationId, notificationSound);
  return href ? { href, dismissNotification: false } : null;
}
