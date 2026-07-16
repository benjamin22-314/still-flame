import { describe, it, expect } from 'vitest';
import { getDailyQuests, awardNewQuests, QUESTS_PER_DAY, QUEST_POOL } from '../js/core/quests.js';
import { createInitialState, getDay } from '../js/core/state.js';

describe('getDailyQuests', () => {
  it('returns the required number of distinct quests', () => {
    const quests = getDailyQuests('2026-07-16');
    expect(quests).toHaveLength(QUESTS_PER_DAY);
    expect(new Set(quests.map((q) => q.id)).size).toBe(QUESTS_PER_DAY);
  });

  it('is deterministic for the same date', () => {
    const a = getDailyQuests('2026-07-16').map((q) => q.id);
    const b = getDailyQuests('2026-07-16').map((q) => q.id);
    expect(a).toEqual(b);
  });

  it('varies across dates', () => {
    const days = ['2026-07-16', '2026-07-17', '2026-07-18', '2026-07-19', '2026-07-20'];
    const signatures = new Set(days.map((d) => getDailyQuests(d).map((q) => q.id).join(',')));
    expect(signatures.size).toBeGreaterThan(1);
  });

  it('every pool quest has a working check', () => {
    const day = {
      minutes: 60, sessions: 3, longestSession: 30,
      morningSession: true, eveningSession: true,
      goalMet: true, shielded: false, questsAwarded: []
    };
    for (const q of QUEST_POOL) {
      expect(q.check(day)).toBe(true);
    }
  });
});

describe('awardNewQuests', () => {
  it('awards XP once per quest', () => {
    const state = createInitialState(10, '2026-07-16');
    const day = getDay(state, '2026-07-16');
    day.minutes = 60;
    day.sessions = 3;
    day.longestSession = 30;
    day.morningSession = true;
    day.eveningSession = true;

    const first = awardNewQuests(state, '2026-07-16', day);
    expect(first).toHaveLength(QUESTS_PER_DAY);
    const xpAfterFirst = state.xp;
    expect(xpAfterFirst).toBeGreaterThan(0);

    const second = awardNewQuests(state, '2026-07-16', day);
    expect(second).toHaveLength(0);
    expect(state.xp).toBe(xpAfterFirst);
  });
});
