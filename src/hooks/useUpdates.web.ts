export const isEnabled = false;

export async function reloadAsync(): Promise<void> {
  if (typeof window !== 'undefined') {
    window.location.reload();
  }
}

export async function checkForUpdateAsync(): Promise<{ isAvailable: boolean }> {
  return { isAvailable: false };
}

export async function fetchUpdateAsync(): Promise<{ isNew: boolean }> {
  return { isNew: false };
}

export function addListener(listener: (update: { isAvailable: boolean }) => void): { remove: () => void } {
  return { remove: () => {} };
}