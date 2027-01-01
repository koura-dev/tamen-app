export type AzkarCategoryId = 'morning' | 'evening' | 'after-prayer' | 'sleep';

export type AzkarItem = {
  id: string;
  arabic: string;
  transliteration?: string;
  translation?: {
    en: string;
    ar?: string;
  };
  repeat: number;
  source: string;
  textSource: string;
  reference: string;
  grade: 'sahih' | 'hasan';
  timing?: 'upon-waking';
  sourceUrl?: string;
  note?: string;
};

export type AzkarCategory = {
  id: AzkarCategoryId;
  items: AzkarItem[];
  copyrightNotice?: string;
};

export type CategoryProgress = {
  date: string;
  counts: Record<string, number>;
  completedIds: string[];
};
