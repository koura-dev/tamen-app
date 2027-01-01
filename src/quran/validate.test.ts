import { describe, expect, it } from 'vitest';
import { validateQuranData } from './validate';

describe('Quran data validation', () => {
  it('keeps the import seed structurally valid while reporting missing licensed text as a blocker', () => {
    const result = validateQuranData(
      [
        {
          id: 1,
          nameArabic: 'الفَاتِحَة',
          nameEnglish: 'The Opening',
          nameTransliterated: 'Al-Fatihah',
          revelation: 'meccan',
          versesCount: 7,
          juzStart: 1,
          status: 'TODO(import)',
        },
      ],
      [{ id: 1, verses: [], status: 'TODO(import)' }],
    );

    expect(result.errors).toEqual([]);
    expect(result.blockers).toContain('Surah 1 has no imported verse text.');
    expect(result.blockers).toContain('Surah metadata is incomplete (1/114 entries).');
  });

  it('rejects verse counts that do not match the surah metadata', () => {
    const result = validateQuranData(
      [
        {
          id: 1,
          nameArabic: 'الفَاتِحَة',
          nameEnglish: 'The Opening',
          nameTransliterated: 'Al-Fatihah',
          revelation: 'meccan',
          versesCount: 1,
          juzStart: 1,
        },
      ],
      [{ id: 1, verses: [{ number: 2, arabic: 'sample' }] }],
    );

    expect(result.errors).toContain('Surah 1 has a non-sequential verse number at position 1.');
    expect(result.blockers).toContain('Surah metadata is incomplete (1/114 entries).');
  });
});
