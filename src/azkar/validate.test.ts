import { describe, expect, it } from 'vitest';
import morning from './data/morning.json';
import { validateCategory } from './validate';

describe('azkar source validation', () => {
  it('accepts bundled items with source, reference, grade, and repeat data', () => {
    expect(validateCategory(morning)).toEqual([]);
  });

  it('rejects items missing their reference or accepted grade', () => {
    const [first, ...rest] = morning.items;
    if (!first) {
      throw new Error('Expected the bundled morning category to contain an item.');
    }
    const invalidItem = { ...first };
    Reflect.deleteProperty(invalidItem, 'textSource');
    Reflect.deleteProperty(invalidItem, 'reference');
    Reflect.deleteProperty(invalidItem, 'grade');
    const invalid = {
      ...morning,
      items: [invalidItem, ...rest],
    };

    expect(validateCategory(invalid)).toEqual(
      expect.arrayContaining([
        expect.stringContaining('has no hadith or Quran reference'),
        expect.stringContaining('has no text source'),
        expect.stringContaining('must have an accepted grade'),
      ]),
    );
  });
});
