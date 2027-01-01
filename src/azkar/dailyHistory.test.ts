import { describe, expect, it } from 'vitest';
import { calculateAzkarStreak } from './dailyHistory';

describe('calculateAzkarStreak', () => {
  it('counts completed days ending today', () => {
    expect(
      calculateAzkarStreak(
        {
          '2026-11-28': ['morning'],
          '2026-11-29': ['evening'],
          '2026-11-30': ['after-prayer'],
        },
        new Date(2026, 10, 30, 12),
      ),
    ).toBe(3);
  });

  it('keeps yesterday active until today ends', () => {
    expect(
      calculateAzkarStreak(
        {
          '2026-11-29': ['morning'],
          '2026-11-28': ['evening'],
        },
        new Date(2026, 10, 30, 8),
      ),
    ).toBe(2);
  });

  it('resets after a missed day', () => {
    expect(
      calculateAzkarStreak(
        {
          '2026-11-27': ['morning'],
          '2026-11-28': ['evening'],
        },
        new Date(2026, 10, 30, 12),
      ),
    ).toBe(0);
  });
});
