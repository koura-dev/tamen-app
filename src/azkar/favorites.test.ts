import { describe, expect, it } from 'vitest';
import { parseAzkarFavorites } from './useAzkarFavorites';

describe('parseAzkarFavorites', () => {
  it('keeps unique valid favorites', () => {
    expect(
      parseAzkarFavorites([
        { categoryId: 'morning', itemId: 'first' },
        { categoryId: 'morning', itemId: 'first' },
        { categoryId: 'evening', itemId: 'second' },
      ]),
    ).toEqual([
      { categoryId: 'morning', itemId: 'first' },
      { categoryId: 'evening', itemId: 'second' },
    ]);
  });

  it('rejects malformed or unknown favorites', () => {
    expect(() => parseAzkarFavorites([{ categoryId: 'unknown', itemId: 'first' }])).toThrow(
      'Stored azkar favorites have an invalid format.',
    );
  });
});
