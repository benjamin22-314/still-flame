import { getTodayDateString } from '../utils/date-helpers.js';
import { getRank, getNextRank, getRankProgress } from '../core/xp.js';
import { getFlameState } from '../core/streak.js';
import { getQuestStatus } from '../core/quests.js';
import { MAX_LANTERNS } from '../core/state.js';

const LANTERN_SVG = `
<svg class="lantern" viewBox="0 0 20 26" aria-hidden="true">
  <line x1="10" y1="0" x2="10" y2="3" stroke="#7d7566" stroke-width="1.4"/>
  <rect x="4" y="3" width="12" height="2.4" rx="1.2" fill="#b8752c"/>
  <path d="M4 5.4 h12 v12 a6 6 0 0 1 -12 0 z" fill="#f6c26b"/>
  <path d="M7 5.4 h6 v13 a3 3 0 0 1 -6 0 z" fill="#fbe3b0"/>
  <rect x="6" y="20.5" width="8" height="2.2" rx="1.1" fill="#b8752c"/>
</svg>`;

const FLAME_HINTS = {
  lit: 'Your flame burns bright today.',
  waiting: 'Your flame is low - sit today to keep it burning.',
  out: 'Light your flame with a first sit.'
};

export class HomeView {
  constructor(elements) {
    this.el = elements;
  }

  render(state) {
    const todayStr = getTodayDateString();
    const day = state.days[todayStr];

    // Rank + XP
    const rank = getRank(state.xp);
    const next = getNextRank(state.xp);
    this.el.rankName.textContent = rank.name;
    this.el.rankXp.textContent = next
      ? `${state.xp} / ${next.minXP} XP`
      : `${state.xp} XP`;
    this.el.rankProgressFill.style.width = `${getRankProgress(state.xp) * 100}%`;

    // Candle flame state
    const flame = getFlameState(state, todayStr);
    this.el.candleStage.className = `candle-stage candle-${flame}`;
    this.el.flameHint.textContent = FLAME_HINTS[flame];

    // Streak + lanterns
    this.el.streakNumber.textContent = state.streak.current;
    this.el.streakLabel.textContent =
      state.streak.current === 1 ? 'day streak' : 'day streak';
    let lanternsHtml = '';
    for (let i = 0; i < MAX_LANTERNS; i++) {
      lanternsHtml += i < state.lanterns
        ? LANTERN_SVG
        : LANTERN_SVG.replace('class="lantern"', 'class="lantern empty"');
    }
    this.el.lanterns.innerHTML = lanternsHtml;

    // Today's minutes
    const minutes = day ? day.minutes : 0;
    const goal = state.settings.dailyGoal;
    this.el.progressLabel.textContent = `${minutes} / ${goal} minutes today`;
    this.el.progressFill.style.width = `${Math.min(100, (minutes / goal) * 100)}%`;

    // Quests
    const quests = getQuestStatus(todayStr, day);
    this.el.questList.innerHTML = quests
      .map(
        (q) => `
        <div class="quest-row ${q.done ? 'done' : ''}">
          <div class="quest-check">${q.done ? '&#10003;' : ''}</div>
          <div class="quest-label">${q.label}</div>
          <div class="quest-xp">+${q.xp} XP</div>
        </div>`
      )
      .join('');
  }
}
