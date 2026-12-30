import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { isSoundEnabled, setSoundEnabled, triggerHaptic } from "../src/lib/haptics.ts";

const originalWindow = globalThis.window;
const originalNavigator = globalThis.navigator;
let activeAudioHandler = null;

class MockAudioContext {
  sampleRate = 48000;
  currentTime = 0;
  state = "running";
  destination = {};
  resume() { return Promise.resolve(); }
  createBuffer(channels, length) {
    const data = new Float32Array(length);
    return { getChannelData: () => data };
  }
  createBufferSource() {
    return {
      buffer: null,
      connect() {},
      start() { activeAudioHandler?.("noise"); },
      stop() {},
    };
  }
  createBiquadFilter() {
    return {
      type: "",
      frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {} },
      Q: { setValueAtTime() {} },
      connect() {},
    };
  }
  createOscillator() {
    return {
      type: "",
      frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {} },
      connect() {},
      start() { activeAudioHandler?.("tone"); },
      stop() {},
    };
  }
  createGain() {
    return {
      gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} },
      connect() {},
    };
  }
}

function restoreGlobals() {
  Object.defineProperty(globalThis, "window", { value: originalWindow, configurable: true, writable: true });
  Object.defineProperty(globalThis, "navigator", { value: originalNavigator, configurable: true, writable: true });
  activeAudioHandler = null;
  setSoundEnabled(true);
}

afterEach(restoreGlobals);

function setGlobals({ reduced = false, active = true, vibrate, onAudioStart } = {}) {
  activeAudioHandler = onAudioStart ?? null;
  Object.defineProperty(globalThis, "window", {
    value: {
      matchMedia: () => ({ matches: reduced }),
      AudioContext: onAudioStart ? MockAudioContext : undefined,
    },
    configurable: true,
    writable: true,
  });
  Object.defineProperty(globalThis, "navigator", {
    value: {
      userActivation: { hasBeenActive: active },
      ...(vibrate ? { vibrate } : {}),
    },
    configurable: true,
    writable: true,
  });
}

test("plays distinct Web Audio voices across the full subtle sound palette", () => {
  const sounds = [];
  const vibs = [];
  setGlobals({ onAudioStart: (s) => sounds.push(s), vibrate: (p) => { vibs.push(p); return true; } });
  for (const kind of [
    "toggle", "expand", "collapse", "open", "close",
    "step", "selection", "navigate", "download", "success", "error", "hover", "tap",
  ]) {
    triggerHaptic(kind);
  }
  assert.ok(sounds.length > 13, `expected layered voices, got ${sounds.length}`);
  assert.equal(vibs.length, 12); // hover intentionally does not vibrate
});

test("respects sound mute toggle while keeping vibration independent", () => {
  const sounds = [];
  const vibs = [];
  setGlobals({ onAudioStart: (s) => sounds.push(s), vibrate: (p) => { vibs.push(p); return true; } });
  setSoundEnabled(false);
  assert.equal(isSoundEnabled(), false);
  triggerHaptic("toggle", "down");
  assert.deepEqual(sounds, []);
  assert.deepEqual(vibs, [22]);
});

test("skips vibration when reduced motion is preferred and skips all when inactive", () => {
  const calls = [];
  const sounds = [];
  setGlobals({ reduced: true, vibrate: (p) => { calls.push(p); return true; }, onAudioStart: (s) => sounds.push(s) });
  triggerHaptic("toggle", "down");
  assert.deepEqual(calls, []);
  assert.equal(sounds.length, 2);

  calls.length = 0;
  sounds.length = 0;
  setGlobals({ active: false, vibrate: (p) => { calls.push(p); return true; }, onAudioStart: (s) => sounds.push(s) });
  triggerHaptic("success");
  assert.deepEqual(calls, []);
  assert.deepEqual(sounds, []);
});

test("throttles rapid hover ticks", async () => {
  await new Promise((resolve) => setTimeout(resolve, 110));
  const sounds = [];
  setGlobals({ onAudioStart: (s) => sounds.push(s) });
  triggerHaptic("hover");
  triggerHaptic("hover");
  assert.equal(sounds.length, 1);
});
