import { loadState, saveState, clearState } from '../core/storage.js';
import { createInitialState } from '../core/state.js';
import { reconcile, recordCompletedSession } from '../core/game.js';
import { getTodayDateString } from '../utils/date-helpers.js';
import { setVolume, playPreview } from '../core/audio.js';
import { ACHIEVEMENTS } from '../core/achievements.js';
import { HomeView } from './home-view.js';
import { TimerView } from './timer-view.js';
import { CompleteView } from './complete-view.js';
import { GardenView } from './garden-view.js';

const $ = (id) => document.getElementById(id);

class App {
  constructor() {
    this.state = loadState();

    this.homeView = new HomeView({
      rankName: $('rank-name'),
      rankXp: $('rank-xp'),
      rankProgressFill: $('rank-progress-fill'),
      candleStage: $('candle-stage'),
      flameHint: $('flame-hint'),
      streakNumber: $('streak-number'),
      streakLabel: $('streak-label'),
      lanterns: $('lanterns'),
      progressLabel: $('progress-label'),
      progressFill: $('progress-fill'),
      questList: $('quest-list')
    });

    this.timerView = new TimerView(
      {
        setup: $('timer-setup'),
        active: $('timer-active'),
        goalHint: $('timer-goal-hint'),
        durationValue: $('timer-duration'),
        decrease: $('timer-decrease'),
        increase: $('timer-increase'),
        start: $('timer-start'),
        back: $('timer-back'),
        stop: $('timer-stop'),
        time: $('timer-time'),
        ringProgress: $('timer-ring-progress')
      },
      {
        onSessionComplete: (minutes) => this._sessionCompleted(minutes),
        onExit: () => this.showView('home'),
        getLastDuration: () => this.state?.settings.lastDuration,
        setLastDuration: (m) => {
          if (this.state) {
            this.state.settings.lastDuration = m;
            saveState(this.state);
          }
        }
      }
    );

    this.completeView = new CompleteView(
      {
        xpHeadline: $('xp-headline'),
        gainsList: $('gains-list'),
        streak: $('complete-streak'),
        notices: $('complete-notices'),
        continue: $('complete-continue'),
        garden: $('complete-garden')
      },
      {
        onContinue: () => this.showView('home'),
        onVisitGarden: () => this.showView('garden')
      }
    );

    this.gardenView = new GardenView({
      svg: $('garden-svg'),
      next: $('garden-next'),
      stats: $('garden-stats')
    });

    this._wireOnboarding();
    this._wireNav();
    this._wireSettings();
    this._wireAchievements();

    $('btn-meditate').addEventListener('click', () => this.showView('timer'));

    // Refresh streak/quests when the app returns to the foreground
    // (a PWA left open overnight would otherwise show yesterday)
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && this.state) {
        reconcile(this.state);
        saveState(this.state);
        if (this.currentView === 'home') this.homeView.render(this.state);
      }
    });

    if (!this.state) {
      this.showView('onboarding');
    } else {
      reconcile(this.state);
      setVolume(this.state.settings.volume);
      saveState(this.state);
      this.showView('home');
    }
  }

  showView(name) {
    this.currentView = name;
    for (const view of document.querySelectorAll('.view')) {
      view.classList.remove('active');
    }
    $(`${name}-view`).classList.add('active');

    const nav = $('bottom-nav');
    nav.classList.toggle('visible', name === 'home' || name === 'garden');
    $('nav-home').classList.toggle('active', name === 'home');
    $('nav-garden').classList.toggle('active', name === 'garden');

    if (name === 'home') this.homeView.render(this.state);
    if (name === 'garden') this.gardenView.render(this.state);
    if (name === 'timer') this.timerView.show(this.state.settings.dailyGoal);
  }

  _sessionCompleted(minutes) {
    const summary = recordCompletedSession(this.state, minutes);
    saveState(this.state);
    this.completeView.render(summary);
    this.showView('complete');
  }

  _wireOnboarding() {
    let goal = 10;
    const display = $('onboard-goal');
    $('onboard-decrease').addEventListener('click', () => {
      goal = Math.max(1, goal - 1);
      display.textContent = goal;
    });
    $('onboard-increase').addEventListener('click', () => {
      goal = Math.min(120, goal + 1);
      display.textContent = goal;
    });
    $('onboard-start').addEventListener('click', () => {
      this.state = createInitialState(goal, getTodayDateString());
      saveState(this.state);
      this.showView('home');
    });
  }

  _wireNav() {
    $('nav-home').addEventListener('click', () => this.showView('home'));
    $('nav-garden').addEventListener('click', () => this.showView('garden'));
  }

  _wireSettings() {
    const modal = $('settings-modal');
    const goalDisplay = $('settings-goal');
    const volumeSlider = $('settings-volume');

    $('btn-settings').addEventListener('click', () => {
      goalDisplay.textContent = this.state.settings.dailyGoal;
      volumeSlider.value = Math.round(this.state.settings.volume * 100);
      modal.classList.add('visible');
    });

    $('settings-goal-decrease').addEventListener('click', () => {
      this.state.settings.dailyGoal = Math.max(1, this.state.settings.dailyGoal - 1);
      goalDisplay.textContent = this.state.settings.dailyGoal;
      saveState(this.state);
    });
    $('settings-goal-increase').addEventListener('click', () => {
      this.state.settings.dailyGoal = Math.min(120, this.state.settings.dailyGoal + 1);
      goalDisplay.textContent = this.state.settings.dailyGoal;
      saveState(this.state);
    });

    volumeSlider.addEventListener('input', () => {
      this.state.settings.volume = volumeSlider.value / 100;
      setVolume(this.state.settings.volume);
      saveState(this.state);
    });

    $('settings-preview').addEventListener('click', () => playPreview());

    $('settings-close').addEventListener('click', () => {
      modal.classList.remove('visible');
      this.homeView.render(this.state);
    });

    $('settings-reset').addEventListener('click', () => {
      if (confirm('Reset all data? Your streak, XP, and garden will be lost.')) {
        clearState();
        location.reload();
      }
    });
  }

  _wireAchievements() {
    const modal = $('achievements-modal');
    $('btn-achievements').addEventListener('click', () => {
      const list = $('achievements-list');
      list.innerHTML = ACHIEVEMENTS.map((a) => {
        const earned = this.state.achievements[a.id];
        return `
          <div class="achievement-row ${earned ? '' : 'locked'}">
            <div class="achievement-badge">${earned ? '&#x2726;' : '&#x25CB;'}</div>
            <div>
              <div class="achievement-name">${a.name}</div>
              <div class="achievement-desc">${a.desc}</div>
            </div>
          </div>`;
      }).join('');
      modal.classList.add('visible');
    });
    $('achievements-close').addEventListener('click', () => {
      modal.classList.remove('visible');
    });
  }
}

new App();
