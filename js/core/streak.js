import { addDays, getDaysBetween } from '../utils/date-helpers.js';
import { MAX_LANTERNS, LANTERN_EVERY_DAYS, getDay } from './state.js';

/**
 * Streak rules ("the flame"):
 * - Meeting your daily goal keeps the flame lit and extends the streak.
 * - A missed day is covered automatically by a lantern if you hold one
 *   (the streak survives but does not grow). Otherwise the flame goes out.
 * - You earn a lantern every LANTERN_EVERY_DAYS consecutive streak days,
 *   holding at most MAX_LANTERNS.
 */

/**
 * Bring the streak up to date as of `todayStr`. Walks the days between the
 * last counted day and today, consuming lanterns for misses. Idempotent -
 * safe to call on every app open. Returns { lanternsUsed, flameWentOut }.
 */
export function reconcileStreak(state, todayStr) {
  const result = { lanternsUsed: 0, flameWentOut: false };
  const s = state.streak;
  if (!s.lastDate) return result;

  const gap = getDaysBetween(s.lastDate, todayStr);
  if (gap <= 1) return result; // yesterday or today - nothing missed

  let cursor = s.lastDate;
  for (let i = 1; i < gap; i++) {
    cursor = addDays(s.lastDate, i);
    const day = getDay(state, cursor);
    if (day.goalMet || day.shielded) {
      s.lastDate = cursor;
      continue;
    }
    if (state.lanterns > 0) {
      state.lanterns--;
      day.shielded = true;
      s.lastDate = cursor;
      result.lanternsUsed++;
    } else {
      s.current = 0;
      s.lastDate = null;
      result.flameWentOut = true;
      return result;
    }
  }
  return result;
}

/**
 * Called when today's goal transitions to met. Returns { streak, lanternEarned }.
 * Assumes reconcileStreak was already run for today.
 */
export function recordGoalMet(state, todayStr) {
  const s = state.streak;
  if (s.lastDate === todayStr) {
    return { streak: s.current, lanternEarned: false };
  }

  const continues =
    s.lastDate !== null && getDaysBetween(s.lastDate, todayStr) === 1;
  s.current = continues ? s.current + 1 : 1;
  s.lastDate = todayStr;
  s.longest = Math.max(s.longest, s.current);

  let lanternEarned = false;
  if (
    s.current > 0 &&
    s.current % LANTERN_EVERY_DAYS === 0 &&
    state.lanterns < MAX_LANTERNS
  ) {
    state.lanterns++;
    lanternEarned = true;
  }
  return { streak: s.current, lanternEarned };
}

/**
 * Flame display state for the home screen.
 * - 'lit'     : today's goal met - the flame burns bright
 * - 'waiting' : streak alive but today not yet done - low, flickering flame
 * - 'out'     : no streak - unlit wick
 */
export function getFlameState(state, todayStr) {
  const today = state.days[todayStr];
  if (today && today.goalMet) return 'lit';
  if (state.streak.current > 0) return 'waiting';
  return 'out';
}
