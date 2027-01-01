import { describe, expect, it } from 'vitest';
import {
  angularDifference,
  calculateQiblaBearing,
  distanceToKaabaKm,
  normalizeDegrees,
} from './geometry';

describe('qibla geometry', () => {
  it('returns a northward bearing for a point south of Makkah', () => {
    expect(calculateQiblaBearing(0, 39.8262)).toBeCloseTo(0, 0);
  });

  it('computes a non-zero great-circle distance', () => {
    expect(distanceToKaabaKm(0, 39.8262)).toBeGreaterThan(2_300);
    expect(distanceToKaabaKm(0, 39.8262)).toBeLessThan(2_500);
  });

  it('normalizes and compares circular angles', () => {
    expect(normalizeDegrees(-10)).toBe(350);
    expect(angularDifference(359, 1)).toBe(2);
  });
});
