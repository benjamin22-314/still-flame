import { describe, it, expect } from 'vitest';
import { createInitialState } from '../js/core/state.js';
import { recordCompletedSession, reconcile } from '../js/core/game.js';
import { getDailyQuests } from '../js/core/quests.js';

function at(dateStr, hour = 9) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d, hour, 0, 0);
}

describe('recordCompletedSession', () => {
  it('accumulates minutes and meets the goal across sessions', () => {
    const state = createInitialState(10, '2026-07-16');
    const first = recordCompletedSession(state, 5, at('2026-07-16'));
    expect(first.goalMetNow).toBe(false);
    expect(first.streak).toBe(0);

    const second = recordCompletedSession(state, 5, at('2026-07-16'));
    expect(second.goalMetNow).toBe(true);
    expect(second.streak).toBe(1);
    expect(state.days['2026-07-16'].minutes).toBe(10);
  });

  it('grants minute XP, goal bonus, and first-sit achievement', () => {
    const state = createInitialState(10, '2026-07-16');
    const res = recordCompletedSession(state, 10, at('2026-07-16'));
    expect(res.minutesXP).toBe(10);
    expect(res.goalBonusXP).toBe(10);
    expect(res.achievements.map((a) => a.id)).toContain('first-sit');
    expect(res.xpGained).toBe(state.xp);
  });

  it('completes matching daily quests exactly once', () => {
    const state = createInitialState(10, '2026-07-16');
    // A long, late session satisfies most quest kinds at once
    const res = recordCompletedSession(state, 25, at('2026-07-16', 20));
    const questIds = getDailyQuests('2026-07-16').map((q) => q.id);
    for (const q of res.quests) {
      expect(questIds).toContain(q.id);
    }
    const again = recordCompletedSession(state, 25, at('2026-07-16', 20));
    const repeated = again.quests.filter((q) => res.quests.some((p) => p.id === q.id));
    expect(repeated).toHaveLength(0);
  });

  it('builds a multi-day streak', () => {
    const state = createInitialState(10, '2026-07-16');
    recordCompletedSession(state, 10, at('2026-07-16'));
    recordCompletedSession(state, 10, at('2026-07-17'));
    const res = recordCompletedSession(state, 10, at('2026-07-18'));
    expect(res.streak).toBe(3);
    expect(state.streak.longest).toBe(3);
  });

  it('reports garden unlocks when XP crosses a threshold', () => {
    const state = createInitialState(10, '2026-07-16');
    state.xp = 29;
    const res = recordCompletedSession(state, 2, at('2026-07-16'));
    expect(res.unlocks.map((u) => u.id)).toContain('stone-1');
  });
});

describe('reconcile', () => {
  it('uses a lantern on app open after a missed day', () => {
    const state = createInitialState(10, '2026-07-16');
    recordCompletedSession(state, 10, at('2026-07-16'));
    state.lanterns = 1;

    const res = reconcile(state, at('2026-07-18')); // missed the 17th
    expect(res.lanternsUsed).toBe(1);
    expect(res.flameWentOut).toBe(false);
    expect(state.streak.current).toBe(1);
    expect(res.achievements.map((a) => a.id)).toContain('lantern-saved');
  });

  it('flame goes out with no lantern', () => {
    const state = createInitialState(10, '2026-07-16');
    recordCompletedSession(state, 10, at('2026-07-16'));

    const res = reconcile(state, at('2026-07-19'));
    expect(res.flameWentOut).toBe(true);
    expect(state.streak.current).toBe(0);
  });
});
