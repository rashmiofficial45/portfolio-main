"use client";

import { useEffect, useId, useRef } from "react";
import { registerIosHapticTrigger, triggerHaptic, type HapticKind } from "@/lib/haptics";

const interactiveSelector = "a[href], button:not(:disabled), summary, [role='button']";
const selectionSelector = ".calendar-day, .activity-calendar-date, .search-result";

function hapticKindFor(target: Element): HapticKind {
  return target.matches(selectionSelector) ? "selection" : "tap";
}

/** Global, zero-visual touch/pointer haptic listener plus hidden iOS switch bridge. */
export default function PortfolioHaptics() {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const labelRef = useRef<HTMLLabelElement>(null);

  useEffect(() => {
    const input = inputRef.current;
    if (input) input.setAttribute("switch", "");

    registerIosHapticTrigger(() => {
      const label = labelRef.current;
      if (label) label.click();
    });

    function handleClick(event: MouseEvent) {
      if (!event.isTrusted || event.detail === 0) return;
      if (!(event.target instanceof Element)) return;
      if (event.target.closest("[data-haptic-bridge]")) return;

      const control = event.target.closest(interactiveSelector);
      if (!control || control.matches(".contact-copy")) return;
      if (control.getAttribute("aria-disabled") === "true") return;

      triggerHaptic(hapticKindFor(control));
    }

    document.addEventListener("click", handleClick, { passive: true });
    return () => {
      document.removeEventListener("click", handleClick);
      registerIosHapticTrigger(null);
    };
  }, []);

  return (
    <span
      data-haptic-bridge=""
      aria-hidden="true"
      onClick={(event) => event.stopPropagation()}
      style={{
        position: "fixed",
        insetBlockStart: 0,
        insetInlineStart: 0,
        width: 0,
        height: 0,
        overflow: "hidden",
        opacity: 0,
        pointerEvents: "none",
        clipPath: "inset(50%)",
      }}
    >
      <label ref={labelRef} htmlFor={inputId}>
        <input ref={inputRef} id={inputId} type="checkbox" tabIndex={-1} aria-hidden="true" />
      </label>
    </span>
  );
}
