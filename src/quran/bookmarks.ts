import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useRef, useState } from 'react';

export type QuranBookmark = {
  surah: number;
  verse: number;
};

export const QURAN_BOOKMARKS_KEY = 'quran-bookmarks';

function isBookmark(value: unknown): value is QuranBookmark {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const record = value as Record<string, unknown>;
  return (
    typeof record.surah === 'number' &&
    Number.isInteger(record.surah) &&
    record.surah > 0 &&
    typeof record.verse === 'number' &&
    Number.isInteger(record.verse) &&
    record.verse > 0
  );
}

export function useQuranBookmarks() {
  const [bookmarks, setBookmarks] = useState<QuranBookmark[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const bookmarksRef = useRef(bookmarks);

  useEffect(() => {
    let active = true;
    void AsyncStorage.getItem(QURAN_BOOKMARKS_KEY)
      .then((stored) => {
        const parsed: unknown = stored ? JSON.parse(stored) : [];
        if (!Array.isArray(parsed) || !parsed.every(isBookmark)) {
          throw new Error('Stored Quran bookmarks have an invalid format.');
        }
        if (active) {
          bookmarksRef.current = parsed;
          setBookmarks(parsed);
        }
      })
      .catch((error: unknown) => {
        console.error('Unable to load Quran bookmarks.', error);
        if (active) {
          setHasError(true);
        }
      })
      .finally(() => {
        if (active) {
          setIsLoaded(true);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const toggle = useCallback(async (bookmark: QuranBookmark) => {
    const exists = bookmarksRef.current.some(
      (item) => item.surah === bookmark.surah && item.verse === bookmark.verse,
    );
    const next = exists
      ? bookmarksRef.current.filter(
          (item) => item.surah !== bookmark.surah || item.verse !== bookmark.verse,
        )
      : [...bookmarksRef.current, bookmark];
    const previous = bookmarksRef.current;
    bookmarksRef.current = next;
    setBookmarks(next);
    try {
      await AsyncStorage.setItem(QURAN_BOOKMARKS_KEY, JSON.stringify(next));
      setHasError(false);
    } catch (error: unknown) {
      bookmarksRef.current = previous;
      setBookmarks(previous);
      setHasError(true);
      console.error('Unable to save Quran bookmark.', error);
      throw error;
    }
  }, []);

  return { bookmarks, isLoaded, hasError, toggle };
}
