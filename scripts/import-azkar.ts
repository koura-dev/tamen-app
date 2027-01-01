import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { azkarCategorySchema, surahTextSchema } from '../src/data/schemas';
import type { AzkarCategory, AzkarCategoryId, AzkarItem } from '../src/azkar/types';

const ROOT = process.cwd();
const OPEN_AZKAR_COMMIT = 'e88933583a2348c4d60e766de682a1d30193f785';
const OPEN_AZKAR_SHA256 = '88e3f6cb298b2b8b3749d23e180d9ae2d1776742854c7039563dc0a2c8c22e1e';
const OPEN_AZKAR_SOURCE_PATH = join(ROOT, 'scripts', 'azkar-source', '1_athkar.json');
const QURAN_DATA_PATH = join(ROOT, 'src', 'quran', 'data');
const CATEGORY_IDS: AzkarCategoryId[] = ['morning', 'evening', 'after-prayer', 'sleep'];

type SourceDhikr = {
  id: string;
  text: string;
  counter: number;
};

type SourceQuranChecksums = {
  generatedFiles?: Record<string, string>;
};

function sha256(contents: Buffer): string {
  return createHash('sha256').update(contents).digest('hex');
}

async function readJson(path: string): Promise<unknown> {
  return JSON.parse(await readFile(path, 'utf8')) as unknown;
}

async function loadSourceDhikrs(): Promise<Map<string, SourceDhikr>> {
  const contents = await readFile(OPEN_AZKAR_SOURCE_PATH);
  const actualHash = sha256(contents);
  if (actualHash !== OPEN_AZKAR_SHA256) {
    throw new Error(
      `open-azkar source checksum mismatch: expected ${OPEN_AZKAR_SHA256}, got ${actualHash}.`,
    );
  }

  const parsed: unknown = JSON.parse(contents.toString('utf8'));
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw new Error('open-azkar source must be an object of category arrays.');
  }

  const records = new Map<string, SourceDhikr>();
  for (const value of Object.values(parsed)) {
    if (!Array.isArray(value)) {
      continue;
    }
    for (const rawItem of value) {
      if (
        typeof rawItem !== 'object' ||
        rawItem === null ||
        !('id' in rawItem) ||
        !('text' in rawItem) ||
        !('counter' in rawItem)
      ) {
        continue;
      }
      const item = rawItem as Record<string, unknown>;
      if (
        typeof item.id === 'string' &&
        typeof item.text === 'string' &&
        typeof item.counter === 'number' &&
        Number.isInteger(item.counter) &&
        item.counter > 0
      ) {
        records.set(item.id, {
          id: item.id,
          text: item.text,
          counter: item.counter,
        });
      }
    }
  }
  return records;
}

async function loadQuranSource(surahId: number) {
  const checksums = (await readJson(join(QURAN_DATA_PATH, 'checksums.json'))) as SourceQuranChecksums;
  const relativePath = `surah/${surahId}.json`;
  const expectedHash = checksums.generatedFiles?.[relativePath];
  if (!expectedHash) {
    throw new Error(`Tanzil checksum is missing for ${relativePath}.`);
  }

  const filePath = join(QURAN_DATA_PATH, 'surah', `${surahId}.json`);
  const contents = await readFile(filePath);
  const actualHash = sha256(contents);
  if (actualHash !== expectedHash) {
    throw new Error(`Tanzil source checksum mismatch for ${relativePath}.`);
  }

  const surah = surahTextSchema.parse(JSON.parse(contents.toString('utf8')));
  if (surah.id !== surahId || !surah.copyrightNotice) {
    throw new Error(`Tanzil source ${relativePath} is missing its expected id or copyright notice.`);
  }
  return surah;
}

function getSourceItem(source: Map<string, SourceDhikr>, id: string): SourceDhikr {
  const item = source.get(id);
  if (!item || item.text.trim().length === 0) {
    throw new Error(`Required open-azkar item ${id} is missing or empty.`);
  }
  return item;
}

function beforeFirstSentence(text: string): string {
  const end = text.indexOf('.');
  if (end < 0) {
    throw new Error('Expected sentence boundary in the pinned open-azkar source.');
  }
  return text.slice(0, end + 1).trim();
}

function splitRepeatAnnotation(text: string): [string, string] {
  const match = /^(.*?)\s*\([^)]*\)\s*(.*)$/.exec(text);
  if (!match || !match[1].trim() || !match[2].trim()) {
    throw new Error('Expected a repeat annotation between two source text segments.');
  }
  return [match[1].trim(), match[2].trim()];
}

function parenthesizedText(text: string): string {
  const match = /^\(([^)]*)\)/.exec(text);
  if (!match?.[1]?.trim()) {
    throw new Error('Expected a parenthesized source text segment.');
  }
  return match[1].trim();
}

function hadithItem(
  id: string,
  arabic: string,
  repeat: number,
  reference: string,
  grade: 'sahih' | 'hasan',
): AzkarItem {
  return {
    id,
    arabic,
    repeat,
    source: 'Sunnah.com',
    textSource: 'open-azkar (CC0 1.0)',
    reference,
    grade,
  };
}

function quranItem(
  id: string,
  arabic: string,
  repeat: number,
  quranReference: string,
  hadithReference: string,
  grade: 'sahih' | 'hasan',
): AzkarItem {
  return {
    id,
    arabic,
    repeat,
    source: 'Tanzil Project; Sunnah.com',
    textSource: 'Tanzil Project (CC BY 3.0)',
    reference: `${quranReference}; ${hadithReference}`,
    grade,
  };
}

function surahText(surah: Awaited<ReturnType<typeof loadQuranSource>>): string {
  return surah.verses.map((verse) => verse.arabic).join('\n');
}

function makeQulItems(
  source: Map<string, SourceDhikr>,
  quranById: Map<number, Awaited<ReturnType<typeof loadQuranSource>>>,
  category: 'morning' | 'evening' | 'sleep',
): AzkarItem[] {
  const count = getSourceItem(
    source,
    category === 'morning'
      ? 'athkar#1.2'
      : category === 'evening'
        ? 'athkar#2.2'
        : 'athkar#4.1',
  ).counter;
  const reference =
    category === 'sleep'
      ? 'Sahih al-Bukhari 5017'
      : 'Sunan Abi Dawud 5082';
  const grade = category === 'sleep' ? 'sahih' : 'hasan';
  return [112, 113, 114].map((surahId) => {
    const surah = quranById.get(surahId);
    if (!surah) {
      throw new Error(`Tanzil source for surah ${surahId} was not loaded.`);
    }
    return quranItem(
      `${category}-surah-${surahId}`,
      surahText(surah),
      count,
      `Qur'an ${surahId}`,
      reference,
      grade,
    );
  });
}

export async function buildAzkarCategories(): Promise<AzkarCategory[]> {
  const source = await loadSourceDhikrs();
  const quranIds = [2, 112, 113, 114];
  const quranSources = await Promise.all(quranIds.map((id) => loadQuranSource(id)));
  const quranById = new Map(quranSources.map((surah) => [surah.id, surah]));
  const copyrightNotice = quranSources[0]?.copyrightNotice;
  if (
    !copyrightNotice ||
    quranSources.some((surah) => surah.copyrightNotice !== copyrightNotice)
  ) {
    throw new Error('Tanzil source copyright notices do not match.');
  }

  const morningAfiyah = getSourceItem(source, 'athkar#1.10');
  const eveningAfiyah = getSourceItem(source, 'athkar#2.10');
  const prayerGreeting = splitRepeatAnnotation(getSourceItem(source, 'athkar#3.1').text);
  const prayerTasbih = splitRepeatAnnotation(getSourceItem(source, 'athkar#3.4').text);
  const knowledgeDua = getSourceItem(source, 'athkar#3.8');
  const ayatAlKursi = quranById.get(2)?.verses.find((verse) => verse.number === 255)?.arabic;
  if (!ayatAlKursi) {
    throw new Error('Tanzil source is missing Qur’an 2:255.');
  }

  const categories: Record<AzkarCategoryId, AzkarCategory> = {
    morning: {
      id: 'morning',
      copyrightNotice,
      items: [
        hadithItem(
          'morning-subhanallah-wa-bihamdihi',
          getSourceItem(source, 'athkar#1.19').text,
          getSourceItem(source, 'athkar#1.19').counter,
          'Sahih Muslim 2691',
          'sahih',
        ),
        hadithItem(
          'morning-sayyid-al-istighfar',
          getSourceItem(source, 'athkar#1.7').text,
          getSourceItem(source, 'athkar#1.7').counter,
          'Sahih al-Bukhari 6306',
          'sahih',
        ),
        ...makeQulItems(source, quranById, 'morning'),
        hadithItem(
          'morning-dua-afiyah',
          beforeFirstSentence(morningAfiyah.text),
          morningAfiyah.counter,
          'Sunan Abi Dawud 5090',
          'hasan',
        ),
        hadithItem(
          'morning-bismillah-alladhi-la-yadurru',
          getSourceItem(source, 'athkar#1.14').text,
          getSourceItem(source, 'athkar#1.14').counter,
          'Sunan Abi Dawud 5088',
          'sahih',
        ),
      ],
    },
    evening: {
      id: 'evening',
      copyrightNotice,
      items: [
        hadithItem(
          'evening-subhanallah-wa-bihamdihi',
          getSourceItem(source, 'athkar#2.19').text,
          getSourceItem(source, 'athkar#2.19').counter,
          'Sahih Muslim 2691',
          'sahih',
        ),
        hadithItem(
          'evening-amsayna-wa-amsa-al-mulk',
          getSourceItem(source, 'athkar#2.5').text,
          getSourceItem(source, 'athkar#2.5').counter,
          'Sahih Muslim 2723a',
          'sahih',
        ),
        ...makeQulItems(source, quranById, 'evening'),
        hadithItem(
          'evening-dua-afiyah',
          beforeFirstSentence(eveningAfiyah.text),
          eveningAfiyah.counter,
          'Sunan Abi Dawud 5090',
          'hasan',
        ),
        hadithItem(
          'evening-bismillah-alladhi-la-yadurru',
          getSourceItem(source, 'athkar#2.14').text,
          getSourceItem(source, 'athkar#2.14').counter,
          'Sunan Abi Dawud 5088',
          'sahih',
        ),
      ],
    },
    'after-prayer': {
      id: 'after-prayer',
      items: [
        hadithItem(
          'after-prayer-astaghfirullah',
          prayerGreeting[0],
          getSourceItem(source, 'athkar#3.1').counter,
          'Sahih Muslim 591',
          'sahih',
        ),
        hadithItem(
          'after-prayer-allahumma-anta-al-salam',
          prayerGreeting[1],
          1,
          'Sahih Muslim 591',
          'sahih',
        ),
        hadithItem(
          'after-prayer-tasbih-set',
          prayerTasbih[0],
          getSourceItem(source, 'athkar#3.4').counter,
          'Sahih Muslim 597a',
          'sahih',
        ),
        hadithItem(
          'after-prayer-tahlil-completion',
          prayerTasbih[1],
          1,
          'Sahih Muslim 597a',
          'sahih',
        ),
        hadithItem(
          'after-prayer-beneficial-knowledge',
          parenthesizedText(knowledgeDua.text),
          knowledgeDua.counter,
          'Sunan Ibn Majah 925',
          'sahih',
        ),
      ],
    },
    sleep: {
      id: 'sleep',
      copyrightNotice,
      items: [
        ...makeQulItems(source, quranById, 'sleep'),
        quranItem(
          'sleep-ayat-al-kursi',
          ayatAlKursi,
          1,
          'Qur’an 2:255',
          'Sahih al-Bukhari 2311',
          'sahih',
        ),
        hadithItem(
          'sleep-dua-tawfidh',
          getSourceItem(source, 'athkar#4.13').text,
          getSourceItem(source, 'athkar#4.13').counter,
          'Sahih al-Bukhari 6313',
          'sahih',
        ),
        {
          ...hadithItem(
            'sleep-upon-waking',
            getSourceItem(source, 'athkar#5.1').text,
            getSourceItem(source, 'athkar#5.1').counter,
            'Sahih al-Bukhari 6312',
            'sahih',
          ),
          timing: 'upon-waking',
        },
      ],
    },
  };

  return CATEGORY_IDS.map((id) => azkarCategorySchema.parse(categories[id]));
}

async function writeCategories(): Promise<void> {
  const categories = await buildAzkarCategories();
  const outputDirectory = join(ROOT, 'src', 'azkar', 'data');
  await mkdir(outputDirectory, { recursive: true });

  for (const category of categories) {
    const fileName = category.id === 'after-prayer' ? 'after-prayer.json' : `${category.id}.json`;
    await writeFile(
      join(outputDirectory, fileName),
      `${JSON.stringify(category, null, 2)}\n`,
      'utf8',
    );
  }
  console.log(`Imported ${categories.reduce((total, category) => total + category.items.length, 0)} vetted azkar items.`);
}

if (process.argv[1]?.endsWith('import-azkar.ts')) {
  void writeCategories().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  });
}

export { OPEN_AZKAR_COMMIT, OPEN_AZKAR_SHA256 };
