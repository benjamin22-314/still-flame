import { describe, it, expect } from 'vitest';
import { createInitialState, getDay } from '../js/core/state.js';
import { reconcileStreak, recordGoalMet, getFlameState } from '../js/core/streak.js';

function stateWithStreak(current, lastDate, lanterns = 0) {
  const s = createInitialState(10, '2026-01-01');
  s.streak.current = current;
  s.streak.longest = current;
  s.streak.lastDate = lastDate;
  s.lanterns = lanterns;
  return s;
}

describe('recordGoalMet', () => {
  it('starts a streak at 1', () => {
    const s = createInitialState(10, '2026-01-01');
    const res = recordGoalMet(s, '2026-01-01');
    expect(res.streak).toBe(1);
    expect(s.streak.lastDate).toBe('2026-01-01');
  });

  it('extends a streak from yesterday', () => {
    const s = stateWithStreak(4, '2026-01-04');
    const res = recordGoalMet(s, '2026-01-05');
    expect(res.streak).toBe(5);
    expect(s.streak.longest).toBe(5);
  });

  it('is idempotent for the same day', () => {
    const s = stateWithStreak(4, '2026-01-04');
    recordGoalMet(s, '2026-01-05');
    const res = recordGoalMet(s, '2026-01-05');
    expect(res.streak).toBe(5);
  });

  it('restarts at 1 after a gap (when no reconcile protected it)', () => {
    const s = stateWithStreak(4, '2026-01-04');
    const res = recordGoalMet(s, '2026-01-08');
    expect(res.streak).toBe(1);
  });

  it('earns a lantern at 7 consecutive days, capped at 2', () => {
    const s = stateWithStreak(6, '2026-01-06');
    const res = recordGoalMet(s, '2026-01-07');
    expect(res.lanternEarned).toBe(true);
    expect(s.lanterns).toBe(1);

    const s2 = stateWithStreak(13, '2026-01-13', 2);
    const res2 = recordGoalMet(s2, '2026-01-14');
    expect(res2.lanternEarned).toBe(false);
    expect(s2.lanterns).toBe(2);
  });
});

describe('reconcileStreak', () => {
  it('does nothing when last counted day was yesterday', () => {
    const s = stateWithStreak(3, '2026-01-04');
    const res = reconcileStreak(s, '2026-01-05');
    expect(res.flameWentOut).toBe(false);
    expect(s.streak.current).toBe(3);
  });

  it('consumes a lantern for a single missed day', () => {
    const s = stateWithStreak(7, '2026-01-07', 1);
    const res = reconcileStreak(s, '2026-01-09'); // missed the 8th
    expect(res.lanternsUsed).toBe(1);
    expect(s.lanterns).toBe(0);
    expect(s.streak.current).toBe(7);
    expect(getDay(s, '2026-01-08').shielded).toBe(true);
    expect(s.streak.lastDate).toBe('2026-01-08');
  });

  it('puts the flame out when a missed day has no lantern', () => {
    const s = stateWithStreak(7, '2026-01-07', 0);
    const res = reconcileStreak(s, '2026-01-09');
    expect(res.flameWentOut).toBe(true);
    expect(s.streak.current).toBe(0);
    expect(s.streak.lastDate).toBe(null);
  });

  it('covers multiple missed days while lanterns last', () => {
    const s = stateWithStreak(14, '2026-01-14', 2);
    const res = reconcileStreak(s, '2026-01-18'); // missed 15,16,17
    expect(res.lanternsUsed).toBe(2);
    expect(res.flameWentOut).toBe(true); // third miss unprotected
    expect(s.streak.current).toBe(0);
  });

  it('is idempotent across repeated app opens', () => {
    const s = stateWithStreak(7, '2026-01-07', 2);
    reconcileStreak(s, '2026-01-09');
    reconcileStreak(s, '2026-01-09');
    expect(s.lanterns).toBe(1);
    expect(s.streak.current).toBe(7);
  });

  it('streak continues after a shielded day', () => {
    const s = stateWithStreak(7, '2026-01-07', 1);
    reconcileStreak(s, '2026-01-09');
    const res = recordGoalMet(s, '2026-01-09');
    expect(res.streak).toBe(8);
  });
});

describe('getFlameState', () => {
  it('is out with no streak and nothing today', () => {
    const s = createInitialState(10, '2026-01-01');
    expect(getFlameState(s, '2026-01-01')).toBe('out');
  });

  it('is waiting when streak alive but today incomplete', () => {
    const s = stateWithStreak(3, '2026-01-04');
    expect(getFlameState(s, '2026-01-05')).toBe('waiting');
  });

  it('is lit when today goal met', () => {
    const s = stateWithStreak(3, '2026-01-04');
    getDay(s, '2026-01-05').goalMet = true;
    expect(getFlameState(s, '2026-01-05')).toBe('lit');
  });
});
