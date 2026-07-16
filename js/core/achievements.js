/**
 * Achievements - one-time badges, each worth a small XP bonus.
 * `check(state, ctx)` runs after every completed session and on app open.
 * ctx carries facts about the just-completed session when there is one.
 */

export const ACHIEVEMENT_XP = 10;

export const ACHIEVEMENTS = [
  {
    id: 'first-sit',
    name: 'First Sit',
    desc: 'Complete your first session',
    check: (state) => state.totals.sessions >= 1
  },
  {
    id: 'ten-sits',
    name: 'Ten Sits',
    desc: 'Complete 10 sessions',
    check: (state) => state.totals.sessions >= 10
  },
  {
    id: 'fifty-sits',
    name: 'Devoted',
    desc: 'Complete 50 sessions',
    check: (state) => state.totals.sessions >= 50
  },
  {
    id: 'streak-3',
    name: 'Kindling',
    desc: 'Reach a 3-day streak',
    check: (state) => state.streak.longest >= 3
  },
  {
    id: 'streak-7',
    name: 'Steady Flame',
    desc: 'Reach a 7-day streak',
    check: (state) => state.streak.longest >= 7
  },
  {
    id: 'streak-30',
    name: 'Month of Stillness',
    desc: 'Reach a 30-day streak',
    check: (state) => state.streak.longest >= 30
  },
  {
    id: 'streak-100',
    name: 'Hundred Days',
    desc: 'Reach a 100-day streak',
    check: (state) => state.streak.longest >= 100
  },
  {
    id: 'minutes-60',
    name: 'One Hour',
    desc: '60 minutes of practice in total',
    check: (state) => state.totals.minutes >= 60
  },
  {
    id: 'minutes-500',
    name: 'Deep Well',
    desc: '500 minutes of practice in total',
    check: (state) => state.totals.minutes >= 500
  },
  {
    id: 'minutes-1000',
    name: 'Thousand Minutes',
    desc: '1000 minutes of practice in total',
    check: (state) => state.totals.minutes >= 1000
  },
  {
    id: 'long-sit-20',
    name: 'Long Sit',
    desc: 'Complete a 20-minute session',
    check: (state, ctx) => (ctx && ctx.sessionMinutes >= 20) || false
  },
  {
    id: 'long-sit-45',
    name: 'Unmoving',
    desc: 'Complete a 45-minute session',
    check: (state, ctx) => (ctx && ctx.sessionMinutes >= 45) || false
  },
  {
    id: 'early-bird',
    name: 'Dawn Sitter',
    desc: 'Complete a session before 8am',
    check: (state, ctx) => (ctx && ctx.hour < 8) || false
  },
  {
    id: 'night-owl',
    name: 'Night Stillness',
    desc: 'Complete a session after 10pm',
    check: (state, ctx) => (ctx && ctx.hour >= 22) || false
  },
  {
    id: 'all-quests',
    name: 'Quest Day',
    desc: 'Complete all three quests in one day',
    check: (state, ctx) => (ctx && ctx.questsAwardedToday >= 3) || false
  },
  {
    id: 'lantern-saved',
    name: 'Sheltered Flame',
    desc: 'A lantern protects your flame through a missed day',
    check: (state, ctx) => (ctx && ctx.lanternsUsed > 0) || false
  }
];

/**
 * Award any achievements whose conditions are now true.
 * Returns the newly earned ones: [{ id, name, desc }].
 */
export function awardNewAchievements(state, todayStr, ctx = {}) {
  const earned = [];
  for (const a of ACHIEVEMENTS) {
    if (state.achievements[a.id]) continue;
    if (a.check(state, ctx)) {
      state.achievements[a.id] = todayStr;
      state.xp += ACHIEVEMENT_XP;
      earned.push(a);
    }
  }
  return earned;
}
