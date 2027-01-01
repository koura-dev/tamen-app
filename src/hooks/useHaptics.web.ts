export const ImpactFeedbackStyle = {
  Light: 'light',
  Medium: 'medium',
  Heavy: 'heavy',
  Soft: 'soft',
  Rigid: 'rigid',
} as const;

export type ImpactFeedbackStyle =
  (typeof ImpactFeedbackStyle)[keyof typeof ImpactFeedbackStyle];

export const NotificationFeedbackType = {
  Success: 'success',
  Warning: 'warning',
  Error: 'error',
} as const;

export type NotificationFeedbackType =
  (typeof NotificationFeedbackType)[keyof typeof NotificationFeedbackType];

export async function impactAsync(style: ImpactFeedbackStyle = ImpactFeedbackStyle.Light): Promise<void> {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return;
  if ('vibrate' in navigator) {
    const patterns: Record<ImpactFeedbackStyle, number | number[]> = {
      light: 10,
      medium: 20,
      heavy: 30,
      soft: [10, 50, 10],
      rigid: [20, 50, 20],
    };
    navigator.vibrate(patterns[style] || 10);
  }
}

export async function notificationAsync(
  type: NotificationFeedbackType = NotificationFeedbackType.Success,
): Promise<void> {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return;
  if ('vibrate' in navigator) {
    const patterns: Record<NotificationFeedbackType, number | number[]> = {
      success: [10, 50, 10],
      warning: [20, 50, 20, 50, 20],
      error: [30, 50, 30, 50, 30],
    };
    navigator.vibrate(patterns[type]);
  }
}

export async function selectionAsync(): Promise<void> {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return;
  if ('vibrate' in navigator) {
    navigator.vibrate(5);
  }
}
