/**
 * Timestamp-based countdown timer. Computes remaining time from Date.now()
 * rather than counting interval ticks, so it stays accurate when the browser
 * throttles timers (backgrounded tab, dimmed phone screen).
 */
export class MeditationTimer {
  constructor(nowFn = () => Date.now()) {
    this.now = nowFn;
    this.intervalId = null;
    this.endTime = 0;
    this.totalSeconds = 0;
    this.lastRemaining = 0;
    this.lastWholeMinutesElapsed = 0;
    this.onTick = null;
    this.onComplete = null;
    this.onMinuteInterval = null;
  }

  start(minutes) {
    this.stop();
    this.totalSeconds = Math.round(minutes * 60);
    this.endTime = this.now() + this.totalSeconds * 1000;
    this.lastRemaining = this.totalSeconds;
    this.lastWholeMinutesElapsed = 0;
    this.intervalId = setInterval(() => this._tick(), 250);
  }

  _tick() {
    const remaining = this.getTimeRemaining();

    if (remaining <= 0) {
      this.lastRemaining = 0;
      this._notifyTick();
      this._finish();
      return;
    }

    // Fire the minute bell when a whole-minute boundary is crossed.
    // If the device slept past several boundaries, chime once - not a burst.
    const minutesElapsed = Math.floor((this.totalSeconds - remaining) / 60);
    if (minutesElapsed > this.lastWholeMinutesElapsed) {
      this.lastWholeMinutesElapsed = minutesElapsed;
      if (this.onMinuteInterval) {
        this.onMinuteInterval(Math.ceil(remaining / 60));
      }
    }

    if (remaining !== this.lastRemaining) {
      this.lastRemaining = remaining;
      this._notifyTick();
    }
  }

  stop() {
    if (this.intervalId !== null) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  getTimeRemaining() {
    if (this.endTime === 0) return 0;
    return Math.max(0, Math.ceil((this.endTime - this.now()) / 1000));
  }

  getProgress() {
    if (this.totalSeconds === 0) return 0;
    return (this.totalSeconds - this.lastRemaining) / this.totalSeconds;
  }

  getElapsedMinutes() {
    return (this.totalSeconds - this.lastRemaining) / 60;
  }

  isRunning() {
    return this.intervalId !== null;
  }

  _notifyTick() {
    if (this.onTick) {
      this.onTick(this.lastRemaining, this.getProgress());
    }
  }

  _finish() {
    this.stop();
    if (this.onComplete) this.onComplete();
  }
}

export function formatTimeDisplay(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}
