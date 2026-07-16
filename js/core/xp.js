/**
 * XP and ranks. 1 XP per completed minute, plus bonuses for the daily goal,
 * quests, and achievements. Ranks carry contemplative names rather than
 * levels - the ladder gets steep on purpose, so late ranks feel earned.
 */

export const RANKS = [
  { name: 'Settling', minXP: 0 },
  { name: 'Noticing', minXP: 50 },
  { name: 'Returning', minXP: 150 },
  { name: 'Steadying', minXP: 350 },
  { name: 'Centering', minXP: 700 },
  { name: 'Abiding', minXP: 1200 },
  { name: 'Deepening', minXP: 2000 },
  { name: 'Clearing', minXP: 3200 },
  { name: 'Still Water', minXP: 5000 },
  { name: 'Open Sky', minXP: 7500 },
  { name: 'Mountain', minXP: 11000 },
  { name: 'Luminous', minXP: 16000 }
];

export function sessionXP(minutes) {
  return Math.round(minutes);
}

export function getRank(xp) {
  let rank = RANKS[0];
  for (const r of RANKS) {
    if (xp >= r.minXP) rank = r;
  }
  return rank;
}

export function getNextRank(xp) {
  for (const r of RANKS) {
    if (xp < r.minXP) return r;
  }
  return null; // top rank reached
}

/** Fraction of the way from the current rank to the next (0..1). */
export function getRankProgress(xp) {
  const current = getRank(xp);
  const next = getNextRank(xp);
  if (!next) return 1;
  return (xp - current.minXP) / (next.minXP - current.minXP);
}
