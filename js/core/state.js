/**
 * Central state shape. Everything lives in one object persisted to
 * localStorage - no server, no accounts.
 */

export const MAX_LANTERNS = 2;
export const LANTERN_EVERY_DAYS = 7;
export const DAILY_GOAL_BONUS_XP = 10;
export const SESSION_LOG_CAP = 300;

export function createInitialState(dailyGoal, todayStr) {
  return {
    version: 1,
    createdAt: todayStr,
    settings: {
      dailyGoal,
      volume: 0.8,
      lastDuration: dailyGoal
    },
    xp: 0,
    lanterns: 0,
    streak: {
      current: 0,
      longest: 0,
      // Last date that counted toward the streak (goal met or lantern-shielded)
      lastDate: null
    },
    totals: {
      sessions: 0,
      minutes: 0
    },
    // dateStr -> day record
    days: {},
    // Most recent sessions, newest last: { date, minutes, endedAt }
    sessionLog: [],
    // achievement id -> dateStr earned
    achievements: {}
  };
}

export function emptyDay() {
  return {
    minutes: 0,
    sessions: 0,
    longestSession: 0,
    morningSession: false,   // any session completed before 12:00
    eveningSession: false,   // any session completed at/after 19:00
    goalMet: false,
    shielded: false,         // a lantern covered this missed day
    questsAwarded: []        // quest ids already paid out
  };
}

export function getDay(state, dateStr) {
  if (!state.days[dateStr]) {
    state.days[dateStr] = emptyDay();
  }
  return state.days[dateStr];
}
