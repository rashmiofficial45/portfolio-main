"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { triggerHaptic } from "@/lib/haptics";

type CopyContactButtonProps = {
  label: string;
  value: string;
};

export default function CopyContactButton({ label, value }: CopyContactButtonProps) {
  const [feedback, setFeedback] = useState<"idle" | "copied" | "blocked">("idle");
  const resetTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(resetTimer.current), []);

  async function copyValue() {
    // A previous success timer could otherwise clear the next attempt’s feedback.
    clearTimeout(resetTimer.current);

    try {
      await navigator.clipboard.writeText(value);
      triggerHaptic("success");
      setFeedback("copied");
      resetTimer.current = setTimeout(() => setFeedback("idle"), 2400);
    } catch {
      triggerHaptic("selection");
      setFeedback("blocked");
    }
  }

  const copied = feedback === "copied";
  const Icon = copied ? Check : Copy;

  return (
    <>
      <button
        className="contact-copy"
        type="button"
        aria-label={`${copied ? "Copied" : "Copy"} ${label}`}
        onClick={copyValue}
      >
        <Icon size={20} aria-hidden="true" />
      </button>
      <span role="status" className={feedback === "blocked" ? "contact-copy-message" : "sr-only"}>
        {copied && `Copied ${label} to clipboard.`}
        {feedback === "blocked" && `Clipboard access is unavailable. Select the ${label} to copy it manually.`}
      </span>
    </>
  );
}
