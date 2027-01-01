import { describe, expect, it } from 'vitest';
import {
  DISMISS_ATHAN_NOTIFICATION_ACTION,
  getNotificationResponseRoute,
  OPEN_ATHAN_NOTIFICATION_ACTION,
} from './routes';

describe('notification routes', () => {
  it('routes a notification tap and the open action to the relevant athan screen', () => {
    expect(
      getNotificationResponseRoute(
        'default',
        'default',
        '/athan?prayer=isha',
        'athan-notification-1',
        'makkah',
      ),
    ).toMatchObject({
      href: {
        pathname: '/athan',
        params: {
          prayer: 'isha',
          notificationId: 'athan-notification-1',
          notificationSound: 'makkah',
        },
      },
      dismissNotification: false,
    });

    expect(
      getNotificationResponseRoute(
        OPEN_ATHAN_NOTIFICATION_ACTION,
        'default',
        '/athan?prayer=isha',
        'athan-notification-1',
      ),
    ).toMatchObject({ href: { pathname: '/athan' }, dismissNotification: false });
  });

  it('routes the stop action to prayer and marks the notification for dismissal', () => {
    expect(
      getNotificationResponseRoute(
        DISMISS_ATHAN_NOTIFICATION_ACTION,
        'default',
        '/athan?prayer=isha',
        'athan-notification-1',
      ),
    ).toMatchObject({
      href: '/(tabs)/prayer',
      dismissNotification: true,
    });
  });

  it('ignores unknown action identifiers', () => {
    expect(
      getNotificationResponseRoute('unknown-action', 'default', '/athan?prayer=isha'),
    ).toBeNull();
  });
});
