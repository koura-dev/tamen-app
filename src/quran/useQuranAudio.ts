import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from '../hooks/useAudio';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { QuranReciter } from '../settings/store';
import { useSettingsStore } from '../settings/store';
import { getQuranReciter } from './reciters';

export function useQuranAudio(surahId: number, verseCount: number) {
  const { t } = useTranslation();
  const reciter = useSettingsStore((state) => state.quranReciter);
  const setReciter = useSettingsStore((state) => state.setQuranReciter);
  const [selectedVerse, setSelectedVerse] = useState(1);
  const [error, setError] = useState(false);
  const reciterDefinition = getQuranReciter(reciter);
  const source = useMemo(() => reciterDefinition.getAudioUrl(surahId), [reciterDefinition, surahId]);
  const player = useAudioPlayer(source);
  const status = useAudioPlayerStatus(player);

  useEffect(() => {
    void setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: true,
      interruptionMode: 'doNotMix',
    }).catch(() => setError(true));
  }, []);

  useEffect(() => {
    player.pause();
    player.seekTo(0);
    setSelectedVerse(1);
    setError(false);
  }, [player, reciter, surahId]);

  const togglePlayback = useCallback(() => {
    if (status.playing) {
      player.pause();
      return;
    }
    setError(false);
    try {
      player.play();
    } catch {
      setError(true);
    }
  }, [player, status.playing]);

  const previousVerse = useCallback(() => {
    setSelectedVerse((verse) => Math.max(1, verse - 1));
  }, []);

  const nextVerse = useCallback(() => {
    setSelectedVerse((verse) => Math.min(verseCount, verse + 1));
  }, [verseCount]);

  const reciterLabel = t(reciterDefinition.labelKey);

  const changeReciter = useCallback((nextReciter: QuranReciter) => {
    setReciter(nextReciter);
  }, [setReciter]);

  return {
    reciter,
    reciterLabel,
    selectedVerse,
    setSelectedVerse,
    isPlaying: status.playing,
    isLoaded: status.isLoaded,
    duration: status.duration,
    currentTime: status.currentTime,
    error,
    attribution: `${t('quran.audioAttribution')}${reciterLabel}`,
    togglePlayback,
    previousVerse,
    nextVerse,
    changeReciter,
  };
}
