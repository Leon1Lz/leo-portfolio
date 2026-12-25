/**
 * PART 13 — OPTIONAL MEDIEVAL AMBIENT AUDIO SYSTEM (Web Audio API)
 * Synthesizes an atmospheric castle soundscape (gentle northern wind, warm hearth
 * texture, subtle medieval fifth drone, and delicate metallic UI chimes) with
 * zero external audio downloads and ZERO unexpected autoplay.
 * Starts muted by default; user controls mute/unmute & volume (saved in sessionStorage).
 */

const STORAGE_VOL = 'leo_realm_audio_vol';
const STORAGE_ENABLED = 'leo_realm_audio_on';

export function createAmbientAudio({ onStateChange } = {}) {
  let ctx = null;
  let masterGain = null;
  let isEnabled = false;
  let pendingResume = sessionStorage.getItem(STORAGE_ENABLED) === '1';
  let volume = Math.min(1, Math.max(0, parseFloat(sessionStorage.getItem(STORAGE_VOL) || '0.35')));
  let noiseNodesStarted = false;

  function ensureGraph() {
    if (ctx) return true;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;

    ctx = new AudioCtx();
    masterGain = ctx.createGain();
    masterGain.gain.value = 0.0001;
    masterGain.connect(ctx.destination);

    // 1. Subtle Medieval Stone-Hall Drone (D2 = 73.42 Hz & A2 = 110 Hz)
    const droneFilter = ctx.createBiquadFilter();
    droneFilter.type = 'lowpass';
    droneFilter.frequency.value = 185;
    droneFilter.Q.value = 1.1;

    const droneGain = ctx.createGain();
    droneGain.gain.value = 0.14;
    droneFilter.connect(droneGain);
    droneGain.connect(masterGain);

    [73.42, 110.0, 146.83].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 2 ? 'sine' : 'triangle';
      osc.frequency.value = freq;
      const g = ctx.createGain();
      g.gain.value = idx === 0 ? 0.52 : idx === 1 ? 0.34 : 0.14;
      osc.connect(g);
      g.connect(droneFilter);
      osc.start();
    });

    // Slow breathing LFO on drone cutoff
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.08;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 45;
    lfo.connect(lfoGain);
    lfoGain.connect(droneFilter.frequency);
    lfo.start();

    // 2. Gentle Northern Wind & Subtle Hearth Ambience (Filtered Brown Noise)
    const bufferSize = ctx.sampleRate * 4;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
      data[i] *= 2.6;
    }

    const windSource = ctx.createBufferSource();
    windSource.buffer = noiseBuffer;
    windSource.loop = true;

    const windFilter = ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.value = 340;
    windFilter.Q.value = 0.9;

    const windGain = ctx.createGain();
    windGain.gain.value = 0.16;

    const windLfo = ctx.createOscillator();
    windLfo.frequency.value = 0.11;
    const windLfoGain = ctx.createGain();
    windLfoGain.gain.value = 120;
    windLfo.connect(windLfoGain);
    windLfoGain.connect(windFilter.frequency);
    windLfo.start();

    windSource.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(masterGain);
    windSource.start();

    // 3. Soft Hearth Warmth Layer (subtle warm low crackle bed)
    const hearthSource = ctx.createBufferSource();
    hearthSource.buffer = noiseBuffer;
    hearthSource.loop = true;
    const hearthFilter = ctx.createBiquadFilter();
    hearthFilter.type = 'lowpass';
    hearthFilter.frequency.value = 140;
    const hearthGain = ctx.createGain();
    hearthGain.gain.value = 0.12;
    hearthSource.connect(hearthFilter);
    hearthFilter.connect(hearthGain);
    hearthGain.connect(masterGain);
    hearthSource.start();

    noiseNodesStarted = true;
    return true;
  }

  function applyGain() {
    if (!ctx || !masterGain) return;
    const now = ctx.currentTime;
    const target = isEnabled ? Math.max(0.0001, volume * 0.55) : 0.0001;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setTargetAtTime(target, now, 0.28);
  }

  async function setEnabled(next) {
    pendingResume = false;
    isEnabled = Boolean(next);
    sessionStorage.setItem(STORAGE_ENABLED, isEnabled ? '1' : '0');
    if (isEnabled) {
      if (!ensureGraph()) return false;
      if (ctx.state === 'suspended') {
        await ctx.resume().catch(() => {});
      }
      applyGain();
      playChime('arrive');
    } else if (ctx && noiseNodesStarted) {
      applyGain();
    }
    onStateChange?.(isEnabled);
    return isEnabled;
  }

  // If user had audio enabled earlier in this session, smoothly unlock on first gesture (zero autoplay error)
  if (pendingResume) {
    const unlockOnGesture = () => {
      window.removeEventListener('pointerdown', unlockOnGesture);
      window.removeEventListener('keydown', unlockOnGesture);
      if (pendingResume) setEnabled(true);
    };
    window.addEventListener('pointerdown', unlockOnGesture, { once: true, passive: true });
    window.addEventListener('keydown', unlockOnGesture, { once: true, passive: true });
  }

  function setVolume(val) {
    volume = Math.min(1, Math.max(0, Number(val)));
    sessionStorage.setItem(STORAGE_VOL, String(volume));
    applyGain();
  }

  function playChime(type = 'click') {
    if (!isEnabled || !ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';

    if (type === 'hover') {
      osc.frequency.setValueAtTime(587.33, now); // D5 soft harp harmonic
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.03 * volume, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
      osc.stop(now + 0.16);
    } else if (type === 'arrive') {
      osc.frequency.setValueAtTime(293.66, now); // D4 -> A4 warm bell
      osc.frequency.exponentialRampToValueAtTime(440.0, now + 0.22);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.06 * volume, now + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
      osc.stop(now + 0.7);
    } else {
      osc.frequency.setValueAtTime(440.0, now);
      osc.frequency.exponentialRampToValueAtTime(587.33, now + 0.08);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.045 * volume, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
      osc.stop(now + 0.25);
    }

    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
  }

  return {
    toggle: () => setEnabled(!isEnabled),
    setEnabled,
    setVolume,
    playChime,
    isEnabled: () => isEnabled,
    isPendingResume: () => pendingResume,
    getVolume: () => volume
  };
}
