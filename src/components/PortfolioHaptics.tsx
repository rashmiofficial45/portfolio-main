"use client";

import { useEffect } from "react";
import { triggerHaptic, type HapticKind } from "@/lib/haptics";

const interactiveSelector = "a[href], button:not(:disabled), summary, [role='button']";
const specializedSelector = [
  ".contact-copy",
  ".theme-toggle",
  ".search-trigger",
  ".search-close",
  ".activity-date-trigger",
  ".activity-calendar-header button",
  ".activity-calendar-close",
].join(", ");
const selectionSelector = ".calendar-day, .activity-calendar-date, .search-result";
const navigateSelector = [
  ".portfolio-nav a",
  ".wordmark",
  ".portfolio-footer a",
  ".resources-browse",
  ".project-demo",
  ".project-links a",
  ".certification-link",
  ".resource-link",
  ".follow-links a",
  ".skill-badge a",
  ".profile-overview a",
  ".profile-resume-actions a",
].join(", ");
const hoverSelector = [
  ".project-summary",
  ".certification-link",
  ".resource-link",
  ".follow-links a",
  ".portfolio-nav a",
  ".search-trigger",
  ".theme-toggle",
].join(", ");

function hapticKindFor(control: Element): HapticKind {
  if (control.matches("summary")) {
    const details = control.closest("details");
    if (details) return details.open ? "collapse" : "expand";
  }
  if (control.matches("a[download]")) return "download";
  if (control.matches(selectionSelector)) return "selection";
  if (control.matches(navigateSelector)) return "navigate";
  return "tap";
}

/** Global passive listener for subtle semantic UI sounds and Android vibration. */
export default function PortfolioHaptics() {
  useEffect(() => {
    const fineHover = typeof window.matchMedia === "function"
      && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    function handleClick(event: MouseEvent) {
      if (!event.isTrusted || event.detail === 0) return;
      if (!(event.target instanceof Element)) return;

      const control = event.target.closest(interactiveSelector);
      if (!control || control.matches(specializedSelector) || control.matches("button.search-result")) return;
      if (control.getAttribute("aria-disabled") === "true") return;

      triggerHaptic(hapticKindFor(control));
    }

    let lastHovered: Element | null = null;
    function handlePointerEnter(event: PointerEvent) {
      if (!fineHover || event.pointerType !== "mouse") return;
      if (!(event.target instanceof Element)) return;

      const control = event.target.closest(hoverSelector);
      if (!control || control === lastHovered) return;
      lastHovered = control;
      triggerHaptic("hover");
    }

    function handlePointerLeave(event: PointerEvent) {
      if (lastHovered && event.target instanceof Element && event.target.closest(hoverSelector) === lastHovered) {
        lastHovered = null;
      }
    }

    document.addEventListener("click", handleClick, { passive: true });
    if (fineHover) {
      document.addEventListener("pointerenter", handlePointerEnter, { capture: true, passive: true });
      document.addEventListener("pointerleave", handlePointerLeave, { capture: true, passive: true });
    }
    return () => {
      document.removeEventListener("click", handleClick);
      document.removeEventListener("pointerenter", handlePointerEnter, true);
      document.removeEventListener("pointerleave", handlePointerLeave, true);
    };
  }, []);

  return null;
}
