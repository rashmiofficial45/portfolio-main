"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, type ComponentProps, type RefObject } from "react";

type Props = ComponentProps<typeof Link> & {
  href: string;
  returnTo: "project" | "browse" | "navigation";
};

/** Snapshot disclosures in DOM order so Back can restore multiple open cards, including a pending toggle. */
function expandedCards(activating?: Element | null) {
  return Array.from(document.querySelectorAll<HTMLDetailsElement>("main details"),
    item => item === activating ? !item.open : item.open);
}

// Attach this to a stable control. Filtered search results remount as the query changes.
export function useHomePageReturn(
  control: RefObject<HTMLElement | null>,
  returnTo: Props["returnTo"] | "search",
  href?: string,
) {
  const pageState = useRef<Record<string, unknown> | null>(null);

  function rememberPosition() {
    // Native fragment jumps (including search) create an entry without the page's router state.
    history.replaceState({
      ...(history.state ?? pageState.current),
      portfolioReturn: {
        href, returnTo, timeOrigin: performance.timeOrigin, scrollY: window.scrollY,
        expanded: expandedCards(),
      },
    }, "");
  }

  useLayoutEffect(() => {
    pageState.current = history.state;
    // Only reopen on history traversal within this document, never on a fresh reload.
    const target = history.state?.portfolioReturn;
    if (!target || target.href !== href || target.returnTo !== returnTo || target.timeOrigin !== performance.timeOrigin) return;
    // Restoring the original layout first keeps lower sections at the right offset.
    document.querySelectorAll<HTMLDetailsElement>("main details").forEach((item, index) => {
      item.open = target.expanded[index];
    });
    // Wait for the browser to restore its previous scroll offset before positioning the card.
    const frame = requestAnimationFrame(() => {
      if (returnTo === "navigation" || returnTo === "search") {
        control.current?.focus({ preventScroll: true });
        window.scrollTo({ top: target.scrollY, behavior: "instant" });
        return;
      }
      const anchor = returnTo === "project" ? control.current?.closest("details")?.querySelector("summary") : control.current;
      anchor?.focus({ preventScroll: true });
      anchor?.scrollIntoView({ block: returnTo === "project" ? "start" : "center", behavior: "instant" });
    });
    // A visitor can edit the restored cards, then use Forward without clicking a link.
    // Keep those changes on this history entry only.
    const main = document.querySelector("main");
    function syncCards(event: Event) {
      // Native toggle fires asynchronously, sometimes after Forward has changed the entry.
      // A summary click (including Enter/Space) precedes the browser's change to open.
      const activating = event.type === "click" && event.target instanceof Element
        ? event.target.closest("summary")?.parentElement : null;
      if (event.type === "click" && (!activating || event.defaultPrevented)) return;
      const current = history.state?.portfolioReturn;
      if (current?.timeOrigin !== performance.timeOrigin || current.href !== href || current.returnTo !== returnTo) return;
      const expanded = expandedCards(activating);
      if (expanded.every((open, index) => current.expanded[index] === open)) return;
      history.replaceState({
        ...history.state,
        portfolioReturn: { ...current, expanded, scrollY: window.scrollY },
      }, "");
    }
    main?.addEventListener("click", syncCards);
    main?.addEventListener("toggle", syncCards, true);
    return () => {
      cancelAnimationFrame(frame);
      main?.removeEventListener("click", syncCards);
      main?.removeEventListener("toggle", syncCards, true);
    };
  }, [control, href, returnTo]);

  return rememberPosition;
}

export default function HomePageLink({ href, returnTo, ...props }: Props) {
  const link = useRef<HTMLAnchorElement>(null);
  const rememberPosition = useHomePageReturn(link, returnTo, href);
  return <Link {...props} ref={link} href={href} onNavigate={rememberPosition} />;
}
