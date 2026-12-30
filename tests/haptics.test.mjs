import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { registerIosHapticTrigger, triggerHaptic } from "../src/lib/haptics.ts";

const originalWindow = globalThis.window;
const originalNavigator = globalThis.navigator;
const originalHTMLInputElement = globalThis.HTMLInputElement;

function restoreGlobals() {
  Object.defineProperty(globalThis, "window", { value: originalWindow, configurable: true, writable: true });
  Object.defineProperty(globalThis, "navigator", { value: originalNavigator, configurable: true, writable: true });
  Object.defineProperty(globalThis, "HTMLInputElement", { value: originalHTMLInputElement, configurable: true, writable: true });
  registerIosHapticTrigger(null);
}

afterEach(restoreGlobals);

function setGlobals({ reduced = false, active = true, vibrate, supportsSwitch = false } = {}) {
  Object.defineProperty(globalThis, "window", {
    value: { matchMedia: () => ({ matches: reduced }) },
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
  function MockInput() {}
  if (supportsSwitch) MockInput.prototype.switch = false;
  Object.defineProperty(globalThis, "HTMLInputElement", {
    value: MockInput,
    configurable: true,
    writable: true,
  });
}

test("triggers expected navigator.vibrate patterns for tap, selection and success", () => {
  const calls = [];
  setGlobals({ vibrate: (pattern) => { calls.push(pattern); return true; } });
  triggerHaptic("tap");
  triggerHaptic("selection");
  triggerHaptic("success");
  assert.deepEqual(calls, [10, 6, [10, 35, 14]]);
});

test("skips haptics when reduced motion is preferred or user activation is absent", () => {
  const calls = [];
  setGlobals({ reduced: true, vibrate: (pattern) => { calls.push(pattern); return true; } });
  triggerHaptic("tap");
  setGlobals({ active: false, vibrate: (pattern) => { calls.push(pattern); return true; } });
  triggerHaptic("success");
  assert.deepEqual(calls, []);
});

test("falls back to iOS switch trigger only when navigator.vibrate is absent", () => {
  let switchCalls = 0;
  registerIosHapticTrigger(() => { switchCalls += 1; });

  setGlobals({ supportsSwitch: true });
  triggerHaptic("tap");
  assert.equal(switchCalls, 1);

  const vibrateCalls = [];
  setGlobals({ supportsSwitch: true, vibrate: (p) => { vibrateCalls.push(p); return true; } });
  triggerHaptic("tap");
  assert.equal(switchCalls, 1);
  assert.deepEqual(vibrateCalls, [10]);
});
