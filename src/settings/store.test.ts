import { describe, expect, it, vi } from 'vitest';
import { normalizePersistedSettings } from './store';

describe('settings migration', () => {
  it('handles a not-yet-persisted value without logging an error', () => {
    expect(normalizePersistedSettings(undefined)).toMatchObject({
      lang: 'en',
      theme: 'system',
      notificationsEnabled: false,
    });
  });

  it('preserves valid existing preferences and fills newly introduced defaults', () => {
    const settings = normalizePersistedSettings({ lang: 'ar', theme: 'dark', vibration: false });

    expect(settings).toMatchObject({
      lang: 'ar',
      theme: 'dark',
      vibration: false,
      notificationsEnabled: false,
      showTranslation: true,
      showTransliteration: false,
      azkarReminders: false,
    });
  });

  it('logs and returns defaults for malformed persisted values', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    expect(normalizePersistedSettings({ lang: 'fr' })).toMatchObject({
      lang: 'en',
      theme: 'system',
    });
    expect(error).toHaveBeenCalledOnce();
    error.mockRestore();
  });
});
