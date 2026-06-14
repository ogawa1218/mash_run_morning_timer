let audioContext: AudioContext | null = null;
let unlocked = false;

type WindowWithWebkit = Window & { webkitAudioContext?: typeof AudioContext };

const getContext = (): AudioContext => {
  if (!audioContext) {
    const Ctor =
      window.AudioContext || (window as WindowWithWebkit).webkitAudioContext;
    audioContext = new Ctor();
  }
  return audioContext;
};

export const unlockAudio = (): void => {
  if (unlocked) return;
  try {
    const ctx = getContext();
    if (ctx.state === 'suspended') void ctx.resume();
    const buffer = ctx.createBuffer(1, 1, 22050);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.connect(ctx.destination);
    src.start(0);

    if ('speechSynthesis' in window) {
      const u = new SpeechSynthesisUtterance('');
      u.volume = 0;
      window.speechSynthesis.speak(u);
    }
    unlocked = true;
  } catch (err) {
    console.warn('unlockAudio failed', err);
  }
};

export const isAudioUnlocked = (): boolean => unlocked;

interface BeepOpts {
  freq?: number;
  durSec?: number;
  type?: OscillatorType;
  volume?: number;
}

export const playBeep = (opts: BeepOpts = {}): void => {
  const { freq = 880, durSec = 0.15, type = 'sine', volume = 0.4 } = opts;
  try {
    const ctx = getContext();
    if (ctx.state === 'suspended') void ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durSec);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + durSec + 0.02);
  } catch (err) {
    console.warn('playBeep failed', err);
  }
};

export const playChime = (volume = 0.5): void => {
  try {
    const ctx = getContext();
    if (ctx.state === 'suspended') void ctx.resume();
    const start = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t0 = start + i * 0.18;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0, t0);
      gain.gain.linearRampToValueAtTime(volume, t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.7);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.75);
    });
  } catch (err) {
    console.warn('playChime failed', err);
  }
};

export const playWakeSound = (volume = 0.4): void => {
  try {
    const ctx = getContext();
    if (ctx.state === 'suspended') void ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 6);
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + 2);
    gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 6);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 6.5);
  } catch (err) {
    console.warn('playWakeSound failed', err);
  }
};

export const playCountdownTick = (volume = 0.4): void => {
  playBeep({ freq: 880, durSec: 0.12, type: 'sine', volume });
};

export const playCountdownFinal = (volume = 0.5): void => {
  playBeep({ freq: 1320, durSec: 0.35, type: 'sine', volume });
};
