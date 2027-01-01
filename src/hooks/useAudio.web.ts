import { useEffect, useRef, useState } from 'react';

export type WebAudioSource = string | number | { uri?: string; default?: string } | null;

export interface AudioStatus {
  isLoaded: boolean;
  playing: boolean;
  isPlaying: boolean;
  currentTime: number;
  position: number;
  duration: number;
  error: string | null;
}

export interface AudioPlayer {
  play: () => Promise<void>;
  pause: () => void;
  seekTo: (positionSeconds: number) => void;
  replace: (source: WebAudioSource) => void;
  addListener: (
    event: 'playbackStatusUpdate',
    listener: (status: AudioStatus) => void,
  ) => { remove: () => void };
  dispose: () => void;
}

function resolveAudioUri(src: WebAudioSource): string {
  if (!src) return '';
  if (typeof src === 'string') return src;
  if (typeof src === 'object') {
    if (typeof src.uri === 'string') return src.uri;
    if (typeof src.default === 'string') return src.default;
  }
  return '';
}

function createWebAudioPlayer(initialSource: WebAudioSource): AudioPlayer {
  let audio: HTMLAudioElement | null = null;
  let currentUri = '';
  const listeners = new Set<(status: AudioStatus) => void>();

  const buildStatus = (overrides: Partial<AudioStatus> = {}): AudioStatus => {
    const playing = !!audio && !audio.paused && !audio.ended;
    const isLoaded = !!audio && audio.readyState >= 1;
    const currentTime = audio && Number.isFinite(audio.currentTime) ? audio.currentTime : 0;
    const duration = audio && Number.isFinite(audio.duration) ? audio.duration : 0;
    return {
      isLoaded,
      playing,
      isPlaying: playing,
      currentTime,
      position: currentTime * 1000,
      duration,
      error: null,
      ...overrides,
    };
  };

  const emitStatus = (overrides: Partial<AudioStatus> = {}) => {
    const status = buildStatus(overrides);
    listeners.forEach((listener) => listener(status));
  };

  const onLoadedData = () => emitStatus({ isLoaded: true });
  const onCanPlay = () => emitStatus({ isLoaded: true });
  const onPlay = () => emitStatus({ playing: true, isPlaying: true });
  const onPause = () => emitStatus({ playing: false, isPlaying: false });
  const onTimeUpdate = () => emitStatus();
  const onEnded = () => emitStatus({ playing: false, isPlaying: false });
  const onError = () => {
    emitStatus({
      isLoaded: false,
      playing: false,
      isPlaying: false,
      error: audio?.error?.message || 'Audio playback error',
    });
  };

  const cleanupAudio = () => {
    if (!audio) return;
    audio.pause();
    audio.removeEventListener('loadedmetadata', onLoadedData);
    audio.removeEventListener('loadeddata', onLoadedData);
    audio.removeEventListener('canplay', onCanPlay);
    audio.removeEventListener('play', onPlay);
    audio.removeEventListener('pause', onPause);
    audio.removeEventListener('timeupdate', onTimeUpdate);
    audio.removeEventListener('ended', onEnded);
    audio.removeEventListener('error', onError);
    audio.src = '';
    audio = null;
  };

  const loadSource = (src: WebAudioSource) => {
    const uri = resolveAudioUri(src);
    if (uri === currentUri && audio) {
      return;
    }
    cleanupAudio();
    currentUri = uri;
    if (!uri || typeof window === 'undefined' || typeof Audio === 'undefined') {
      emitStatus({ isLoaded: false, playing: false, isPlaying: false, currentTime: 0, duration: 0 });
      return;
    }
    audio = new Audio(uri);
    audio.preload = 'metadata';
    audio.addEventListener('loadedmetadata', onLoadedData);
    audio.addEventListener('loadeddata', onLoadedData);
    audio.addEventListener('canplay', onCanPlay);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('error', onError);
    emitStatus({ isLoaded: false, playing: false, isPlaying: false, currentTime: 0, duration: 0 });
  };

  loadSource(initialSource);

  return {
    play: async () => {
      if (!audio) return;
      try {
        await audio.play();
        emitStatus({ playing: true, isPlaying: true });
      } catch (error) {
        emitStatus({
          playing: false,
          isPlaying: false,
          error: error instanceof Error ? error.message : 'Audio playback failed',
        });
      }
    },
    pause: () => {
      if (!audio) return;
      audio.pause();
      emitStatus({ playing: false, isPlaying: false });
    },
    seekTo: (positionSeconds: number) => {
      if (!audio) return;
      const safePos = Number.isFinite(positionSeconds) ? Math.max(0, positionSeconds) : 0;
      audio.currentTime = safePos;
      emitStatus({ currentTime: safePos, position: safePos * 1000 });
    },
    replace: (source: WebAudioSource) => {
      loadSource(source);
    },
    addListener: (_event: 'playbackStatusUpdate', listener: (status: AudioStatus) => void) => {
      listeners.add(listener);
      listener(buildStatus());
      return {
        remove: () => {
          listeners.delete(listener);
        },
      };
    },
    dispose: () => {
      cleanupAudio();
      listeners.clear();
    },
  };
}

export function useAudioPlayer(source: WebAudioSource): AudioPlayer {
  const playerRef = useRef<AudioPlayer | null>(null);
  const lastSourceRef = useRef<WebAudioSource>(source);

  if (!playerRef.current) {
    playerRef.current = createWebAudioPlayer(source);
  }

  useEffect(() => {
    if (lastSourceRef.current !== source) {
      lastSourceRef.current = source;
      playerRef.current?.replace(source);
    }
  }, [source]);

  useEffect(() => {
    return () => {
      playerRef.current?.dispose();
      playerRef.current = null;
    };
  }, []);

  return playerRef.current;
}

export function useAudioPlayerStatus(player: AudioPlayer): AudioStatus {
  const [status, setStatus] = useState<AudioStatus>({
    isLoaded: false,
    playing: false,
    isPlaying: false,
    currentTime: 0,
    position: 0,
    duration: 0,
    error: null,
  });

  useEffect(() => {
    const subscription = player.addListener('playbackStatusUpdate', setStatus);
    return () => subscription.remove();
  }, [player]);

  return status;
}

export async function setAudioModeAsync(_options: {
  playsInSilentMode?: boolean;
  shouldPlayInBackground?: boolean;
  interruptionMode?: 'doNotMix' | 'duckOthers' | 'mixWithOthers';
}): Promise<void> {
  return;
}
