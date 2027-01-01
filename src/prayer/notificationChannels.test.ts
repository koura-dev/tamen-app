import { describe, expect, it } from 'vitest';
import { ATHAN_SOUND_FILES, createAthanChannelOptions } from './notificationChannels';

const channelValues = {
  importance: { low: 4, high: 6 },
  usage: { alarm: 4, notification: 5 },
  contentType: { music: 2, sonification: 4 },
} as const;

describe('athan notification channel options', () => {
  it('creates fully populated options without nullish fields for each sound', () => {
    for (const sound of ['makkah', 'madinah', 'beep', 'silent'] as const) {
      const options = createAthanChannelOptions(sound, `Prayer · ${sound}`, channelValues);

      expect(options.name).toBe(`Prayer · ${sound}`);
      expect(options.sound).toBe(ATHAN_SOUND_FILES[sound]);
      expect(options.sound.length).toBeGreaterThan(0);
      expect(options.importance).toBe(sound === 'silent' ? 4 : 6);
      expect(options.audioAttributes).toEqual({
        usage: sound === 'makkah' ? 4 : 5,
        contentType: sound === 'makkah' ? 2 : 4,
        flags: {
          enforceAudibility: false,
          requestHardwareAudioVideoSynchronization: false,
        },
      });
      expect(options.vibrationPattern).toEqual(
        sound === 'silent' ? [] : [0, 120, 120, 120],
      );
      expect(options.enableVibrate).toBe(sound !== 'silent');
      expect(JSON.stringify(options)).not.toContain('null');
    }
  });
});
