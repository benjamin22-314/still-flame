import { GARDEN_ELEMENTS, getNextUnlock } from '../core/garden.js';

export class GardenView {
  constructor(elements) {
    this.el = elements;
  }

  render(state) {
    // Show unlocked layers, hide locked ones
    for (const element of GARDEN_ELEMENTS) {
      const layer = this.el.svg.querySelector(`#${element.svgId}`);
      if (!layer) continue;
      layer.style.display = state.xp >= element.minXP ? '' : 'none';
    }
    // The sapling matures into the bonsai - swap rather than stack
    if (state.xp >= 1300) {
      const sapling = this.el.svg.querySelector('#g-sapling');
      if (sapling) sapling.style.display = 'none';
    }

    const next = getNextUnlock(state.xp);
    if (next) {
      const pct = Math.min(100, (state.xp / next.minXP) * 100);
      this.el.next.innerHTML = `
        Next: <strong>${next.name}</strong> at ${next.minXP} XP
        <div class="progress-bar-track"><div class="progress-bar-fill" style="width:${pct}%"></div></div>
        <div style="margin-top:0.3rem;font-size:0.72rem;color:var(--ink-faint)">${state.xp} / ${next.minXP} XP</div>`;
    } else {
      this.el.next.innerHTML = 'Your garden is complete. The practice continues.';
    }

    const hours = Math.floor(state.totals.minutes / 60);
    const mins = state.totals.minutes % 60;
    this.el.stats.innerHTML = `
      <div class="garden-stat"><div class="value">${state.totals.sessions}</div><div class="label">Sessions</div></div>
      <div class="garden-stat"><div class="value">${hours}h ${mins}m</div><div class="label">Practice</div></div>
      <div class="garden-stat"><div class="value">${state.streak.longest}</div><div class="label">Best streak</div></div>`;
  }
}
