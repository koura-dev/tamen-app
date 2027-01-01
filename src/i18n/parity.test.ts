import { describe, expect, it } from 'vitest';
import en from './en.json';
import ar from './ar.json';

function leafKeys(value: unknown, path = ''): string[] {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return path ? [path] : [];
  }
  return Object.entries(value).flatMap(([key, child]) =>
    leafKeys(child, path ? `${path}.${key}` : key),
  );
}

const pluralKeyPattern = /^(.*)_(zero|one|two|few|many|other)$/;

function canonicalKeys(keys: string[]): string[] {
  return [...new Set(keys.map((key) => key.replace(pluralKeyPattern, '$1')))].sort();
}

function pluralGroups(keys: string[]): Map<string, Set<string>> {
  const groups = new Map<string, Set<string>>();

  for (const key of keys) {
    const match = key.match(pluralKeyPattern);
    if (!match) continue;

    const [, base, category] = match;
    const categories = groups.get(base) ?? new Set<string>();
    categories.add(category);
    groups.set(base, categories);
  }

  return groups;
}

describe('i18n resources', () => {
  it('keeps English and Arabic translation keys in parity, including plural groups', () => {
    const englishKeys = leafKeys(en);
    const arabicKeys = leafKeys(ar);
    const english = canonicalKeys(englishKeys);
    const arabic = canonicalKeys(arabicKeys);

    expect(arabic).toEqual(english);

    const pluralCategories = {
      en: new Set(['one', 'other']),
      ar: new Set(['zero', 'one', 'two', 'few', 'many', 'other']),
    };
    const englishGroups = pluralGroups(englishKeys);
    const arabicGroups = pluralGroups(arabicKeys);

    expect([...englishGroups.keys()].sort()).toEqual([...arabicGroups.keys()].sort());
    for (const [key, categories] of englishGroups) {
      expect([...categories].sort(), `English plural forms for ${key}`).toEqual(
        [...pluralCategories.en].sort(),
      );
    }
    for (const [key, categories] of arabicGroups) {
      expect([...categories].sort(), `Arabic plural forms for ${key}`).toEqual(
        [...pluralCategories.ar].sort(),
      );
    }
  });
});
