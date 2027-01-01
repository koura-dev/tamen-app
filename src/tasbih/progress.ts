import { getLocalDateKey } from '../format';

export type TasbihTarget = 33 | 99 | null;
export type TasbihPresetId = 'subhanAllah' | 'alhamdulillah' | 'allahuAkbar' | 'tahlil';

export type TasbihProgress = {
  date: string;
  count: number;
  total: number;
  target: TasbihTarget;
  preset: TasbihPresetId;
};

export const TASBIH_STORAGE_KEY = 'tasbih-progress';

export function emptyTasbihProgress(date: Date): TasbihProgress {
  return {
    date: getLocalDateKey(date),
    count: 0,
    total: 0,
    target: 33,
    preset: 'subhanAllah',
  };
}

export function tasbihProgressForDate(progress: TasbihProgress, date: Date): TasbihProgress {
  return progress.date === getLocalDateKey(date) ? progress : emptyTasbihProgress(date);
}

export function incrementTasbih(progress: TasbihProgress): TasbihProgress {
  const total = progress.total + 1;
  const count = progress.target === null ? progress.count + 1 : (progress.count + 1) % progress.target;
  return { ...progress, count, total };
}

export function undoTasbih(progress: TasbihProgress): TasbihProgress {
  const total = Math.max(0, progress.total - 1);
  const count = progress.target === null ? total : total % progress.target;
  return { ...progress, count, total };
}

export function updateTasbihTarget(
  progress: TasbihProgress,
  target: TasbihTarget,
): TasbihProgress {
  return {
    ...progress,
    target,
    count: target === null ? progress.total : progress.total % target,
  };
}
