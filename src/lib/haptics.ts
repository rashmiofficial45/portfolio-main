export type HapticKind =
  | "tap"
  | "selection"
  | "toggle"
  | "expand"
  | "collapse"
  | "open"
  | "close"
  | "step"
  | "navigate"
  | "download"
  | "success"
  | "error"
  | "hover";

export type ToggleDirection = "up" | "down";

const vibrationPatterns: Partial<Record<HapticKind, number | number[]>> = {
  tap: 16,
  selection: 10,
  toggle: 22,
  expand: 14,
  collapse: 10,
  open: 12,
  close: 8,
  step: 6,
  navigate: 12,
  download: [12, 32, 16],
  success: [16, 42, 24],
  error: [28, 40, 28],
};

let audioContext: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;
let soundEnabled = true;
const lastPlayedAt: Partial<Record<HapticKind, number>> = {};

const throttleMs: Partial<Record<HapticKind, number>> = {
  hover: 95,
  step: 35,
};

export function isSoundEnabled() {
  return soundEnabled;
}

export function setSoundEnabled(enabled: boolean) {
  soundEnabled = enabled;
}

function prefersReducedMotion() {
  return typeof window !== "undefined"
    && typeof window.matchMedia === "function"
    && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function hasUserActivation() {
  if (typeof navigator === "undefined" || !("userActivation" in navigator)) return true;
  return navigator.userActivation.hasBeenActive;
}

function isThrottled(kind: HapticKind) {
  const minGap = throttleMs[kind];
  if (!minGap) return false;
  const now = typeof performance !== "undefined" ? performance.now() : Date.now();
  const prev = lastPlayedAt[kind] ?? -Infinity;
  if (now - prev < minGap) return true;
  lastPlayedAt[kind] = now;
  return false;
}

function getAudioContext() {
  if (typeof window === "undefined") return null;
  const AudioCtx = window.AudioContext
    ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;

  if (!audioContext || audioContext.state === "closed") {
    audioContext = new AudioCtx();
    noiseBuffer = null;
  }
  if (audioContext.state === "suspended") {
    void audioContext.resume().catch(() => {});
  }
  return audioContext;
}

function getNoiseBuffer(ctx: AudioContext) {
  if (noiseBuffer) return noiseBuffer;
  const duration = 0.032;
  const length = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const channel = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    // Fast exponential decay shapes the noise into a crisp tactile transient.
    channel[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 2.3);
  }
  noiseBuffer = buffer;
  return buffer;
}

function playClickTransient(
  ctx: AudioContext,
  startTime: number,
  { frequency, endFrequency, q, gain, duration }: {
    frequency: number;
    endFrequency?: number;
    q: number;
    gain: number;
    duration: number;
  },
) {
  const source = ctx.createBufferSource();
  source.buffer = getNoiseBuffer(ctx);

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(frequency, startTime);
  if (endFrequency) filter.frequency.exponentialRampToValueAtTime(endFrequency, startTime + duration);
  filter.Q.setValueAtTime(q, startTime);

  const amp = ctx.createGain();
  amp.gain.setValueAtTime(gain, startTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  source.connect(filter);
  filter.connect(amp);
  amp.connect(ctx.destination);
  source.start(startTime);
  source.stop(startTime + duration);
}

function playBodyTone(
  ctx: AudioContext,
  startTime: number,
  { startFreq, endFreq, gain, duration }: { startFreq: number; endFreq: number; gain: number; duration: number },
) {
  const osc = ctx.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(startFreq, startTime);
  osc.frequency.exponentialRampToValueAtTime(endFreq, startTime + duration);

  const amp = ctx.createGain();
  amp.gain.setValueAtTime(gain, startTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc.connect(amp);
  amp.connect(ctx.destination);
  osc.start(startTime);
  osc.stop(startTime + duration);
}

function playSound(kind: HapticKind, direction: ToggleDirection) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  switch (kind) {
    case "toggle": {
      const isUp = direction === "up";
      playClickTransient(ctx, now, { frequency: isUp ? 2200 : 1450, q: 2.1, gain: 0.22, duration: 0.022 });
      playBodyTone(ctx, now, { startFreq: isUp ? 210 : 165, endFreq: isUp ? 95 : 70, gain: 0.14, duration: 0.02 });
      break;
    }
    case "expand": {
      playClickTransient(ctx, now, { frequency: 1200, endFrequency: 2100, q: 2.2, gain: 0.075, duration: 0.028 });
      playBodyTone(ctx, now, { startFreq: 240, endFreq: 350, gain: 0.055, duration: 0.038 });
      break;
    }
    case "collapse": {
      playClickTransient(ctx, now, { frequency: 1850, endFrequency: 950, q: 2.2, gain: 0.065, duration: 0.024 });
      playBodyTone(ctx, now, { startFreq: 310, endFreq: 180, gain: 0.048, duration: 0.032 });
      break;
    }
    case "open": {
      playClickTransient(ctx, now, { frequency: 2500, endFrequency: 3100, q: 2.5, gain: 0.05, duration: 0.022 });
      playBodyTone(ctx, now, { startFreq: 440, endFreq: 660, gain: 0.04, duration: 0.048 });
      break;
    }
    case "close": {
      playClickTransient(ctx, now, { frequency: 1700, endFrequency: 1150, q: 2.4, gain: 0.042, duration: 0.018 });
      playBodyTone(ctx, now, { startFreq: 420, endFreq: 270, gain: 0.032, duration: 0.036 });
      break;
    }
    case "step": {
      playClickTransient(ctx, now, { frequency: 3100, q: 3.1, gain: 0.042, duration: 0.008 });
      break;
    }
    case "selection": {
      playClickTransient(ctx, now, { frequency: 1950, q: 2.6, gain: 0.06, duration: 0.011 });
      playBodyTone(ctx, now, { startFreq: 620, endFreq: 520, gain: 0.038, duration: 0.026 });
      break;
    }
    case "navigate": {
      playClickTransient(ctx, now, { frequency: 1650, q: 2.4, gain: 0.065, duration: 0.013 });
      playBodyTone(ctx, now, { startFreq: 330, endFreq: 235, gain: 0.032, duration: 0.02 });
      break;
    }
    case "download": {
      playClickTransient(ctx, now, { frequency: 2050, q: 2.3, gain: 0.075, duration: 0.014 });
      playBodyTone(ctx, now + 0.032, { startFreq: 580, endFreq: 390, gain: 0.048, duration: 0.055 });
      break;
    }
    case "success": {
      playClickTransient(ctx, now, { frequency: 1900, q: 2.4, gain: 0.1, duration: 0.014 });
      playBodyTone(ctx, now + 0.038, { startFreq: 660, endFreq: 660, gain: 0.05, duration: 0.055 });
      playBodyTone(ctx, now + 0.088, { startFreq: 830, endFreq: 830, gain: 0.05, duration: 0.065 });
      break;
    }
    case "error": {
      playBodyTone(ctx, now, { startFreq: 220, endFreq: 190, gain: 0.052, duration: 0.04 });
      playBodyTone(ctx, now + 0.052, { startFreq: 175, endFreq: 150, gain: 0.052, duration: 0.048 });
      break;
    }
    case "hover": {
      playClickTransient(ctx, now, { frequency: 3600, q: 3.4, gain: 0.018, duration: 0.006 });
      break;
    }
    default: {
      playClickTransient(ctx, now, { frequency: 1750, q: 2.3, gain: 0.085, duration: 0.013 });
      break;
    }
  }
}

/**
 * Trigger subtle tactile feedback inside a user gesture:
 * - Synthesizes a cohesive Web Audio sound palette across desktop, iOS, and Android (works under media-src 'none').
 * - Also triggers navigator.vibrate() on supporting Android browsers unless reduced motion is preferred.
 */
export function triggerHaptic(kind: HapticKind = "tap", direction: ToggleDirection = "up") {
  if (!hasUserActivation() || isThrottled(kind)) return;

  if (soundEnabled) {
    try {
      playSound(kind, direction);
    } catch {
      // Audio playback is optional enhancement.
    }
  }

  const pattern = vibrationPatterns[kind];
  if (pattern && !prefersReducedMotion() && typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
    try {
      navigator.vibrate(pattern);
    } catch {
      // Ignore platforms that block vibration.
    }
  }
}
