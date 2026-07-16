import { formatLocalDate } from '../utils/date-helpers.js';
import { getDay, DAILY_GOAL_BONUS_XP, SESSION_LOG_CAP } from './state.js';
import { reconcileStreak, recordGoalMet } from './streak.js';
import { sessionXP } from './xp.js';
import { awardNewQuests } from './quests.js';
import { awardNewAchievements } from './achievements.js';
import { getNewUnlocks } from './garden.js';

/**
 * Bring state up to date for app open / day rollover.
 * Returns { lanternsUsed, flameWentOut, achievements }.
 */
export function reconcile(state, now = new Date()) {
  const todayStr = formatLocalDate(now);
  const { lanternsUsed, flameWentOut } = reconcileStreak(state, todayStr);
  const achievements = awardNewAchievements(state, todayStr, { lanternsUsed });
  return { lanternsUsed, flameWentOut, achievements };
}

/**
 * Record a session where the timer ran to zero (only these count),
 * then cascade through every game system. Returns a summary the
 * completion screen renders:
 * {
 *   minutes, minutesXP, goalBonusXP, goalMetNow,
 *   streak, streakGrew, lanternEarned,
 *   quests: [{id,label,xp}], achievements: [{id,name,desc}],
 *   unlocks: [{id,name}], xpGained, xpTotal
 * }
 */
export function recordCompletedSession(state, minutes, now = new Date()) {
  const todayStr = formatLocalDate(now);
  const xpBefore = state.xp;

  reconcileStreak(state, todayStr);

  const day = getDay(state, todayStr);
  day.minutes += minutes;
  day.sessions += 1;
  day.longestSession = Math.max(day.longestSession, minutes);
  const hour = now.getHours();
  if (hour < 12) day.morningSession = true;
  if (hour >= 19) day.eveningSession = true;

  state.totals.sessions += 1;
  state.totals.minutes += minutes;
  state.sessionLog.push({ date: todayStr, minutes, endedAt: now.toISOString() });
  if (state.sessionLog.length > SESSION_LOG_CAP) {
    state.sessionLog = state.sessionLog.slice(-SESSION_LOG_CAP);
  }

  const minutesXP = sessionXP(minutes);
  state.xp += minutesXP;

  let goalBonusXP = 0;
  let streakGrew = false;
  let lanternEarned = false;
  const goalMetNow = !day.goalMet && day.minutes >= state.settings.dailyGoal;
  if (goalMetNow) {
    day.goalMet = true;
    goalBonusXP = DAILY_GOAL_BONUS_XP;
    state.xp += goalBonusXP;
    const res = recordGoalMet(state, todayStr);
    streakGrew = true;
    lanternEarned = res.lanternEarned;
  }

  const quests = awardNewQuests(state, todayStr, day);

  const achievements = awardNewAchievements(state, todayStr, {
    sessionMinutes: minutes,
    hour,
    questsAwardedToday: day.questsAwarded.length,
    lanternsUsed: 0
  });

  const unlocks = getNewUnlocks(xpBefore, state.xp);

  return {
    minutes,
    minutesXP,
    goalBonusXP,
    goalMetNow,
    streak: state.streak.current,
    streakGrew,
    lanternEarned,
    quests,
    achievements,
    unlocks,
    xpGained: state.xp - xpBefore,
    xpTotal: state.xp
  };
}
