import { z } from 'zod';

export const surahMetadataSchema = z.object({
  id: z.number().int().min(1).max(114),
  nameArabic: z.string().min(1),
  nameEnglish: z.string().min(1),
  nameTransliterated: z.string().min(1),
  revelation: z.enum(['meccan', 'medinan']),
  versesCount: z.number().int().positive(),
  juzStart: z.number().int().min(1).max(30).optional(),
  status: z.string().optional(),
});

export const surahVerseSchema = z.object({
  number: z.number().int().positive(),
  arabic: z.string().min(1),
  translation: z.string().optional(),
});

export const surahTextSchema = z.object({
  id: z.number().int().min(1).max(114),
  verses: z.array(surahVerseSchema),
  status: z.string().optional(),
  copyrightNotice: z.string().min(1).optional(),
});

export const azkarItemSchema = z.object({
  id: z.string().min(1),
  arabic: z.string().min(1),
  transliteration: z.string().optional(),
  translation: z.object({
    en: z.string().min(1),
    ar: z.string().optional(),
  }).optional(),
  repeat: z.number().int().min(1),
  source: z.string().min(1),
  textSource: z.string().min(1),
  reference: z.string().min(1),
  grade: z.enum(['sahih', 'hasan']),
  timing: z.enum(['upon-waking']).optional(),
  sourceUrl: z.string().url().optional(),
  note: z.string().optional(),
});

export const azkarCategorySchema = z.object({
  id: z.enum(['morning', 'evening', 'after-prayer', 'sleep']),
  items: z.array(azkarItemSchema),
  copyrightNotice: z.string().min(1).optional(),
});

export type SurahMetadataData = z.infer<typeof surahMetadataSchema>;
export type SurahTextData = z.infer<typeof surahTextSchema>;
export type AzkarCategoryData = z.infer<typeof azkarCategorySchema>;
