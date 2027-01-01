import { describe, expect, it } from 'vitest';
import {
  emptyTasbihProgress,
  incrementTasbih,
  tasbihProgressForDate,
  updateTasbihTarget,
} from './progress';

describe('tasbih progress', () => {
  it('resets progress when the local calendar day changes', () => {
    const beforeMidnight = new Date(2026, 4, 18, 23, 59);
    const afterMidnight = new Date(2026, 4, 19, 0, 1);
    const current = { ...emptyTasbihProgress(beforeMidnight), count: 4, total: 10 };

    expect(tasbihProgressForDate(current, afterMidnight)).toMatchObject({
      date: '2026-05-19',
      count: 0,
      total: 0,
    });
  });

  it('rolls the round counter back to zero at the selected target', () => {
    const start = updateTasbihTarget(emptyTasbihProgress(new Date(2026, 0, 1)), 33);
    const completedRound = Array.from({ length: 33 }).reduce(
      (progress) => incrementTasbih(progress as ReturnType<typeof emptyTasbihProgress>),
      start,
    );

    expect(completedRound).toMatchObject({ count: 0, total: 33 });
  });
});
