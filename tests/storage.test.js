import { describe, it, expect, beforeEach } from 'vitest';
import { saveState, loadState, clearState } from '../js/core/storage.js';
import { createInitialState } from '../js/core/state.js';

describe('storage', () => {
  beforeEach(() => {
    clearState();
  });

  it('round-trips state', () => {
    const state = createInitialState(15, '2026-07-16');
    state.xp = 123;
    saveState(state);
    const loaded = loadState();
    expect(loaded).toEqual(state);
  });

  it('returns null when nothing saved', () => {
    expect(loadState()).toBe(null);
  });

  it('returns null for corrupt or foreign data', () => {
    localStorage.setItem('still-flame-state', 'not json {');
    expect(loadState()).toBe(null);
    localStorage.setItem('still-flame-state', JSON.stringify({ version: 99 }));
    expect(loadState()).toBe(null);
  });
});
