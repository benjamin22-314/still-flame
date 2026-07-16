import { seededRng, pickDistinct } from '../utils/rng.js';

/**
 * Daily quests, Duolingo-style. Three per day, chosen deterministically from
 * the date string - same quests on every device and after a reinstall,
 * with no server involved.
 *
 * Each quest's `check(day)` runs against the day record in state.
 */

export const QUEST_POOL = [
  {
    id: 'total-10',
    label: 'Sit for 10 minutes in total',
    xp: 15,
    check: (day) => day.minutes >= 10
  },
  {
    id: 'total-15',
    label: 'Sit for 15 minutes in total',
    xp: 20,
    check: (day) => day.minutes >= 15
  },
  {
    id: 'total-20',
    label: 'Sit for 20 minutes in total',
    xp: 25,
    check: (day) => day.minutes >= 20
  },
  {
    id: 'single-10',
    label: 'Complete a single sit of 10+ minutes',
    xp: 15,
    check: (day) => day.longestSession >= 10
  },
  {
    id: 'single-15',
    label: 'Complete a single sit of 15+ minutes',
    xp: 20,
    check: (day) => day.longestSession >= 15
  },
  {
    id: 'two-sessions',
    label: 'Complete two sessions today',
    xp: 20,
    check: (day) => day.sessions >= 2
  },
  {
    id: 'morning',
    label: 'Complete a session before noon',
    xp: 15,
    check: (day) => day.morningSession
  },
  {
    id: 'evening',
    label: 'Complete a session after 7pm',
    xp: 15,
    check: (day) => day.eveningSession
  }
];

export const QUESTS_PER_DAY = 3;

export function getDailyQuests(dateStr) {
  const rng = seededRng('still-flame-quests:' + dateStr);
  return pickDistinct(QUEST_POOL, QUESTS_PER_DAY, rng);
}

/**
 * Evaluate today's quests against the day record. Quests newly satisfied
 * (and not yet paid out) get their XP awarded exactly once.
 * Returns the quests that just completed: [{ id, label, xp }].
 */
export function awardNewQuests(state, dateStr, day) {
  const newlyCompleted = [];
  for (const quest of getDailyQuests(dateStr)) {
    if (day.questsAwarded.includes(quest.id)) continue;
    if (quest.check(day)) {
      day.questsAwarded.push(quest.id);
      state.xp += quest.xp;
      newlyCompleted.push(quest);
    }
  }
  return newlyCompleted;
}

/** Current status of today's quests for display. */
export function getQuestStatus(dateStr, day) {
  return getDailyQuests(dateStr).map((quest) => ({
    ...quest,
    done: day ? day.questsAwarded.includes(quest.id) || quest.check(day) : false
  }));
}
