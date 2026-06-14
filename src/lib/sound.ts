let voicesCache: SpeechSynthesisVoice[] = [];

const refreshVoices = () => {
  if (!('speechSynthesis' in window)) return;
  voicesCache = window.speechSynthesis.getVoices();
};

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  refreshVoices();
  window.speechSynthesis.onvoiceschanged = refreshVoices;
}

interface SpeakOpts {
  rate?: number;
  pitch?: number;
  volume?: number;
  interrupt?: boolean;
}

export const speak = (text: string, opts: SpeakOpts = {}): void => {
  if (!('speechSynthesis' in window)) return;
  if (!text) return;

  const { rate = 1.05, pitch = 1.05, volume = 1.0, interrupt = true } = opts;

  if (interrupt) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }

  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'ja-JP';
  u.rate = rate;
  u.pitch = pitch;
  u.volume = volume;

  if (voicesCache.length === 0) refreshVoices();
  const ja = voicesCache.find((v) => v.lang.toLowerCase().startsWith('ja'));
  if (ja) u.voice = ja;

  try {
    window.speechSynthesis.speak(u);
  } catch (err) {
    console.warn('speak failed', err);
  }
};

export const speakIfEnabled = (
  text: string,
  enabled: boolean,
  opts?: SpeakOpts,
): void => {
  if (enabled) speak(text, opts);
};
