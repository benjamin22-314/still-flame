import { describe, it, expect } from 'vitest';
import { GARDEN_ELEMENTS, getUnlockedElements, getNextUnlock, getNewUnlocks } from '../js/core/garden.js';

describe('garden', () => {
  it('thresholds are strictly increasing starting at 0', () => {
    expect(GARDEN_ELEMENTS[0].minXP).toBe(0);
    for (let i = 1; i < GARDEN_ELEMENTS.length; i++) {
      expect(GARDEN_ELEMENTS[i].minXP).toBeGreaterThan(GARDEN_ELEMENTS[i - 1].minXP);
    }
  });

  it('unlocks accumulate with xp', () => {
    expect(getUnlockedElements(0)).toHaveLength(1);
    expect(getUnlockedElements(30).map((e) => e.id)).toContain('stone-1');
    expect(getUnlockedElements(999999)).toHaveLength(GARDEN_ELEMENTS.length);
  });

  it('getNextUnlock returns the first locked element, null at the end', () => {
    expect(getNextUnlock(0).id).toBe('stone-1');
    expect(getNextUnlock(999999)).toBe(null);
  });

  it('getNewUnlocks reports threshold crossings', () => {
    const ids = getNewUnlocks(20, 100).map((e) => e.id);
    expect(ids).toEqual(['stone-1', 'raked-sand']);
    expect(getNewUnlocks(100, 100)).toHaveLength(0);
  });
});
