let wakeLock: WakeLockSentinel | null = null;

export async function activateKeepAwake(_tag?: string): Promise<void> {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return;
  try {
    if ('wakeLock' in navigator) {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => {
        wakeLock = null;
      });
    }
  } catch (error) {
    console.warn('Wake Lock API not supported or denied:', error);
  }
}

export const activateKeepAwakeAsync = activateKeepAwake;

export async function deactivateKeepAwake(_tag?: string): Promise<void> {
  if (wakeLock) {
    try {
      await wakeLock.release();
      wakeLock = null;
    } catch (error) {
      console.warn('Failed to release wake lock:', error);
    }
  }
}

export function useKeepAwake(_tag?: string): void {
  // No-op hook on web/desktop; use activateKeepAwakeAsync if needed
}
