export class CompleteView {
  constructor(elements, { onContinue, onVisitGarden }) {
    this.el = elements;
    this.el.continue.addEventListener('click', () => onContinue());
    this.el.garden.addEventListener('click', () => onVisitGarden());
  }

  render(summary) {
    this.el.xpHeadline.textContent = `+${summary.xpGained} XP`;

    const rows = [];
    rows.push(gainRow(`${summary.minutes} minutes of stillness`, summary.minutesXP));
    if (summary.goalBonusXP > 0) {
      rows.push(gainRow('Daily goal met', summary.goalBonusXP));
    }
    for (const q of summary.quests) {
      rows.push(gainRow(`Quest: ${q.label}`, q.xp));
    }
    for (const a of summary.achievements) {
      rows.push(gainRow(`Achievement: ${a.name}`, 10));
    }
    this.el.gainsList.innerHTML = rows.join('');

    if (summary.streak > 0) {
      const grew = summary.streakGrew && summary.goalMetNow;
      this.el.streak.innerHTML = grew
        ? `Your flame burns on - <span class="big">day ${summary.streak}</span>`
        : `Streak: <span class="big">day ${summary.streak}</span>`;
    } else {
      this.el.streak.textContent = 'Meet your daily goal to light your flame.';
    }

    const notices = [];
    if (summary.lanternEarned) {
      notices.push('<div class="notice">You earned a lantern - it will shelter your flame if you miss a day.</div>');
    }
    for (const u of summary.unlocks) {
      notices.push(`<div class="notice sage">New in your garden: ${u.name}</div>`);
    }
    this.el.notices.innerHTML = notices.join('');
    this.el.garden.hidden = summary.unlocks.length === 0;
  }
}

function gainRow(label, xp) {
  return `<div class="gain-row"><span>${label}</span><span class="gain-xp">+${xp} XP</span></div>`;
}
