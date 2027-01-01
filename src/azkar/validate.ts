import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { buildAzkarCategories } from '../../scripts/import-azkar';
import { AzkarCategory, AzkarCategoryId } from './types';

const CATEGORY_IDS: AzkarCategoryId[] = ['morning', 'evening', 'after-prayer', 'sleep'];

export function validateCategory(value: unknown): string[] {
  const issues: string[] = [];
  if (typeof value !== 'object' || value === null || !('id' in value) || !('items' in value)) {
    return ['Category must have an id and an items array.'];
  }
  const category = value as { id: unknown; items: unknown; copyrightNotice?: unknown };
  if (typeof category.id !== 'string' || !CATEGORY_IDS.includes(category.id as AzkarCategoryId)) {
    issues.push('Category id is not supported.');
  }
  if (!Array.isArray(category.items)) {
    return [...issues, 'Category items must be an array.'];
  }
  if (
    category.copyrightNotice !== undefined &&
    (typeof category.copyrightNotice !== 'string' || category.copyrightNotice.trim().length === 0)
  ) {
    issues.push('Category copyright notice must be a non-empty string when present.');
  }

  const ids = new Set<string>();
  for (const [index, rawItem] of category.items.entries()) {
    if (typeof rawItem !== 'object' || rawItem === null) {
      issues.push(`Item ${index + 1} must be an object.`);
      continue;
    }
    const item = rawItem as Record<string, unknown>;
    if (typeof item.id !== 'string' || item.id.trim().length === 0) {
      issues.push(`Item ${index + 1} has no id.`);
    } else if (ids.has(item.id)) {
      issues.push(`Duplicate item id "${item.id}".`);
    } else {
      ids.add(item.id);
    }
    if (typeof item.arabic !== 'string' || item.arabic.trim().length === 0) {
      issues.push(`Item ${index + 1} has no Arabic text.`);
    }
    if (typeof item.repeat !== 'number' || !Number.isInteger(item.repeat) || item.repeat < 1) {
      issues.push(`Item ${index + 1} repeat must be an integer greater than zero.`);
    }
    if (typeof item.source !== 'string' || item.source.trim().length === 0) {
      issues.push(`Item ${index + 1} has no source.`);
    }
    if (typeof item.textSource !== 'string' || item.textSource.trim().length === 0) {
      issues.push(`Item ${index + 1} has no text source.`);
    }
    if (typeof item.reference !== 'string' || item.reference.trim().length === 0) {
      issues.push(`Item ${index + 1} has no hadith or Quran reference.`);
    }
    if (item.grade !== 'sahih' && item.grade !== 'hasan') {
      issues.push(`Item ${index + 1} must have an accepted grade (sahih or hasan).`);
    }
    if (item.translation !== undefined) {
      const translation = item.translation;
      if (
        typeof translation !== 'object' ||
        translation === null ||
        !('en' in translation) ||
        typeof translation.en !== 'string' ||
        translation.en.trim().length === 0
      ) {
        issues.push(`Item ${index + 1} has an invalid English translation.`);
      }
    }
  }
  return issues;
}

async function validateFiles(): Promise<void> {
  const dataDirectory = join(process.cwd(), 'src', 'azkar', 'data');
  const expectedFiles = new Set(['morning.json', 'evening.json', 'after-prayer.json', 'sleep.json']);
  const files = await readdir(dataDirectory);
  const jsonFiles = files.filter((file) => file.endsWith('.json'));
  const errors: string[] = [];
  const allIds = new Set<string>();
  const generated = new Map(
    (await buildAzkarCategories()).map((category) => [category.id, category]),
  );

  if (
    jsonFiles.length !== expectedFiles.size ||
    jsonFiles.some((file) => !expectedFiles.has(file))
  ) {
    errors.push(`Expected exactly these category files: ${[...expectedFiles].join(', ')}.`);
  }

  for (const categoryId of CATEGORY_IDS) {
    const file = categoryId === 'after-prayer' ? 'after-prayer.json' : `${categoryId}.json`;
    let category: unknown;
    try {
      category = JSON.parse(await readFile(join(dataDirectory, file), 'utf8'));
    } catch (error: unknown) {
      errors.push(`${file}: unable to read valid JSON (${String(error)}).`);
      continue;
    }

    for (const issue of validateCategory(category)) {
      errors.push(`${file}: ${issue}`);
    }

    const expected = generated.get(categoryId);
    if (!expected || JSON.stringify(category) !== JSON.stringify(expected)) {
      errors.push(`${file}: data differs from the pinned, checksummed import sources; run npm run import:azkar.`);
    }

    if (
      typeof category === 'object' &&
      category !== null &&
      'items' in category &&
      Array.isArray(category.items)
    ) {
      for (const item of category.items) {
        if (typeof item === 'object' && item !== null && 'id' in item && typeof item.id === 'string') {
          if (allIds.has(item.id)) {
            errors.push(`${file}: duplicate id "${item.id}" across categories.`);
          }
          allIds.add(item.id);
        }
      }
    }
  }

  if (errors.length > 0) {
    throw new Error(errors.join('\n'));
  }
  console.log(`Validated ${jsonFiles.length} azkar category files against their pinned sources.`);
}

if (process.argv[1]?.endsWith('validate.ts')) {
  void validateFiles().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  });
}

export type { AzkarCategory };
