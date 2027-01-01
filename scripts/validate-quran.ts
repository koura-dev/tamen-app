import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { z } from 'zod';
import {
  downloadTanzilSources,
  EXPECTED_SURAH_COUNT,
  EXPECTED_VERSE_COUNT,
  parseTanzilSources,
  sha256,
  TANZIL_LICENSE_URL,
  TANZIL_METADATA_URL,
  TANZIL_TEXT_URL,
} from './import-quran';
import { validateQuranData } from '../src/quran/validate';
import { surahTextSchema } from '../src/data/schemas';

const manifestSchema = z.object({
  source: z.literal('Tanzil Project'),
  text: z.object({
    url: z.literal(TANZIL_TEXT_URL),
    version: z.literal('Uthmani 1.1'),
    sha256: z.string().regex(/^[0-9a-f]{64}$/),
    byteLength: z.number().int().positive(),
  }),
  metadata: z.object({
    url: z.literal(TANZIL_METADATA_URL),
    sha256: z.string().regex(/^[0-9a-f]{64}$/),
    byteLength: z.number().int().positive(),
    license: z.literal('CC BY'),
  }),
  license: z.object({
    name: z.literal('Creative Commons Attribution 3.0'),
    url: z.literal(TANZIL_LICENSE_URL),
    copyrightNotice: z.string().min(1),
  }),
  basmalaPolicy: z.string().min(1),
  counts: z.object({
    surahs: z.literal(EXPECTED_SURAH_COUNT),
    verses: z.literal(EXPECTED_VERSE_COUNT),
  }),
  generatedFiles: z.record(z.string(), z.string().regex(/^[0-9a-f]{64}$/)),
});

const SPOT_CHECKS = [
  ...Array.from({ length: 7 }, (_, index) => ({
    reference: `1:${index + 1}`,
    surah: 1,
    verse: index + 1,
  })),
  { reference: '2:255', surah: 2, verse: 255 },
  ...Array.from({ length: 4 }, (_, index) => ({
    reference: `112:${index + 1}`,
    surah: 112,
    verse: index + 1,
  })),
  { reference: '114:6', surah: 114, verse: 6 },
];

async function validateQuranFiles(): Promise<void> {
  const dataDirectory = join(process.cwd(), 'src', 'quran', 'data');
  const manifestContents = await readFile(join(dataDirectory, 'checksums.json'), 'utf8');
  const manifestResult = manifestSchema.safeParse(JSON.parse(manifestContents));
  if (!manifestResult.success) {
    throw new Error(`Quran checksum manifest is invalid: ${manifestResult.error.message}`);
  }
  const manifest = manifestResult.data;
  const surahDirectory = join(dataDirectory, 'surah');
  const files = (await readdir(surahDirectory)).filter((file) => file.endsWith('.json'));
  const expectedFiles = Array.from(
    { length: EXPECTED_SURAH_COUNT },
    (_, index) => `${index + 1}.json`,
  );
  if (
    files.length !== expectedFiles.length ||
    expectedFiles.some((file) => !files.includes(file))
  ) {
    throw new Error('Bundled Quran data must contain exactly surah/1.json through surah/114.json.');
  }

  const metadataContents = await readFile(join(dataDirectory, 'surahs.json'), 'utf8');
  const metadata: unknown = JSON.parse(metadataContents);
  const juzContents = await readFile(join(dataDirectory, 'juz.json'), 'utf8');
  const juzs: unknown = JSON.parse(juzContents);
  const texts = await Promise.all(
    expectedFiles.map(async (file): Promise<unknown> => {
      const contents = await readFile(join(surahDirectory, file), 'utf8');
      return JSON.parse(contents);
    }),
  );
  const result = validateQuranData(metadata, texts);
  if (result.errors.length > 0 || result.blockers.length > 0) {
    throw new Error([...result.errors, ...result.blockers].join('\n'));
  }

  const metadataSurahs = Array.isArray(metadata) ? metadata.length : 0;
  const totalVerses = texts.reduce<number>((total, value) => {
    if (typeof value !== 'object' || value === null || !('verses' in value)) {
      return total;
    }
    return total + (Array.isArray(value.verses) ? value.verses.length : 0);
  }, 0);
  if (
    metadataSurahs !== EXPECTED_SURAH_COUNT ||
    totalVerses !== EXPECTED_VERSE_COUNT
  ) {
    throw new Error(
      `Expected ${EXPECTED_SURAH_COUNT} surahs and ${EXPECTED_VERSE_COUNT} verses; found ${metadataSurahs} surahs and ${totalVerses} verses.`,
    );
  }

  const parsedTexts = texts.map((text) => surahTextSchema.parse(text));
  if (
    parsedTexts.some(
      (text) => text.copyrightNotice !== manifest.license.copyrightNotice,
    )
  ) {
    throw new Error('One or more surah files are missing the Tanzil copyright notice.');
  }
  if (!Array.isArray(juzs) || juzs.length !== 30) {
    throw new Error('Bundled juz data must contain exactly 30 entries.');
  }
  const expectedGeneratedFiles = [
    'juz.json',
    ...expectedFiles.map((file) => `surah/${file}`),
    'surahIndex.ts',
    'surahs.json',
  ].sort();
  const manifestFiles = Object.keys(manifest.generatedFiles).sort();
  if (
    manifestFiles.length !== expectedGeneratedFiles.length ||
    manifestFiles.some((file, index) => file !== expectedGeneratedFiles[index])
  ) {
    throw new Error('Checksum manifest does not describe the complete bundled Quran dataset.');
  }
  for (const [relativePath, expectedHash] of Object.entries(manifest.generatedFiles)) {
    const contents = await readFile(join(dataDirectory, ...relativePath.split('/')));
    if (sha256(contents) !== expectedHash) {
      throw new Error(`SHA-256 mismatch for bundled Quran file: ${relativePath}`);
    }
  }

  const sources = await downloadTanzilSources();
  if (
    sha256(sources.text) !== manifest.text.sha256 ||
    sha256(sources.metadata) !== manifest.metadata.sha256
  ) {
    throw new Error(
      'The live Tanzil source checksum differs from the imported source. Review the update, then rerun npm run import:quran.',
    );
  }
  const sourceData = parseTanzilSources(sources);
  if (
    JSON.stringify(sourceData.surahs) !== JSON.stringify(metadata) ||
    JSON.stringify(sourceData.juzs) !== JSON.stringify(juzs)
  ) {
    throw new Error('Bundled surah metadata or juz mappings do not match the live Tanzil source.');
  }
  for (const sourceText of sourceData.texts) {
    const bundled = parsedTexts[sourceText.id - 1];
    if (
      bundled.id !== sourceText.id ||
      bundled.verses.length !== sourceText.verses.length ||
      bundled.verses.some(
        (verse, index) =>
          verse.number !== sourceText.verses[index].number ||
          verse.arabic !== sourceText.verses[index].arabic,
      )
    ) {
      throw new Error(`Bundled Quran text differs from Tanzil in surah ${sourceText.id}.`);
    }
  }

  for (const { reference, surah, verse } of SPOT_CHECKS) {
    const sourceText = sourceData.texts[surah - 1].verses[verse - 1].arabic;
    const bundledText = parsedTexts[surah - 1].verses[verse - 1].arabic;
    if (sourceText !== bundledText) {
      throw new Error(`Spot check ${reference} differs from the Tanzil source.`);
    }
    console.log(`${reference} | source: ${sourceText}`);
    console.log(`${reference} | bundled: ${bundledText}`);
    console.log(`${reference} | match: yes`);
  }

  console.log(
    `Validated ${EXPECTED_SURAH_COUNT} surahs and ${EXPECTED_VERSE_COUNT} numbered verses (no extra unnumbered basmalas).`,
  );
  console.log(
    `Verified ${manifestFiles.length} bundled-file SHA-256 checksums and both live Tanzil source checksums.`,
  );
}

if (process.argv[1]?.replace(/\\/g, '/').endsWith('/scripts/validate-quran.ts')) {
  void validateQuranFiles().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  });
}
