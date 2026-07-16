# Still Flame

A gamified meditation PWA. Duolingo's engine, meditation's soul: keep a candle lit by sitting every day, earn XP, complete daily quests, and grow a zen garden that makes months of practice visible.

No accounts, no server, no tracking - everything lives in your browser's localStorage.

## The Game

### The Flame (streak)

Your streak is a candle. Meet your daily goal and the flame burns bright; open the app with the day not yet done and it flickers low; miss a day and it goes out.

**Lanterns** protect you: every 7 consecutive streak days earns one (you can hold at most 2). If you miss a day while holding a lantern, it is consumed automatically and your flame survives - the streak neither grows nor resets for that day.

### XP and Ranks

- **1 XP per minute** of completed meditation
- **+10 XP** for meeting your daily goal
- **+15 to +25 XP** per completed quest
- **+10 XP** per achievement

XP carries you through contemplative ranks: Settling, Noticing, Returning, Steadying, Centering, Abiding, Deepening, Clearing, Still Water, Open Sky, Mountain, Luminous.

### Daily Quests

Three quests each day (e.g. "sit for 15 minutes in total", "complete a session before noon", "complete two sessions"). They are generated deterministically from the date with a seeded RNG - the same quests appear on every device with no server involved.

### The Zen Garden

The long-term progress map. XP unlocks garden elements one by one: stones, raked sand, moss, a bonsai that matures, a stone lantern, a pond with koi, a bridge, a cherry tree with falling blossoms, fireflies, a crane, the moon. Open the garden tab and see your practice as a place you built.

### Achievements

One-time badges for milestones: first sit, streak lengths, total minutes, long sits, dawn/late sessions, completing all three quests in a day, and having a lantern save your flame.

## Meditation Sessions

- Pick a duration (1-120 minutes) and begin.
- A bell rings at the start, a light **ting marks each minute**, and the session ends with **three slow gong strikes** - clearly distinct from the minute bell.
- A progress ring and a breathing indicator hold the screen; a screen wake lock keeps the phone awake during the sit.
- **Only sessions where the timer runs to zero count.** Ending early logs nothing.
- Multiple sessions accumulate toward the daily goal.

### Sound design notes

The bells are synthesized with the Web Audio API. Their energy sits in the 500-2600 Hz band where phone speakers are efficient (voicings below ~500 Hz are physically inaudible on most phones), a limiter on the master bus lets the voices run hot without clipping, and Settings has a **volume slider with a preview button** so you can tune it once on your actual device.

## Hosting with GitHub Pages

1. Push this repository to GitHub
2. Repository **Settings** > **Pages** > Source: **main** branch, root
3. The app is live at `https://yourusername.github.io/repository-name`

## Installing on Your Phone

**Android**: open the URL in Chrome > menu > "Add to Home Screen" / "Install app".

**iPhone**: open the URL in Safari > Share > "Add to Home Screen".

Once installed it works offline via a service worker.

## Development

```
npm install
npm test        # vitest unit tests for all game logic
```

## Project Structure

```
index.html                Single page: all views + modals + SVG scenes
manifest.json             PWA manifest
sw.js                     Service worker (relative paths, works on project Pages)
css/styles.css            All styling and animations
js/core/state.js          State shape and day records
js/core/game.js           Session-complete cascade through all systems
js/core/streak.js         Flame, lanterns, reconciliation on app open
js/core/xp.js             XP and ranks
js/core/quests.js         Seeded daily quests
js/core/achievements.js   Badges
js/core/garden.js         Garden unlock thresholds
js/core/timer.js          Timestamp-based countdown (throttle-proof)
js/core/audio.js          Synthesized bells (Web Audio)
js/core/storage.js        localStorage persistence
js/utils/date-helpers.js  Local-date math
js/utils/rng.js           Seeded RNG (mulberry32)
js/ui/                    View controllers
tests/                    Vitest unit tests
```

## Data

Everything is stored in localStorage under `still-flame-state`. Clearing site data resets the game. Nothing ever leaves your device.
