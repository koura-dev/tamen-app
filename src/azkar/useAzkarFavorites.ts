import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AzkarCategoryId } from './types';

export type AzkarFavorite = {
  categoryId: AzkarCategoryId;
  itemId: string;
};

export const AZKAR_FAVORITES_KEY = 'azkar-favorites';

const CATEGORY_IDS: ReadonlySet<string> = new Set([
  'morning',
  'evening',
  'after-prayer',
  'sleep',
]);
let writeQueue: Promise<void> = Promise.resolve();

function isFavorite(value: unknown): value is AzkarFavorite {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }
  const record = value as Record<string, unknown>;
  return (
    typeof record.categoryId === 'string' &&
    CATEGORY_IDS.has(record.categoryId) &&
    typeof record.itemId === 'string' &&
    record.itemId.length > 0
  );
}

export function parseAzkarFavorites(value: unknown): AzkarFavorite[] {
  const parsed = value;
  if (!Array.isArray(parsed) || !parsed.every(isFavorite)) {
    throw new Error('Stored azkar favorites have an invalid format.');
  }
  const unique = new Map(
    parsed.map((favorite) => [`${favorite.categoryId}:${favorite.itemId}`, favorite]),
  );
  return [...unique.values()];
}

async function readFavorites(): Promise<AzkarFavorite[]> {
  const stored = await AsyncStorage.getItem(AZKAR_FAVORITES_KEY);
  if (!stored) {
    return [];
  }
  const parsed: unknown = JSON.parse(stored);
  return parseAzkarFavorites(parsed);
}

export function useAzkarFavorites() {
  const [favorites, setFavorites] = useState<AzkarFavorite[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const favoritesRef = useRef(favorites);

  const refresh = useCallback(async () => {
    try {
      const current = await readFavorites();
      favoritesRef.current = current;
      setFavorites(current);
      setHasError(false);
    } catch (error: unknown) {
      console.error('Unable to load azkar favorites.', error);
      setHasError(true);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  const toggleFavorite = useCallback(
    async (favorite: AzkarFavorite) => {
      if (!isLoaded) {
        throw new Error('Azkar favorites have not finished loading.');
      }
      const previous = favoritesRef.current;
      const exists = previous.some(
        (entry) =>
          entry.categoryId === favorite.categoryId && entry.itemId === favorite.itemId,
      );
      const next = exists
        ? previous.filter(
            (entry) =>
              entry.categoryId !== favorite.categoryId || entry.itemId !== favorite.itemId,
          )
        : [...previous, favorite];

      favoritesRef.current = next;
      setFavorites(next);
      const operation = writeQueue.then(() =>
        AsyncStorage.setItem(AZKAR_FAVORITES_KEY, JSON.stringify(next)),
      );
      writeQueue = operation.then(
        () => undefined,
        () => undefined,
      );
      try {
        await operation;
        setHasError(false);
      } catch (error: unknown) {
        if (favoritesRef.current === next) {
          favoritesRef.current = previous;
          setFavorites(previous);
        }
        setHasError(true);
        console.error('Unable to save azkar favorites.', error);
        throw error;
      }
    },
    [isLoaded],
  );

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { favorites, isLoaded, hasError, refresh, toggleFavorite };
}
