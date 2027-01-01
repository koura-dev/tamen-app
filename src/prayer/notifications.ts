import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from '../hooks/useNotifications';
import { Platform } from 'react-native';
import { dateOffset, calculatePrayerDay, PrayerKey } from './calculation';
import { CACHED_LOCATION_KEY, GeoCoordinates } from '../location/useDeviceLocation';
import type { AthanSound } from '../settings/store';
import { useSettingsStore } from '../settings/store';
import { tokens } from '../theme/tokens';
import i18n from '../i18n';
import {
  DISMISS_ATHAN_NOTIFICATION_ACTION,
  OPEN_ATHAN_NOTIFICATION_ACTION,
} from '../navigation/routes';
import { ATHAN_SOUND_FILES, createAthanChannelOptions } from './notificationChannels';

export type AthanPreferences = Record<PrayerKey, boolean>;

export const ATHAN_PREFERENCES_KEY = 'athan_preferences';
export const PRAYER_ATHAN_CATEGORY_ID = 'prayer_athan_v1';

export const DEFAULT_ATHAN_PREFERENCES: AthanPreferences = {
  fajr: true,
  dhuhr: true,
  asr: true,
  maghrib: true,
  isha: true,
};

function getAthanChannelId(sound: AthanSound): string {
  return `athan_${sound}_actions_v5`;
}

const PRAYER_LABEL_KEYS: Record<PrayerKey, string> = {
  fajr: 'prayerNames.fajr',
  dhuhr: 'prayerNames.dhuhr',
  asr: 'prayerNames.asr',
  maghrib: 'prayerNames.maghrib',
  isha: 'prayerNames.isha',
};

export async function readAthanPreferences(): Promise<AthanPreferences> {
  const stored = await AsyncStorage.getItem(ATHAN_PREFERENCES_KEY);
  if (!stored) {
    return DEFAULT_ATHAN_PREFERENCES;
  }
  const parsed: unknown = JSON.parse(stored);
  if (typeof parsed !== 'object' || parsed === null) {
    throw new Error('Stored athan preferences have an invalid format.');
  }
  const result = { ...DEFAULT_ATHAN_PREFERENCES };
  for (const key of Object.keys(result) as PrayerKey[]) {
    const value = (parsed as Record<string, unknown>)[key];
    if (typeof value === 'boolean') {
      result[key] = value;
    }
  }
  return result;
}

export async function writeAthanPreferences(preferences: AthanPreferences): Promise<void> {
  await AsyncStorage.setItem(ATHAN_PREFERENCES_KEY, JSON.stringify(preferences));
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'android') {
    await ensureAndroidAthanChannels();
  }
  await registerPrayerNotificationActions();
  const current = await Notifications.getPermissionsAsync();
  const result =
    current.status === 'granted'
      ? current
      : await Notifications.requestPermissionsAsync();
  if (result.status !== 'granted') {
    return false;
  }
  if (Platform.OS === 'android' && Number(Platform.Version) >= 31) {
    try {
      const exactAlarmPermission = await Notifications.getExactAlarmPermissionsAsync();
      if (!exactAlarmPermission.granted && exactAlarmPermission.canAskAgain) {
        await Notifications.requestExactAlarmPermissionsAsync();
      }
    } catch (error: unknown) {
      console.warn(
        'Exact alarm access was not enabled; prayer alerts will use best-effort delivery.',
        error,
      );
    }
  }
  return true;
}

export async function hasNotificationPermission(): Promise<boolean> {
  const permission = await Notifications.getPermissionsAsync();
  return permission.granted;
}

async function ensureAndroidAthanChannels(): Promise<Set<AthanSound>> {
  const availableChannels = new Set<AthanSound>();
  if (Platform.OS !== 'android') {
    return availableChannels;
  }
  const language = useSettingsStore.getState().lang;
  for (const sound of Object.keys(ATHAN_SOUND_FILES) as AthanSound[]) {
    const name = `${i18n.t('notifications.athanChannel', { lng: language })} · ${i18n.t(
      `settings.soundNames.${sound}`,
      { lng: language },
    )}`;
    try {
      const channel = await Notifications.setNotificationChannelAsync(
        getAthanChannelId(sound),
        createAthanChannelOptions(sound, name, {
          importance: {
            low: Notifications.AndroidImportance.LOW,
            high: Notifications.AndroidImportance.HIGH,
          },
          usage: {
            alarm: Notifications.AndroidAudioUsage.ALARM,
            notification: Notifications.AndroidAudioUsage.NOTIFICATION,
          },
          contentType: {
            music: Notifications.AndroidAudioContentType.MUSIC,
            sonification: Notifications.AndroidAudioContentType.SONIFICATION,
          },
        }),
      );
      if (channel) {
        availableChannels.add(sound);
      } else if (Number(Platform.Version) >= 26) {
        console.error(`Android did not create the ${sound} athan notification channel.`);
      }
    } catch (error: unknown) {
      console.error(`Unable to create the ${sound} athan notification channel.`, error);
    }
  }
  return availableChannels;
}

export async function registerPrayerNotificationActions(): Promise<void> {
  if (Platform.OS === 'web') {
    return;
  }
  const language = useSettingsStore.getState().lang;
  await Notifications.setNotificationCategoryAsync(PRAYER_ATHAN_CATEGORY_ID, [
    {
      identifier: OPEN_ATHAN_NOTIFICATION_ACTION,
      buttonTitle: i18n.t('notifications.openApp', { lng: language }),
      options: { opensAppToForeground: true },
    },
    {
      identifier: DISMISS_ATHAN_NOTIFICATION_ACTION,
      buttonTitle: i18n.t('notifications.dismissAthan', { lng: language }),
      options: {
        isDestructive: true,
        // Foregrounding is required so the stop action is handled after a cold start too.
        opensAppToForeground: true,
      },
    },
  ]);
}

async function getPrayerNotificationDelivery(): Promise<'alarmClock' | 'bestEffort'> {
  if (Platform.OS !== 'android') {
    return 'bestEffort';
  }
  if (Number(Platform.Version) < 31) {
    return 'alarmClock';
  }
  try {
    const permission = await Notifications.getExactAlarmPermissionsAsync();
    return permission.granted ? 'alarmClock' : 'bestEffort';
  } catch (error: unknown) {
    console.warn('Unable to check exact alarm access; using best-effort delivery.', error);
    return 'bestEffort';
  }
}

export async function syncNotifications(
  coordinates?: GeoCoordinates | null,
  athanPreferences?: AthanPreferences,
): Promise<number> {
  const operation = syncQueue.then(() => syncNotificationsNow(coordinates, athanPreferences));
  syncQueue = operation.then(
    () => undefined,
    () => undefined,
  );
  return operation;
}

let syncQueue: Promise<void> = Promise.resolve();

async function syncNotificationsNow(
  coordinates?: GeoCoordinates | null,
  athanPreferences?: AthanPreferences,
): Promise<number> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  const settings = useSettingsStore.getState();
  const storedLocation = coordinates
    ? null
    : await AsyncStorage.getItem(CACHED_LOCATION_KEY);
  const parsedLocation: unknown = storedLocation ? JSON.parse(storedLocation) : null;
  const location =
    coordinates ??
    (typeof parsedLocation === 'object' &&
    parsedLocation !== null &&
    'latitude' in parsedLocation &&
    'longitude' in parsedLocation &&
    typeof parsedLocation.latitude === 'number' &&
    typeof parsedLocation.longitude === 'number'
      ? (parsedLocation as GeoCoordinates)
      : null);

  const permission = await Notifications.getPermissionsAsync();
  if (!permission.granted || !location) {
    return 0;
  }
  const preferences = athanPreferences ?? (await readAthanPreferences());
  const now = new Date();
  const method = settings.method;
  const madhab = settings.madhab;

  const availableChannels =
    Platform.OS === 'android' ? await ensureAndroidAthanChannels() : new Set<AthanSound>();
  await registerPrayerNotificationActions();
  const delivery = await getPrayerNotificationDelivery();

  let scheduledPrayerCount = 0;
  for (let dayOffset = 0; dayOffset < tokens.time.notificationDays; dayOffset += 1) {
    const date = dateOffset(now, dayOffset);
    const day = calculatePrayerDay(location, date, method, madhab);
    for (const prayer of day.prayers) {
      if (settings.notificationsEnabled && preferences[prayer.key] && prayer.time > now) {
        const sound = settings.athanSound;
        const channelId = availableChannels.has(sound) ? getAthanChannelId(sound) : undefined;
        const prayerName = i18n.t(PRAYER_LABEL_KEYS[prayer.key], { lng: settings.lang });
        const time = new Intl.DateTimeFormat(settings.lang, {
          hour: 'numeric',
          minute: '2-digit',
        }).format(prayer.time);
        await Notifications.scheduleNotificationAsync({
          content: {
            title: i18n.t('notifications.title', {
              lng: settings.lang,
              prayer: prayerName,
            }),
            body: i18n.t('notifications.body', {
              lng: settings.lang,
              time,
            }),
            sound: ATHAN_SOUND_FILES[sound],
            color: tokens.colors.light.primary,
            categoryIdentifier: PRAYER_ATHAN_CATEGORY_ID,
            data: { url: `/athan?prayer=${prayer.key}`, athanSound: sound },
            priority:
              sound === 'silent'
                ? Notifications.AndroidNotificationPriority.LOW
                : Notifications.AndroidNotificationPriority.HIGH,
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: prayer.time,
            delivery,
            ...(channelId ? { channelId } : {}),
          },
        });
        scheduledPrayerCount += 1;
      }
    }

    if (settings.azkarReminders) {
      const fajr = day.prayers[0]?.time;
      const maghrib = day.prayers.find((prayer) => prayer.key === 'maghrib')?.time;
      if (fajr && maghrib) {
        const morningTime = new Date(
          fajr.getTime() +
            tokens.count.azkarReminderOffsetMinutes * tokens.time.millisecondsPerMinute,
        );
        const eveningTime = new Date(
          maghrib.getTime() -
            tokens.count.azkarReminderOffsetMinutes * tokens.time.millisecondsPerMinute,
        );
        for (const [reminderTime, category] of [
          [morningTime, 'morning'],
          [eveningTime, 'evening'],
        ] as const) {
          if (reminderTime > now) {
            await Notifications.scheduleNotificationAsync({
              content: {
                title: i18n.t(`azkar.categories.${category}`, { lng: settings.lang }),
                body: i18n.t(`azkar.reminderBody.${category}`, { lng: settings.lang }),
                sound: true,
                data: { url: `/azkar/${category}` },
              },
              trigger: {
                type: Notifications.SchedulableTriggerInputTypes.DATE,
                date: reminderTime,
              },
            });
          }
        }
      }
    }
  }
  return scheduledPrayerCount;
}

let scheduledSyncTimer: ReturnType<typeof setTimeout> | null = null;

export function cancelScheduledNotificationSync(): void {
  if (scheduledSyncTimer) {
    clearTimeout(scheduledSyncTimer);
    scheduledSyncTimer = null;
  }
}

export function scheduleNotificationSync(
  coordinates?: GeoCoordinates | null,
  preferences?: AthanPreferences,
): void {
  cancelScheduledNotificationSync();
  scheduledSyncTimer = setTimeout(() => {
    scheduledSyncTimer = null;
    void syncNotifications(coordinates, preferences).catch((error: unknown) => {
      console.error('Unable to reschedule notifications.', error);
    });
  }, tokens.motion.notificationDebounce);
}
