/**
 * The zen garden - long-term visible progress. Elements unlock at XP
 * thresholds and are rendered as layers of the garden SVG scene.
 * `svgId` matches a <g> element id in the garden view's SVG.
 */

export const GARDEN_ELEMENTS = [
  { id: 'sand', name: 'Sand', minXP: 0, svgId: 'g-sand' },
  { id: 'stone-1', name: 'First Stone', minXP: 30, svgId: 'g-stone-1' },
  { id: 'raked-sand', name: 'Raked Sand', minXP: 80, svgId: 'g-raked-sand' },
  { id: 'moss', name: 'Moss', minXP: 150, svgId: 'g-moss' },
  { id: 'sapling', name: 'Bonsai Sapling', minXP: 250, svgId: 'g-sapling' },
  { id: 'stone-lantern', name: 'Stone Lantern', minXP: 400, svgId: 'g-stone-lantern' },
  { id: 'stone-2', name: 'Second Stone', minXP: 550, svgId: 'g-stone-2' },
  { id: 'pond', name: 'Pond', minXP: 750, svgId: 'g-pond' },
  { id: 'koi', name: 'Koi', minXP: 1000, svgId: 'g-koi' },
  { id: 'bonsai', name: 'Bonsai Matures', minXP: 1300, svgId: 'g-bonsai' },
  { id: 'bridge', name: 'Bridge', minXP: 1700, svgId: 'g-bridge' },
  { id: 'cherry-tree', name: 'Cherry Tree', minXP: 2200, svgId: 'g-cherry-tree' },
  { id: 'blossoms', name: 'Blossoms', minXP: 2800, svgId: 'g-blossoms' },
  { id: 'fireflies', name: 'Fireflies', minXP: 3500, svgId: 'g-fireflies' },
  { id: 'crane', name: 'Crane', minXP: 4500, svgId: 'g-crane' },
  { id: 'moon', name: 'Moon', minXP: 6000, svgId: 'g-moon' }
];

export function getUnlockedElements(xp) {
  return GARDEN_ELEMENTS.filter((e) => xp >= e.minXP);
}

export function getNextUnlock(xp) {
  return GARDEN_ELEMENTS.find((e) => xp < e.minXP) || null;
}

/** Elements newly unlocked when XP moves from before to after. */
export function getNewUnlocks(xpBefore, xpAfter) {
  return GARDEN_ELEMENTS.filter((e) => xpBefore < e.minXP && xpAfter >= e.minXP);
}
