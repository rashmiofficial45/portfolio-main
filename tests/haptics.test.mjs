import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { triggerHaptic } from "../src/lib/haptics.ts";

const originalWindow = globalThis.window;
const originalNavigator = globalThis.navigator;

function restoreGlobals() {
  Object.defineProperty(globalThis, "window", { value: originalWindow, configurable: true, writable: true });
  Object.defineProperty(globalThis, "navigator", { value: originalNavigator, configurable: true, writable: true });
}

afterEach(restoreGlobals);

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
      frequency: { setValueAtTime() {} },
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

test("triggers expected navigator.vibrate patterns for tap, selection, toggle and success", () => {
  const calls = [];
  setGlobals({ vibrate: (pattern) => { calls.push(pattern); return true; } });
  triggerHaptic("tap");
  triggerHaptic("selection");
  triggerHaptic("toggle", "down");
  triggerHaptic("success");
  assert.deepEqual(calls, [18, 10, 22, [16, 42, 24]]);
});

test("plays synthesized Web Audio click on toggle and tap", () => {
  const sounds = [];
  setGlobals({ onAudioStart: (kind) => sounds.push(kind) });
  triggerHaptic("toggle", "up");
  triggerHaptic("tap");
  assert.deepEqual(sounds, ["noise", "tone", "noise"]);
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
