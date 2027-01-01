import { describe, expect, it } from 'vitest';
import { getQuranReciter, QURAN_RECITERS } from './reciters';

describe('Quran reciters', () => {
  it('uses one definition for the selected reciter label and audio URL', () => {
    const alafasy = getQuranReciter('alafasy');
    expect(alafasy.labelKey).toBe('quran.reciterAlafasy');
    expect(alafasy.getAudioUrl(7)).toContain('mishary-alafasy');
    expect(alafasy.getAudioUrl(7)).toMatch(/\/007\.mp3$/);

    const abdulBaset = getQuranReciter('abdulBasetMujawwad');
    expect(abdulBaset.labelKey).toBe('quran.reciterAbdulBaset');
    expect(abdulBaset.getAudioUrl(7)).toContain('abdulbasit-abdulsamad');
  });

  it('provides a complete supported reciter selection', () => {
    expect(Object.keys(QURAN_RECITERS)).toEqual([
      'alafasy',
      'abdulBasetMujawwad',
      'sudais',
      'shuraim',
      'maherMuaiqly',
      'saadGhamdi',
      'ahmadHudhaifi',
      'abubakrShatri',
      'minshawi',
      'tablawi',
      'husary',
    ]);
  });
});
