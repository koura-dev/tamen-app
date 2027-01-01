const apiBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL?.trim() ?? '';

function isValidBaseUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

if (apiBaseUrl && !isValidBaseUrl(apiBaseUrl)) {
  throw new Error('EXPO_PUBLIC_API_BASE_URL must be an absolute HTTP(S) URL.');
}

function enabled(value: string | undefined): boolean {
  return value?.trim().toLowerCase() === 'true';
}

export const env = {
  apiBaseUrl: apiBaseUrl || null,
  remotePrayerEnabled: enabled(process.env.EXPO_PUBLIC_REMOTE_PRAYER),
} as const;
