export type HapticKind = "tap" | "selection" | "toggle" | "success";
export type ToggleDirection = "up" | "down";

const vibrationPatterns: Record<HapticKind, number | number[]> = {
  tap: 18,
  selection: 10,
  toggle: 22,
  success: [16, 42, 24],
};

let audioContext: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;

function prefersReducedMotion() {
  return typeof window !== "undefined"
    && typeof window.matchMedia === "function"
    && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function hasUserActivation() {
  if (typeof navigator === "undefined" || !("userActivation" in navigator)) return true;
  return navigator.userActivation.hasBeenActive;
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
  const duration = 0.03;
  const length = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const channel = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    // Decay quickly so the transient feels like a crisp mechanical click rather than hiss.
    channel[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 2.2);
  }
  noiseBuffer = buffer;
  return buffer;
}

function playClickTransient(
  ctx: AudioContext,
  startTime: number,
  { frequency, q, gain, duration }: { frequency: number; q: number; gain: number; duration: number },
) {
  const source = ctx.createBufferSource();
  source.buffer = getNoiseBuffer(ctx);

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(frequency, startTime);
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
  if (kind === "toggle") {
    const isUp = direction === "up";
    playClickTransient(ctx, now, {
      frequency: isUp ? 2200 : 1450,
      q: 2.1,
      gain: 0.22,
      duration: 0.022,
    });
    playBodyTone(ctx, now, {
      startFreq: isUp ? 210 : 165,
      endFreq: isUp ? 95 : 70,
      gain: 0.14,
      duration: 0.02,
    });
  } else if (kind === "success") {
    playClickTransient(ctx, now, { frequency: 1900, q: 2.4, gain: 0.12, duration: 0.015 });
    playBodyTone(ctx, now + 0.045, { startFreq: 740, endFreq: 980, gain: 0.06, duration: 0.055 });
  } else if (kind === "selection") {
    playClickTransient(ctx, now, { frequency: 2400, q: 2.6, gain: 0.07, duration: 0.01 });
  } else {
    playClickTransient(ctx, now, { frequency: 1750, q: 2.3, gain: 0.09, duration: 0.014 });
  }
}

/**
 * Trigger tactile feedback inside a user gesture:
 * - Synthesizes a subtle Web Audio click across desktop, iOS, and Android (works under media-src 'none').
 * - Also triggers navigator.vibrate() on supporting Android browsers unless reduced motion is preferred.
 */
export function triggerHaptic(kind: HapticKind = "tap", direction: ToggleDirection = "up") {
  if (!hasUserActivation()) return;

  try {
    playSound(kind, direction);
  } catch {
    // Audio playback is optional enhancement.
  }

  if (!prefersReducedMotion() && typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
    try {
      navigator.vibrate(vibrationPatterns[kind]);
    } catch {
      // Ignore platforms that block vibration.
    }
  }
}
