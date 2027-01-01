import type { QuranReciter } from '../settings/store';

export type QuranReciterDefinition = {
  id: QuranReciter;
  labelKey:
    | 'quran.reciterAlafasy'
    | 'quran.reciterAbdulBaset'
    | 'quran.reciterSudais'
    | 'quran.reciterShuraim'
    | 'quran.reciterMaherMuaiqly'
    | 'quran.reciterSaadGhamdi'
    | 'quran.reciterAhmadHudhaifi'
    | 'quran.reciterAbubakrShatri'
    | 'quran.reciterMinshawi'
    | 'quran.reciterTablawi'
    | 'quran.reciterHusary';
  getAudioUrl: (surah: number) => string;
};

const mp3QuranUrl = (folder: string, revision: string, surah: number) =>
  `https://cdn.mp3quran.net/audio/${folder}/${revision}/${surah.toString().padStart(3, '0')}.mp3`;

export const QURAN_RECITERS: Readonly<Record<QuranReciter, QuranReciterDefinition>> = {
  alafasy: {
    id: 'alafasy',
    labelKey: 'quran.reciterAlafasy',
    getAudioUrl: (surah) => mp3QuranUrl('mishary-alafasy', 'r1', surah),
  },
  abdulBasetMujawwad: {
    id: 'abdulBasetMujawwad',
    labelKey: 'quran.reciterAbdulBaset',
    getAudioUrl: (surah) => mp3QuranUrl('abdulbasit-abdulsamad', 'r1', surah),
  },
  sudais: {
    id: 'sudais',
    labelKey: 'quran.reciterSudais',
    getAudioUrl: (surah) => mp3QuranUrl('abdulrahman-sudais', 'r1', surah),
  },
  shuraim: {
    id: 'shuraim',
    labelKey: 'quran.reciterShuraim',
    getAudioUrl: (surah) => mp3QuranUrl('saud-shuraim', 'r1', surah),
  },
  maherMuaiqly: {
    id: 'maherMuaiqly',
    labelKey: 'quran.reciterMaherMuaiqly',
    getAudioUrl: (surah) => mp3QuranUrl('maher-muaiqly', 'r1', surah),
  },
  saadGhamdi: {
    id: 'saadGhamdi',
    labelKey: 'quran.reciterSaadGhamdi',
    getAudioUrl: (surah) => mp3QuranUrl('saad-ghamdi', 'r1', surah),
  },
  ahmadHudhaifi: {
    id: 'ahmadHudhaifi',
    labelKey: 'quran.reciterAhmadHudhaifi',
    getAudioUrl: (surah) => mp3QuranUrl('ahmad-hudhaifi', 'r1', surah),
  },
  abubakrShatri: {
    id: 'abubakrShatri',
    labelKey: 'quran.reciterAbubakrShatri',
    getAudioUrl: (surah) => mp3QuranUrl('abubakr-shatri', 'r1', surah),
  },
  minshawi: {
    id: 'minshawi',
    labelKey: 'quran.reciterMinshawi',
    getAudioUrl: (surah) => mp3QuranUrl('muhammad-minshawi', 'r1', surah),
  },
  tablawi: {
    id: 'tablawi',
    labelKey: 'quran.reciterTablawi',
    getAudioUrl: (surah) => mp3QuranUrl('muhammad-tablawi', 'r1', surah),
  },
  husary: {
    id: 'husary',
    labelKey: 'quran.reciterHusary',
    getAudioUrl: (surah) => mp3QuranUrl('mahmoud-husary', 'r1', surah),
  },
};

export function getQuranReciter(id: QuranReciter): QuranReciterDefinition {
  return QURAN_RECITERS[id];
}
