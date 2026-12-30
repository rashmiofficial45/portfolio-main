"use client";

import { useEffect } from "react";
import { triggerHaptic, type HapticKind } from "@/lib/haptics";

const interactiveSelector = "a[href], button:not(:disabled), summary, [role='button']";
const selectionSelector = ".calendar-day, .activity-calendar-date, .search-result";

function hapticKindFor(target: Element): HapticKind {
  return target.matches(selectionSelector) ? "selection" : "tap";
}

/** Global passive click listener for subtle tactile audio + Android vibration feedback. */
export default function PortfolioHaptics() {
  useEffect(() => {
    function handleClick(event: MouseEvent) {
      if (!event.isTrusted || event.detail === 0) return;
      if (!(event.target instanceof Element)) return;

      const control = event.target.closest(interactiveSelector);
      // ThemeToggle and CopyContactButton trigger specialized feedback directly.
      if (!control || control.matches(".contact-copy, .theme-toggle")) return;
      if (control.getAttribute("aria-disabled") === "true") return;

      triggerHaptic(hapticKindFor(control));
    }

    document.addEventListener("click", handleClick, { passive: true });
    return () => document.removeEventListener("click", handleClick);
  }, []);

  return null;
}
