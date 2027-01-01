import { describe, expect, it } from 'vitest';
import { parseLastRead } from './useLastRead';

describe('parseLastRead', () => {
  it('accepts a position inside the bundled Quran', () => {
    expect(parseLastRead({ surah: 2, verse: 255 })).toEqual({ surah: 2, verse: 255 });
  });

  it('rejects invalid surah and verse numbers', () => {
    expect(parseLastRead({ surah: 115, verse: 1 })).toBeNull();
    expect(parseLastRead({ surah: 1, verse: 8 })).toBeNull();
    expect(parseLastRead({ surah: 2, verse: 0 })).toBeNull();
  });
});
