import { MeditationTimer, formatTimeDisplay } from '../core/timer.js';
import { playStartBell, playMinuteBell, playEndGong, initAudio } from '../core/audio.js';

const RING_CIRCUMFERENCE = 2 * Math.PI * 115;
const MIN_DURATION = 1;
const MAX_DURATION = 120;

export class TimerView {
  constructor(elements, { onSessionComplete, onExit, getLastDuration, setLastDuration }) {
    this.el = elements;
    this.onSessionComplete = onSessionComplete;
    this.onExit = onExit;
    this.getLastDuration = getLastDuration;
    this.setLastDuration = setLastDuration;
    this.timer = new MeditationTimer();
    this.duration = 10;
    this.wakeLock = null;

    this.el.decrease.addEventListener('click', () => this._adjust(-1));
    this.el.increase.addEventListener('click', () => this._adjust(1));
    this.el.start.addEventListener('click', () => this._begin());
    this.el.back.addEventListener('click', () => this.onExit());
    this.el.stop.addEventListener('click', () => this._endEarly());

    // Re-acquire the wake lock when returning to the app mid-session
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && this.timer.isRunning()) {
        this._requestWakeLock();
      }
    });

    this.timer.onTick = (remaining) => this._renderTick(remaining);
    this.timer.onMinuteInterval = () => {
      playMinuteBell();
      this._flash();
    };
    this.timer.onComplete = () => this._complete();
  }

  show(goalMinutes) {
    this.duration = this.getLastDuration() || goalMinutes || 10;
    this.el.goalHint.textContent = goalMinutes
      ? `Daily goal: ${goalMinutes} minutes`
      : '';
    this.el.durationValue.textContent = this.duration;
    this.el.setup.classList.add('active');
    this.el.active.classList.remove('active');
  }

  _adjust(delta) {
    this.duration = Math.min(MAX_DURATION, Math.max(MIN_DURATION, this.duration + delta));
    this.el.durationValue.textContent = this.duration;
  }

  _begin() {
    this.setLastDuration(this.duration);
    initAudio(); // inside the user gesture, so iOS unlocks audio
    playStartBell();
    this._flash();
    this._requestWakeLock();

    this.el.setup.classList.remove('active');
    this.el.active.classList.add('active');
    this._renderTick(this.duration * 60);
    this.timer.start(this.duration);
  }

  _renderTick(remaining) {
    this.el.time.textContent = formatTimeDisplay(remaining);
    const progress = this.timer.getProgress();
    this.el.ringProgress.style.strokeDashoffset =
      RING_CIRCUMFERENCE * (1 - progress);
  }

  _complete() {
    playEndGong();
    this._flash();
    this._releaseWakeLock();
    this.onSessionComplete(this.duration);
  }

  _endEarly() {
    // Ending early logs nothing - only sessions run to zero count.
    this.timer.stop();
    this._releaseWakeLock();
    this.onExit();
  }

  async _requestWakeLock() {
    try {
      if ('wakeLock' in navigator) {
        this.wakeLock = await navigator.wakeLock.request('screen');
      }
    } catch {
      // Wake lock denied (low battery etc) - the timer still works
    }
  }

  _releaseWakeLock() {
    if (this.wakeLock) {
      this.wakeLock.release().catch(() => {});
      this.wakeLock = null;
    }
  }

  _flash() {
    const flash = document.getElementById('bell-flash');
    flash.classList.remove('flash');
    void flash.offsetWidth; // restart the animation
    flash.classList.add('flash');
  }
}
