import type { AthanSound } from '../settings/store';
import { tokens } from '../theme/tokens';
import i18n from '../i18n';
import {
  DISMISS_ATHAN_NOTIFICATION_ACTION,
  OPEN_ATHAN_NOTIFICATION_ACTION,
} from '../navigation/routes';

export type AthanPreferences = Record<PrayerKey, boolean>;

export type PrayerKey = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export const ATHAN_PREFERENCES_KEY = 'athan_preferences';
export const PRAYER_ATHAN_CATEGORY_ID = 'prayer_athan_v1';

export const DEFAULT_ATHAN_PREFERENCES: AthanPreferences = {
  fajr: true,
  dhuhr: true,
  asr: true,
  maghrib: true,
  isha: true,
};

const PRAYER_LABEL_KEYS: Record<PrayerKey, string> = {
  fajr: 'prayerNames.fajr',
  dhuhr: 'prayerNames.dhuhr',
  asr: 'prayerNames.asr',
  maghrib: 'prayerNames.maghrib',
  isha: 'prayerNames.isha',
};

const ATHAN_SOUND_FILES: Record<AthanSound, string> = {
  makkah: '/assets/audio/athan_makkah.mp3',
  madinah: 'https://download.quranicaudio.com/adhans/madinah.mp3',
  beep: '',
  silent: '',
};

export async function readAthanPreferences(): Promise<AthanPreferences> {
  if (typeof window === 'undefined') return DEFAULT_ATHAN_PREFERENCES;
  try {
    const stored = localStorage.getItem(ATHAN_PREFERENCES_KEY);
    if (!stored) return DEFAULT_ATHAN_PREFERENCES;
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
  } catch {
    return DEFAULT_ATHAN_PREFERENCES;
  }
}

export async function writeAthanPreferences(preferences: AthanPreferences): Promise<void> {
  if (typeof window === 'undefined') return;
  localStorage.setItem(ATHAN_PREFERENCES_KEY, JSON.stringify(preferences));
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  if (!('Notification' in window)) return false;
  
  const permission = await Notification.requestPermission();
  return permission === 'granted';
}

export async function hasNotificationPermission(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  if (!('Notification' in window)) return false;
  return Notification.permission === 'granted';
}

export async function registerPrayerNotificationActions(): Promise<void> {
  // No-op on web - actions are handled via notification click events
  return;
}
async function getPrayerNotificationDelivery(): Promise<'alarmClock' | 'bestEffort'> {
  return 'bestEffort';
}

let syncQueue: Promise<void> = Promise.resolve();

export async function syncNotifications(
  coordinates?: { latitude: number; longitude: number } | null,
  athanPreferences?: AthanPreferences,
): Promise<number> {
  const operation = syncQueue.then(() => syncNotificationsNow(coordinates, athanPreferences));
  syncQueue = operation.then(
    () => undefined,
    () => undefined,
  );
  return operation;
}

async function syncNotificationsNow(
  coordinates?: { latitude: number; longitude: number } | null,
  athanPreferences?: AthanPreferences,
): Promise<number> {
  if (typeof window === 'undefined') return 0;
  
  const { useSettingsStore } = await import('../settings/store');
  const settings = useSettingsStore.getState();
  
  const permission = await hasNotificationPermission();
  if (!permission || !coordinates) {
    return 0;
  }
  
  const preferences = athanPreferences ?? (await readAthanPreferences());
  const now = new Date();
  
  const { dateOffset, calculatePrayerDay } = await import('./calculation');
  const method = settings.method;
  const madhab = settings.madhab;
  
  let scheduledPrayerCount = 0;
  
  for (let dayOffset = 0; dayOffset < tokens.time.notificationDays; dayOffset += 1) {
    const date = dateOffset(now, dayOffset);
    const day = calculatePrayerDay(coordinates, date, method, madhab);
    
    for (const prayer of day.prayers) {
      if (settings.notificationsEnabled && preferences[prayer.key] && prayer.time > now) {
        const sound = settings.athanSound;
        const prayerName = i18n.t(PRAYER_LABEL_KEYS[prayer.key], { lng: settings.lang });
        const time = new Intl.DateTimeFormat(settings.lang, {
          hour: 'numeric',
          minute: '2-digit',
        }).format(prayer.time);
        
        const delay = prayer.time.getTime() - now.getTime();
        if (delay > 0) {
          setTimeout(() => {
            if (Notification.permission === 'granted') {
              const notification = new Notification(
                i18n.t('notifications.title', { lng: settings.lang, prayer: prayerName }),
                {
                  body: i18n.t('notifications.body', { lng: settings.lang, time }),
                  icon: '/assets/icon.png',
                  tag: `prayer-${prayer.key}-${dayOffset}`,
                  data: { url: `/athan?prayer=${prayer.key}`, athanSound: sound },
                }
              );
              
              notification.onclick = () => {
                window.focus();
                if (notification.data?.url) {
                  window.location.href = notification.data.url;
                }
                notification.close();
              };
              
              if (sound !== 'silent' && sound !== 'beep' && ATHAN_SOUND_FILES[sound]) {
                const audio = new Audio(ATHAN_SOUND_FILES[sound]);
                audio.play().catch(() => {});
              }
            }
          }, delay);
          scheduledPrayerCount += 1;
        }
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
            const delay = reminderTime.getTime() - now.getTime();
            setTimeout(() => {
              if (Notification.permission === 'granted') {
                new Notification(
                  i18n.t(`azkar.categories.${category}`, { lng: settings.lang }),
                  {
                    body: i18n.t(`azkar.reminderBody.${category}`, { lng: settings.lang }),
                    icon: '/assets/icon.png',
                    tag: `azkar-${category}-${dayOffset}`,
                    data: { url: `/azkar/${category}` },
                  }
                ).onclick = () => {
                  window.focus();
                  window.location.href = `/azkar/${category}`;
                };
              }
            }, delay);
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
  coordinates?: { latitude: number; longitude: number } | null,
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