/**
 * Synthesized bells via Web Audio.
 *
 * Why the old app was too quiet on phones: its loudest partials sat at
 * ~350 Hz, and phone speakers roll off steeply below ~500 Hz - most of the
 * sound physically couldn't leave the speaker. These voices keep their
 * energy in the 500-2600 Hz band, run hotter, and a limiter on the master
 * bus catches the peaks. A user volume setting scales everything.
 */

let audioContext = null;
let masterGain = null;
let limiter = null;
let volume = 0.8;

export function setVolume(v) {
  volume = Math.min(1, Math.max(0, v));
  if (masterGain) {
    masterGain.gain.setValueAtTime(volume, audioContext.currentTime);
  }
}

export function getVolume() {
  return volume;
}

export function initAudio() {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();

    // Voices are mixed hot; the limiter stops the sum from clipping.
    limiter = audioContext.createDynamicsCompressor();
    limiter.threshold.setValueAtTime(-6, audioContext.currentTime);
    limiter.knee.setValueAtTime(3, audioContext.currentTime);
    limiter.ratio.setValueAtTime(20, audioContext.currentTime);
    limiter.attack.setValueAtTime(0.002, audioContext.currentTime);
    limiter.release.setValueAtTime(0.15, audioContext.currentTime);

    masterGain = audioContext.createGain();
    masterGain.gain.setValueAtTime(volume, audioContext.currentTime);

    limiter.connect(masterGain);
    masterGain.connect(audioContext.destination);
  }
  if (audioContext.state === 'suspended') {
    audioContext.resume();
  }
}

/**
 * One bell strike. Inharmonic partials (bell-like ratios) starting from
 * `baseFreq`, with a brief bright transient for the "strike" feel.
 */
function strikeBell(when, baseFreq, peak, decay) {
  const partials = [
    { ratio: 1.0, gain: 1.0 },
    { ratio: 2.0, gain: 0.6 },
    { ratio: 2.74, gain: 0.35 },
    { ratio: 3.76, gain: 0.2 },
    { ratio: 5.4, gain: 0.1 }
  ];

  for (const p of partials) {
    const freq = baseFreq * p.ratio;
    if (freq > 8000) continue;
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, when);
    // Higher partials die faster, like a real bell
    const partialDecay = decay / (1 + 0.8 * (p.ratio - 1));
    const g = peak * p.gain;
    gain.gain.setValueAtTime(0, when);
    gain.gain.linearRampToValueAtTime(g, when + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, when + partialDecay);
    osc.connect(gain);
    gain.connect(limiter);
    osc.start(when);
    osc.stop(when + partialDecay + 0.1);
  }

  // Strike transient - short, bright, gives the "struck metal" attack
  const osc = audioContext.createOscillator();
  const gain = audioContext.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(baseFreq * 3.2, when);
  osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.8, when + 0.12);
  gain.gain.setValueAtTime(peak * 0.5, when);
  gain.gain.exponentialRampToValueAtTime(0.001, when + 0.12);
  osc.connect(gain);
  gain.connect(limiter);
  osc.start(when);
  osc.stop(when + 0.2);
}

/** Light, short "ting" at each minute mark - present but not intrusive. */
export function playMinuteBell() {
  initAudio();
  strikeBell(audioContext.currentTime, 880, 0.55, 2.2);
}

/** Medium bell marking the start of a session. */
export function playStartBell() {
  initAudio();
  strikeBell(audioContext.currentTime, 660, 0.8, 4.0);
}

/**
 * Session end: three unhurried gong strikes, descending slightly -
 * unmistakably different from the minute ting, and loud enough to
 * reach you from across the room.
 */
export function playEndGong() {
  initAudio();
  const now = audioContext.currentTime;
  strikeBell(now, 587, 1.0, 5.0);
  strikeBell(now + 2.0, 587, 1.0, 5.0);
  strikeBell(now + 4.0, 523, 1.0, 6.5);
}

/** For the settings screen: hear the minute bell, then one end strike. */
export function playPreview() {
  initAudio();
  const now = audioContext.currentTime;
  strikeBell(now, 880, 0.55, 2.2);
  strikeBell(now + 2.0, 587, 1.0, 5.0);
}
