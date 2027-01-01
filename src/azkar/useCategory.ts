import { useMemo } from 'react';
import morning from './data/morning.json';
import evening from './data/evening.json';
import afterPrayer from './data/after-prayer.json';
import sleep from './data/sleep.json';
import { AzkarCategory, AzkarCategoryId } from './types';
import { azkarCategorySchema } from '../data/schemas';

const DATA = {
  morning,
  evening,
  'after-prayer': afterPrayer,
  sleep,
} as const;

export function getAzkarCategory(id: AzkarCategoryId): AzkarCategory {
  return azkarCategorySchema.parse(DATA[id]);
}

export function useCategory(id: AzkarCategoryId) {
  return useMemo(() => getAzkarCategory(id), [id]);
}
