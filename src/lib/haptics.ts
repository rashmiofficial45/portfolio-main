export type HapticKind = "tap" | "selection" | "success";

const patterns: Record<HapticKind, number | number[]> = {
  tap: 10,
  selection: 6,
  success: [10, 35, 14],
};

type SwitchTrigger = () => void;

let iosSwitchTrigger: SwitchTrigger | null = null;

/** Register the hidden native switch label used for Taptic Engine feedback on iOS Safari 17.4+. */
export function registerIosHapticTrigger(trigger: SwitchTrigger | null) {
  iosSwitchTrigger = trigger;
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

/**
 * Trigger subtle tactile feedback inside a user gesture:
 * - Uses navigator.vibrate() on Android Chrome/Edge/Firefox.
 * - Falls back to toggling a hidden native <input type="checkbox" switch> label on iOS Safari 17.4+.
 * - No-ops silently when unsupported, inactive, or prefers-reduced-motion is enabled.
 */
export function triggerHaptic(kind: HapticKind = "tap") {
  if (prefersReducedMotion() || !hasUserActivation()) return;

  if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
    try {
      navigator.vibrate(patterns[kind]);
    } catch {
      // Ignore platforms that block vibration.
    }
    return;
  }

  if (typeof HTMLInputElement !== "undefined" && "switch" in HTMLInputElement.prototype && iosSwitchTrigger) {
    try {
      iosSwitchTrigger();
    } catch {
      // Ignore environments that block synthetic switch toggles.
    }
  }
}
