import type { AthanSound } from '../settings/store';

export const ATHAN_SOUND_FILES: Record<AthanSound, string> = {
  makkah: 'athan_makkah.mp3',
  madinah: 'default',
  beep: 'default',
  silent: 'silent.wav',
};

interface ChannelValues<TImportance extends number, TUsage extends number, TContentType extends number> {
  importance: {
    low: TImportance;
    high: TImportance;
  };
  usage: {
    alarm: TUsage;
    notification: TUsage;
  };
  contentType: {
    music: TContentType;
    sonification: TContentType;
  };
}

export function createAthanChannelOptions<
  TImportance extends number,
  TUsage extends number,
  TContentType extends number,
>(
  sound: AthanSound,
  name: string,
  values: ChannelValues<TImportance, TUsage, TContentType>,
) {
  const isSilent = sound === 'silent';

  return {
    name,
    importance: isSilent ? values.importance.low : values.importance.high,
    sound: ATHAN_SOUND_FILES[sound],
    audioAttributes: {
      usage: sound === 'makkah' ? values.usage.alarm : values.usage.notification,
      contentType:
        sound === 'makkah' ? values.contentType.music : values.contentType.sonification,
      flags: {
        enforceAudibility: false,
        requestHardwareAudioVideoSynchronization: false,
      },
    },
    vibrationPattern: isSilent ? [] : [0, 120, 120, 120],
    enableVibrate: !isSilent,
  };
}
