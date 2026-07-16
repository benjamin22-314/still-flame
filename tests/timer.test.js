import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MeditationTimer, formatTimeDisplay } from '../js/core/timer.js';

describe('MeditationTimer', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('counts down and completes', () => {
    const timer = new MeditationTimer();
    const onComplete = vi.fn();
    timer.onComplete = onComplete;
    timer.start(1);

    vi.advanceTimersByTime(59 * 1000);
    expect(onComplete).not.toHaveBeenCalled();
    expect(timer.getTimeRemaining()).toBe(1);

    vi.advanceTimersByTime(2 * 1000);
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(timer.isRunning()).toBe(false);
  });

  it('fires a minute bell at each whole-minute boundary, not at the end', () => {
    const timer = new MeditationTimer();
    const onMinute = vi.fn();
    const onComplete = vi.fn();
    timer.onMinuteInterval = onMinute;
    timer.onComplete = onComplete;
    timer.start(3);

    vi.advanceTimersByTime(61 * 1000);
    expect(onMinute).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(60 * 1000);
    expect(onMinute).toHaveBeenCalledTimes(2);
    vi.advanceTimersByTime(60 * 1000);
    // The 3-minute boundary is the session end - complete, not a minute bell
    expect(onMinute).toHaveBeenCalledTimes(2);
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('chimes once, not a burst, after sleeping past several boundaries', () => {
    // Simulate the phone sleeping: wall-clock jumps but only one tick fires.
    let fakeNow = 0;
    const timer = new MeditationTimer(() => fakeNow);
    const onMinute = vi.fn();
    timer.onMinuteInterval = onMinute;
    timer.start(10);

    fakeNow = 3.5 * 60 * 1000; // wake 3.5 minutes in
    vi.advanceTimersByTime(250);
    expect(onMinute).toHaveBeenCalledTimes(1);

    // Next boundary still chimes normally
    fakeNow = 4 * 60 * 1000 + 500;
    vi.advanceTimersByTime(250);
    expect(onMinute).toHaveBeenCalledTimes(2);
  });

  it('tracks progress', () => {
    const timer = new MeditationTimer();
    timer.start(10);
    vi.advanceTimersByTime(5 * 60 * 1000);
    expect(timer.getProgress()).toBeCloseTo(0.5);
    timer.stop();
  });
});

describe('formatTimeDisplay', () => {
  it('formats mm:ss', () => {
    expect(formatTimeDisplay(0)).toBe('0:00');
    expect(formatTimeDisplay(61)).toBe('1:01');
    expect(formatTimeDisplay(600)).toBe('10:00');
  });
});
