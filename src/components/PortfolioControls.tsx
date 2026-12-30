"use client";

import { useReducedMotion } from "motion/react";
import { useAnimate } from "motion/react-mini";
import { useTheme } from "next-themes";
import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import PortfolioSearch, { type SectionSearchLink } from "@/components/PortfolioSearch";
import ThemeToggle from "@/components/ThemeToggle";
import { setSoundEnabled as applySoundEnabled, triggerHaptic } from "@/lib/haptics";

const shortcutStorageKey = "portfolio-theme-shortcut";
const soundStorageKey = "portfolio-sound";

export default function PortfolioControls({ sectionLinks }: { sectionLinks: SectionSearchLink[] }) {
  const { resolvedTheme, setTheme } = useTheme();
  const reduceMotion = useReducedMotion();
  const [fadeLayer, animate] = useAnimate<HTMLSpanElement>();
  const fading = useRef(false);
  const [shortcutEnabled, setShortcutEnabled] = useState(true);
  const [soundEnabled, setSoundEnabledState] = useState(true);

  useEffect(() => {
    try {
      setShortcutEnabled(localStorage.getItem(shortcutStorageKey) !== "off");
      const savedSound = localStorage.getItem(soundStorageKey) !== "off";
      setSoundEnabledState(savedSound);
      applySoundEnabled(savedSound);
    } catch {
      // Preferences keep their defaults when storage is blocked.
    }
  }, []);

  function toggleShortcut() {
    const enabled = !shortcutEnabled;
    setShortcutEnabled(enabled);
    try {
      localStorage.setItem(shortcutStorageKey, enabled ? "on" : "off");
    } catch {
      // The preference still applies for the current page.
    }
  }

  function toggleSound() {
    const enabled = !soundEnabled;
    if (!enabled) triggerHaptic("close");
    setSoundEnabledState(enabled);
    applySoundEnabled(enabled);
    if (enabled) triggerHaptic("open");
    try {
      localStorage.setItem(soundStorageKey, enabled ? "on" : "off");
    } catch {
      // The preference still applies for the current page.
    }
  }

  const toggleTheme = useCallback(async () => {
    // The button and keyboard shortcut share a transition. Ignore overlapping requests until it completes.
    if (fading.current) return;

    const nextTheme = resolvedTheme === "dark" ? "light" : "dark";
    triggerHaptic("toggle", nextTheme === "light" ? "up" : "down");
    const layer = fadeLayer.current;
    if (reduceMotion || !layer || typeof layer.animate !== "function") {
      setTheme(nextTheme);
      return;
    }

    fading.current = true;
    try {
      await animate(layer, { opacity: 1 }, { duration: 0.42, ease: "easeInOut" });
      flushSync(() => setTheme(nextTheme));
      await animate(layer, { opacity: 0 }, { duration: 0.68, ease: "easeInOut" });
    } catch {
      setTheme(nextTheme);
    } finally {
      layer.style.opacity = "0";
      fading.current = false;
    }
  }, [animate, fadeLayer, reduceMotion, resolvedTheme, setTheme]);

  useEffect(() => {
    if (!shortcutEnabled) return;

    /** Leave plain D available to text fields, input methods and open dialogs. */
    function handleShortcut(event: KeyboardEvent) {
      if (event.key.toLowerCase() !== "d" || event.defaultPrevented || event.repeat ||
        event.isComposing || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;

      const target = event.target;
      if (target instanceof HTMLElement &&
        (target.closest("input, textarea, select, [role='textbox']") || target.isContentEditable)) return;
      if (document.querySelector("dialog[open]")) return;

      event.preventDefault();
      void toggleTheme();
    }

    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, [shortcutEnabled, toggleTheme]);

  return (
    <div className="toolbar">
      {/* Place new toolbar buttons in the desired Tab order alongside search and theme. */}
      <PortfolioSearch
        sectionLinks={sectionLinks}
        onToggleTheme={toggleTheme}
        shortcutEnabled={shortcutEnabled}
        onToggleShortcut={toggleShortcut}
        soundEnabled={soundEnabled}
        onToggleSound={toggleSound}
      />
      <ThemeToggle onToggle={toggleTheme} shortcutEnabled={shortcutEnabled} />
      <span ref={fadeLayer} className="theme-fade" aria-hidden="true" />
    </div>
  );
}
