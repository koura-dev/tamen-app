import { surahMetadataSchema, surahTextSchema } from '../data/schemas';

type QuranValidation = {
  errors: string[];
  blockers: string[];
};

export function validateQuranData(metadataValue: unknown, textValues: unknown[]): QuranValidation {
  const errors: string[] = [];
  const blockers: string[] = [];
  const metadataResult = Array.isArray(metadataValue)
    ? surahMetadataSchema.array().safeParse(metadataValue)
    : null;

  if (!metadataResult?.success) {
    const details =
      metadataResult && !metadataResult.success
        ? metadataResult.error.issues.map((issue) => issue.message).join('; ')
        : 'Surah metadata must be an array.';
    return { errors: [details], blockers };
  }

  const metadata = metadataResult.data;
  const metadataById = new Map<number, (typeof metadata)[number]>();
  for (const surah of metadata) {
    if (metadataById.has(surah.id)) {
      errors.push(`Duplicate surah metadata id ${surah.id}.`);
    }
    metadataById.set(surah.id, surah);
    if (surah.status === 'TODO(import)') {
      blockers.push(`Surah ${surah.id} metadata has not been imported from a vetted source.`);
    }
  }
  if (metadata.length !== 114) {
    blockers.push(`Surah metadata is incomplete (${metadata.length}/114 entries).`);
  }

  const textById = new Map<number, (typeof surahTextSchema)['_output']>();
  for (const [index, value] of textValues.entries()) {
    const result = surahTextSchema.safeParse(value);
    if (!result.success) {
      errors.push(`Surah text record ${index + 1} is invalid: ${result.error.issues.map((issue) => issue.message).join('; ')}`);
      continue;
    }
    const text = result.data;
    if (textById.has(text.id)) {
      errors.push(`Duplicate Quran text record for surah ${text.id}.`);
      continue;
    }
    textById.set(text.id, text);

    const surah = metadataById.get(text.id);
    if (!surah) {
      errors.push(`Quran text exists for unknown surah ${text.id}.`);
      continue;
    }
    if (text.verses.length === 0 && text.status === 'TODO(import)') {
      blockers.push(`Surah ${text.id} has no imported verse text.`);
      continue;
    }
    if (text.verses.length !== surah.versesCount) {
      errors.push(
        `Surah ${text.id} has ${text.verses.length} verses; expected ${surah.versesCount}.`,
      );
      continue;
    }
    for (const [index, verse] of text.verses.entries()) {
      if (verse.number !== index + 1) {
        errors.push(`Surah ${text.id} has a non-sequential verse number at position ${index + 1}.`);
      }
    }
  }

  for (const surah of metadata) {
    if (!textById.has(surah.id)) {
      blockers.push(`Surah ${surah.id} text file is missing.`);
    }
  }

  return { errors, blockers: [...new Set(blockers)] };
}
