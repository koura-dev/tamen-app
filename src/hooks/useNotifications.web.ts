type NotificationPermissionsStatus = {
  granted: boolean;
  canAskAgain: boolean;
  status: 'granted' | 'denied' | 'undetermined';
  expires: Date | null;
};

type NotificationTrigger =
  | { type: 'date'; date: Date; channelId?: string; delivery?: 'alarmClock' | 'bestEffort' }
  | { type: 'timeInterval'; seconds: number; channelId?: string; repeats?: boolean }
  | { type: 'push' }
  | { type: 'daily'; hour: number; minute: number; channelId?: string; repeats?: boolean }
  | { type: 'weekly'; dayOfWeek: number; hour: number; minute: number; channelId?: string; repeats?: boolean }
  | { type: 'monthly'; dayOfMonth: number; hour: number; minute: number; channelId?: string; repeats?: boolean }
  | { type: 'yearly'; month: number; dayOfMonth: number; hour: number; minute: number; channelId?: string; repeats?: boolean };

type NotificationContentInput = {
  title?: string;
  body?: string;
  data?: Record<string, unknown>;
  sound?: string | boolean | null;
  badge?: number;
  categoryIdentifier?: string;
  threadIdentifier?: string;
  mutableContent?: boolean;
  priority?: number;
  color?: string;
  subtitle?: string;
  summaryArgument?: string;
  summaryArgumentCount?: number;
};

type NotificationRequestInput = {
  identifier?: string;
  content: NotificationContentInput;
  trigger: NotificationTrigger | null;
};

export type NotificationResponse = {
  actionIdentifier: string;
  notification: {
    request: {
      identifier: string;
      content: NotificationContentInput;
      trigger: NotificationTrigger | null;
    };
  };
  userText?: string;
};

type NotificationSubscription = {
  remove: () => void;
};

const responseListeners: Array<(response: NotificationResponse) => void> = [];
let notificationPermission: NotificationPermissionsStatus = {
  granted: false,
  canAskAgain: true,
  status: 'undetermined',
  expires: null,
};

function createMockNotification(
  content: NotificationContentInput,
  trigger: NotificationTrigger | null,
): NotificationResponse {
  return {
    actionIdentifier: 'default',
    notification: {
      request: {
        identifier: Math.random().toString(36).slice(2),
        content,
        trigger,
      },
    },
  };
}

export async function getPermissionsAsync(): Promise<NotificationPermissionsStatus> {
  if (typeof window === 'undefined') return notificationPermission;
  if (!('Notification' in window)) {
    return { granted: false, canAskAgain: false, status: 'denied', expires: null };
  }
  const status = Notification.permission;
  const mapped: NotificationPermissionsStatus['status'] =
    status === 'default' ? 'undetermined' : status;
  notificationPermission = {
    granted: status === 'granted',
    canAskAgain: status !== 'denied',
    status: mapped,
    expires: null,
  };
  return notificationPermission;
}

export async function requestPermissionsAsync(): Promise<NotificationPermissionsStatus> {
  if (typeof window === 'undefined') return notificationPermission;
  if (!('Notification' in window)) {
    return { granted: false, canAskAgain: false, status: 'denied', expires: null };
  }
  const permission = await Notification.requestPermission();
  const mapped: NotificationPermissionsStatus['status'] =
    permission === 'default' ? 'undetermined' : permission;
  notificationPermission = {
    granted: permission === 'granted',
    canAskAgain: permission !== 'denied',
    status: mapped,
    expires: null,
  };
  return notificationPermission;
}

export async function scheduleNotificationAsync(request: NotificationRequestInput): Promise<string> {
  if (typeof window === 'undefined') return 'mock-id';
  const permission = await getPermissionsAsync();
  if (!permission.granted) throw new Error('Notification permission not granted');
  const id = request.identifier || Math.random().toString(36).slice(2);
  if (request.trigger && request.trigger.type === 'date') {
    const delay = request.trigger.date.getTime() - Date.now();
    if (delay > 0) {
      setTimeout(() => {
        if (Notification.permission === 'granted') {
          const notification = new Notification(request.content.title || '', {
            body: request.content.body,
            icon: '/assets/icon.png',
            data: request.content.data,
            tag: id,
          });
          notification.onclick = () => {
            window.focus();
            const response = createMockNotification(request.content, request.trigger);
            responseListeners.forEach((listener) => listener(response));
            notification.close();
          };
          if (request.content.sound && typeof request.content.sound === 'string') {
            new Audio(request.content.sound).play().catch(() => {});
          }
        }
      }, delay);
    }
  }
  return id;
}

export async function setNotificationHandler(_handler: {
  handleNotification: (notification: unknown) => Promise<{
    shouldShowAlert?: boolean;
    shouldPlaySound: boolean;
    shouldSetBadge: boolean;
    shouldShowBanner: boolean;
    shouldShowList: boolean;
  }>;
}): Promise<void> {
  return;
}

export async function setNotificationChannelAsync(
  channelId: string,
  _channel: unknown,
): Promise<string | null> {
  return channelId;
}

export async function deleteNotificationChannelAsync(_channelId: string): Promise<void> {
  return;
}

export async function setNotificationCategoryAsync(
  _categoryId: string,
  _actions: unknown[],
): Promise<void> {
  return;
}

export async function deleteNotificationCategoryAsync(_categoryId: string): Promise<void> {
  return;
}

export function addNotificationReceivedListener(
  _listener: (notification: unknown) => void,
): NotificationSubscription {
  return { remove: () => {} };
}

export function addNotificationResponseReceivedListener(
  listener: (response: NotificationResponse) => void,
): NotificationSubscription {
  responseListeners.push(listener);
  return {
    remove: () => {
      const index = responseListeners.indexOf(listener);
      if (index >= 0) responseListeners.splice(index, 1);
    },
  };
}

export async function getLastNotificationResponseAsync(): Promise<NotificationResponse | null> {
  return null;
}

export async function clearLastNotificationResponseAsync(): Promise<void> {
  return;
}

export async function getExpoPushTokenAsync(): Promise<{ data: string }> {
  return { data: 'web-mock-token' };
}

export async function getDevicePushTokenAsync(): Promise<{ data: string; type: string }> {
  return { data: 'web-mock-token', type: 'web' };
}

export const SchedulableTriggerInputTypes = {
  DATE: 'date',
  TIME_INTERVAL: 'timeInterval',
  PUSH: 'push',
  DAILY: 'daily',
  WEEKLY: 'weekly',
  MONTHLY: 'monthly',
  YEARLY: 'yearly',
} as const;

export const AndroidImportance = {
  NONE: 0,
  MIN: 1,
  LOW: 2,
  DEFAULT: 3,
  HIGH: 4,
  MAX: 5,
} as const;

export const AndroidNotificationPriority = {
  MIN: -2,
  LOW: -1,
  DEFAULT: 0,
  HIGH: 1,
  MAX: 2,
} as const;

export const AndroidAudioUsage = {
  ALARM: 'alarm',
  NOTIFICATION: 'notification',
  MEDIA: 'media',
} as const;

export const AndroidAudioContentType = {
  MUSIC: 'music',
  SONIFICATION: 'sonification',
  SPEECH: 'speech',
} as const;

export const DEFAULT_ACTION_IDENTIFIER = 'default';
export const DISMISS_ACTION_IDENTIFIER = 'dismiss';

export async function cancelAllScheduledNotificationsAsync(): Promise<void> {
  return;
}
export async function cancelScheduledNotificationAsync(_identifier: string): Promise<void> {
  return;
}
export async function dismissNotificationAsync(_identifier: string): Promise<void> {
  return;
}
export async function dismissAllNotificationsAsync(): Promise<void> {
  return;
}
export async function getPresentedNotificationsAsync(): Promise<unknown[]> {
  return [];
}
