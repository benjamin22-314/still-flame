import { describe, it, expect } from 'vitest';
import { RANKS, getRank, getNextRank, getRankProgress, sessionXP } from '../js/core/xp.js';

describe('ranks', () => {
  it('thresholds are strictly increasing from 0', () => {
    expect(RANKS[0].minXP).toBe(0);
    for (let i = 1; i < RANKS.length; i++) {
      expect(RANKS[i].minXP).toBeGreaterThan(RANKS[i - 1].minXP);
    }
  });

  it('getRank picks the highest rank at or below xp', () => {
    expect(getRank(0).name).toBe('Settling');
    expect(getRank(49).name).toBe('Settling');
    expect(getRank(50).name).toBe('Noticing');
    expect(getRank(999999).name).toBe(RANKS[RANKS.length - 1].name);
  });

  it('getNextRank returns null at the top', () => {
    expect(getNextRank(999999)).toBe(null);
    expect(getNextRank(0).name).toBe('Noticing');
  });

  it('progress is 0..1 between ranks and 1 at the top', () => {
    expect(getRankProgress(0)).toBe(0);
    expect(getRankProgress(25)).toBeCloseTo(0.5);
    expect(getRankProgress(999999)).toBe(1);
  });
});

describe('sessionXP', () => {
  it('gives one XP per minute', () => {
    expect(sessionXP(10)).toBe(10);
    expect(sessionXP(1)).toBe(1);
  });
});
