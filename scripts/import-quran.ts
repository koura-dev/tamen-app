import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { SurahMetadataData, SurahTextData } from '../src/data/schemas';

export const TANZIL_TEXT_URL =
  'https://tanzil.net/pub/download/index.php?quranType=uthmani&outType=txt-2&agree=true&marks=true&sajdah=true&tatweel=true';
export const TANZIL_METADATA_URL = 'https://tanzil.net/res/text/metadata/quran-data.xml';
export const TANZIL_LICENSE_URL = 'https://tanzil.net/docs/Text_License';
export const EXPECTED_SURAH_COUNT = 114;
export const EXPECTED_VERSE_COUNT = 6236;

const TANZIL_COPYRIGHT_NOTICE = [
  'Tanzil Quran Text',
  'Copyright (C) 2007-2021 Tanzil Project',
  'License: Creative Commons Attribution 3.0',
  'Source: https://tanzil.net',
].join('\n');

export type QuranJuz = {
  number: number;
  startSurah: number;
  startVerse: number;
  endSurah: number;
  endVerse: number;
};

export type TanzilSources = {
  text: Buffer;
  metadata: Buffer;
};

export type ParsedTanzilData = {
  surahs: SurahMetadataData[];
  texts: SurahTextData[];
  juzs: QuranJuz[];
  copyrightNotice: string;
};

export function sha256(contents: Buffer | string): string {
  return createHash('sha256').update(contents).digest('hex');
}

export async function downloadTanzilSources(): Promise<TanzilSources> {
  const [text, metadata] = await Promise.all([
    download(TANZIL_TEXT_URL),
    download(TANZIL_METADATA_URL),
  ]);
  return { text, metadata };
}

async function download(url: string): Promise<Buffer> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30_000);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) {
      throw new Error(`Tanzil request failed (${response.status}): ${url}`);
    }
    return Buffer.from(await response.arrayBuffer());
  } finally {
    clearTimeout(timeout);
  }
}

function decodeXmlAttribute(value: string): string {
  return value
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

function parseAttributes(value: string): Record<string, string> {
  const attributes: Record<string, string> = {};
  for (const match of value.matchAll(/([A-Za-z]+)="([^"]*)"/g)) {
    attributes[match[1]] = decodeXmlAttribute(match[2]);
  }
  return attributes;
}

function parseMetadata(xml: string): {
  surahs: SurahMetadataData[];
  juzStarts: Array<{ number: number; surah: number; verse: number }>;
} {
  const root = /<quran\b([^>]*)>/.exec(xml);
  if (!root || parseAttributes(root[1]).license !== 'cc-by') {
    throw new Error('Tanzil metadata does not declare the expected cc-by license.');
  }

  const surahs: SurahMetadataData[] = [];
  for (const match of xml.matchAll(/<sura\b([^>]*)\/>/g)) {
    const attributes = parseAttributes(match[1]);
    const id = Number(attributes.index);
    const versesCount = Number(attributes.ayas);
    const revelation =
      attributes.type?.toLowerCase() === 'meccan'
        ? 'meccan'
        : attributes.type?.toLowerCase() === 'medinan'
          ? 'medinan'
          : null;
    if (
      !Number.isInteger(id) ||
      !Number.isInteger(versesCount) ||
      !attributes.name ||
      !attributes.tname ||
      !attributes.ename ||
      !revelation
    ) {
      throw new Error(`Tanzil metadata contains an invalid surah record: ${match[0]}`);
    }
    surahs.push({
      id,
      nameArabic: attributes.name,
      nameEnglish: attributes.ename,
      nameTransliterated: attributes.tname,
      revelation,
      versesCount,
    });
  }

  const juzStarts: Array<{ number: number; surah: number; verse: number }> = [];
  for (const match of xml.matchAll(/<juz\b([^>]*)\/>/g)) {
    const attributes = parseAttributes(match[1]);
    const number = Number(attributes.index);
    const surah = Number(attributes.sura);
    const verse = Number(attributes.aya);
    if (![number, surah, verse].every(Number.isInteger)) {
      throw new Error(`Tanzil metadata contains an invalid juz record: ${match[0]}`);
    }
    juzStarts.push({ number, surah, verse });
  }

  if (
    surahs.length !== EXPECTED_SURAH_COUNT ||
    surahs.some((surah, index) => surah.id !== index + 1)
  ) {
    throw new Error(`Tanzil metadata must contain ${EXPECTED_SURAH_COUNT} ordered surahs.`);
  }
  if (
    juzStarts.length !== 30 ||
    juzStarts.some((juz, index) => juz.number !== index + 1)
  ) {
    throw new Error('Tanzil metadata must contain 30 ordered juz starts.');
  }

  return { surahs, juzStarts };
}

function parseVerseText(source: string): {
  versesBySurah: Map<number, Array<{ number: number; arabic: string }>>;
  sourceNotice: string | null;
} {
  const versesBySurah = new Map<number, Array<{ number: number; arabic: string }>>();
  const noticeLines: string[] = [];

  for (const originalLine of source.split(/\r?\n/)) {
    const line = originalLine.startsWith('\uFEFF') ? originalLine.slice(1) : originalLine;
    if (!line) {
      continue;
    }
    if (!/^\d+\|\d+\|/.test(line)) {
      noticeLines.push(originalLine);
      continue;
    }

    const firstSeparator = line.indexOf('|');
    const secondSeparator = line.indexOf('|', firstSeparator + 1);
    const surah = Number(line.slice(0, firstSeparator));
    const number = Number(line.slice(firstSeparator + 1, secondSeparator));
    const arabic = line.slice(secondSeparator + 1);
    if (!Number.isInteger(surah) || !Number.isInteger(number) || arabic.length === 0) {
      throw new Error(`Tanzil contains an invalid verse record: ${originalLine}`);
    }
    const verses = versesBySurah.get(surah) ?? [];
    if (verses.some((verse) => verse.number === number)) {
      throw new Error(`Tanzil contains duplicate verse ${surah}:${number}.`);
    }
    verses.push({ number, arabic });
    versesBySurah.set(surah, verses);
  }

  const notice = noticeLines.join('\n');
  const sourceNotice =
    notice.includes('Copyright') && notice.includes('Tanzil')
      ? notice
      : null;
  return { versesBySurah, sourceNotice };
}

function buildJuzs(
  starts: Array<{ number: number; surah: number; verse: number }>,
  surahs: SurahMetadataData[],
): QuranJuz[] {
  return starts.map((start, index) => {
    const next = starts[index + 1];
    let endSurah = surahs[surahs.length - 1].id;
    let endVerse = surahs[surahs.length - 1].versesCount;
    if (next) {
      if (next.verse > 1) {
        endSurah = next.surah;
        endVerse = next.verse - 1;
      } else {
        endSurah = next.surah - 1;
        const previousSurah = surahs[endSurah - 1];
        if (!previousSurah) {
          throw new Error(`Invalid juz boundary before surah ${next.surah}.`);
        }
        endVerse = previousSurah.versesCount;
      }
    }
    return {
      number: start.number,
      startSurah: start.surah,
      startVerse: start.verse,
      endSurah,
      endVerse,
    };
  });
}

export function parseTanzilSources(sources: TanzilSources): ParsedTanzilData {
  const metadataXml = sources.metadata.toString('utf8');
  const sourceText = sources.text.toString('utf8');
  const { surahs, juzStarts } = parseMetadata(metadataXml);
  const { versesBySurah, sourceNotice } = parseVerseText(sourceText);
  const copyrightNotice = sourceNotice ?? TANZIL_COPYRIGHT_NOTICE;
  let totalVerses = 0;
  const texts = surahs.map((surah): SurahTextData => {
    const verses = versesBySurah.get(surah.id) ?? [];
    if (verses.length !== surah.versesCount) {
      throw new Error(
        `Tanzil surah ${surah.id} has ${verses.length} verses; metadata declares ${surah.versesCount}.`,
      );
    }
    verses.sort((first, second) => first.number - second.number);
    if (verses.some((verse, index) => verse.number !== index + 1 || !verse.arabic)) {
      throw new Error(`Tanzil surah ${surah.id} has missing or empty verses.`);
    }
    totalVerses += verses.length;
    return { id: surah.id, verses, copyrightNotice };
  });

  if (totalVerses !== EXPECTED_VERSE_COUNT) {
    throw new Error(`Expected ${EXPECTED_VERSE_COUNT} numbered verses, found ${totalVerses}.`);
  }
  if (versesBySurah.size !== EXPECTED_SURAH_COUNT) {
    throw new Error(`Tanzil text contains ${versesBySurah.size} surahs, expected 114.`);
  }

  return {
    surahs,
    texts,
    juzs: buildJuzs(juzStarts, surahs),
    copyrightNotice,
  };
}

function makeSurahIndex(surahs: SurahMetadataData[]): string {
  const imports = surahs
    .map((surah) => `import surah${surah.id} from './surah/${surah.id}.json';`)
    .join('\n');
  const entries = surahs.map((surah) => `  ${surah.id}: surah${surah.id},`).join('\n');
  return [
    "import type { SurahTextData } from '../../data/schemas';",
    imports,
    '',
    'export const SURAH_TEXTS: Readonly<Record<number, SurahTextData>> = {',
    entries,
    '};',
    '',
  ].join('\n');
}

async function writeJson(path: string, value: unknown): Promise<void> {
  await mkdir(join(path, '..'), { recursive: true });
  await writeFile(path, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
}

async function importQuran(): Promise<void> {
  const sources = await downloadTanzilSources();
  const parsed = parseTanzilSources(sources);
  const dataDirectory = join(process.cwd(), 'src', 'quran', 'data');
  const generatedFiles = new Map<string, string>();

  generatedFiles.set('surahs.json', `${JSON.stringify(parsed.surahs, null, 2)}\n`);
  generatedFiles.set('juz.json', `${JSON.stringify(parsed.juzs, null, 2)}\n`);
  for (const text of parsed.texts) {
    generatedFiles.set(
      `surah/${text.id}.json`,
      `${JSON.stringify(text, null, 2)}\n`,
    );
  }
  generatedFiles.set('surahIndex.ts', makeSurahIndex(parsed.surahs));

  await mkdir(join(dataDirectory, 'surah'), { recursive: true });
  for (const [relativePath, contents] of generatedFiles) {
    const destination = join(dataDirectory, ...relativePath.split('/'));
    await mkdir(join(destination, '..'), { recursive: true });
    await writeFile(destination, contents, 'utf8');
  }

  const generatedChecksums: Record<string, string> = {};
  for (const relativePath of generatedFiles.keys()) {
    const contents = await readFile(join(dataDirectory, ...relativePath.split('/')));
    generatedChecksums[relativePath] = sha256(contents);
  }

  const manifest = {
    source: 'Tanzil Project',
    text: {
      url: TANZIL_TEXT_URL,
      version: 'Uthmani 1.1',
      sha256: sha256(sources.text),
      byteLength: sources.text.byteLength,
    },
    metadata: {
      url: TANZIL_METADATA_URL,
      sha256: sha256(sources.metadata),
      byteLength: sources.metadata.byteLength,
      license: 'CC BY',
    },
    license: {
      name: 'Creative Commons Attribution 3.0',
      url: TANZIL_LICENSE_URL,
      copyrightNotice: parsed.copyrightNotice,
    },
    basmalaPolicy:
      'Bundle exactly the 6,236 numbered verses in the Tanzil source; do not add unnumbered basmalas.',
    counts: { surahs: parsed.surahs.length, verses: EXPECTED_VERSE_COUNT },
    generatedFiles: generatedChecksums,
  };
  await writeJson(join(dataDirectory, 'checksums.json'), manifest);

  console.log(
    `Imported ${parsed.surahs.length} surahs and ${EXPECTED_VERSE_COUNT} numbered verses from Tanzil Uthmani 1.1.`,
  );
  console.log(`Text source SHA-256: ${manifest.text.sha256}`);
  console.log(`Metadata source SHA-256: ${manifest.metadata.sha256}`);
}

const invokedPath = process.argv[1]?.replace(/\\/g, '/');
if (invokedPath?.endsWith('/scripts/import-quran.ts')) {
  void importQuran().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  });
}
