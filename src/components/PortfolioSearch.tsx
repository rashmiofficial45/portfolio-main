"use client";

import {
  ArrowUpRight, ChevronRight, Download, Github, Keyboard, Linkedin, Moon, Search, Volume2, VolumeX, X,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { useHomePageReturn } from "@/components/HomePageLink";
import { githubProfileUrl, linkedInProfileUrl, resume } from "@/data/profile";
import { triggerHaptic } from "@/lib/haptics";

type CommandLabel = {
  label: string;
  icon: ReactNode;
  keywords?: string;
};

export type SectionSearchLink = CommandLabel & { href: string; restoreOnBack?: boolean };

type LinkCommand = SectionSearchLink & { download?: string; external?: boolean };
type Command = LinkCommand | (CommandLabel & { run: () => void; shortcut?: string; pressed?: boolean });

const links: LinkCommand[] = [
  { label: "Download resume", href: resume.href, download: resume.filename, icon: <Download size={17} aria-hidden="true" />, keywords: "cv pdf" },
  { label: "GitHub profile", href: githubProfileUrl, external: true, icon: <Github size={17} aria-hidden="true" /> },
  { label: "LinkedIn", href: linkedInProfileUrl, external: true, icon: <Linkedin size={17} aria-hidden="true" /> },
];

function normalizeSearch(text: string) {
  return text.trim().toLowerCase().normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/(\w)[./](?=\w)/g, "$1"); // Node.js → nodejs, CI/CD → cicd
}

/** Prefer visible labels over aliases. Short queries such as “te” only match word prefixes. */
function searchRank(command: CommandLabel, query: string, terms: string[]) {
  const label = normalizeSearch(command.label);
  if (label === query) return 5;
  if (label.startsWith(query)) return 4;

  const labelWords = label.split(/\s+/);
  const keywords = normalizeSearch(command.keywords ?? "").split(/\s+/);
  // The weakest term sets the score, so one missing term rules out the command.
  return Math.min(...terms.map(term => {
    if (labelWords.some(word => word.startsWith(term))) return 3;
    if (term.length >= 3 && label.includes(term)) return 2;
    if (keywords.some(word => word.startsWith(term))) return 1;
    if (term.length >= 3 && keywords.some(word => word.includes(term))) return 0.5;
    return 0;
  }));
}

type PortfolioSearchProps = {
  sectionLinks: SectionSearchLink[];
  onToggleTheme: () => void;
  shortcutEnabled: boolean;
  onToggleShortcut: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
};

export default function PortfolioSearch({
  sectionLinks, onToggleTheme, shortcutEnabled, onToggleShortcut, soundEnabled, onToggleSound,
}: PortfolioSearchProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const rememberPosition = useHomePageReturn(trigger, "search");
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const searchText = normalizeSearch(query).replace(/\s+/g, " ");
  const groups: { title: string; commands: Command[] }[] = [
    { title: "Jump to", commands: sectionLinks },
    { title: "Links", commands: links },
    {
      title: "Preferences",
      commands: [
        { label: "Switch theme", icon: <Moon size={17} aria-hidden="true" />, keywords: "appearance dark light mode", run: onToggleTheme, shortcut: shortcutEnabled ? "D" : undefined },
        { label: "Single-key theme shortcut", icon: <Keyboard size={17} aria-hidden="true" />, keywords: "enable disable keyboard hotkeys", run: onToggleShortcut, pressed: shortcutEnabled },
        { label: "Sound effects", icon: soundEnabled ? <Volume2 size={17} aria-hidden="true" /> : <VolumeX size={17} aria-hidden="true" />, keywords: "audio click mute haptics", run: onToggleSound, pressed: soundEnabled },
      ],
    },
  ];
  const terms = searchText.split(" ");
  const matches = searchText ? groups
    .flatMap(({ commands }) => commands)
    .map(command => ({ command, rank: searchRank(command, searchText, terms) }))
    .filter(({ rank }) => rank > 0)
    .sort((first, second) => second.rank - first.rank)
    .map(({ command }) => command) : [];
  const results = searchText ? (matches.length ? [{ title: "Search results", commands: matches }] : []) : groups;

  const closeSearch = useCallback(() => {
    const panel = dialog.current;
    if (!panel?.open) return;
    triggerHaptic("close");
    panel.close();
    // A shortcut can open the dialog from a section with no focusable opener.
    if (panel.contains(document.activeElement)) trigger.current?.focus({ preventScroll: true });
    setQuery("");
  }, []);

  const toggleSearch = useCallback(() => {
    const panel = dialog.current;
    if (!panel) return;

    if (panel.open) {
      closeSearch();
      return;
    }

    const openSearch = () => {
      if (!panel.isConnected || panel.open) return;
      triggerHaptic("open");
      panel.showModal();
      panel.querySelector(".search-results")?.scrollTo(0, 0);
      input.current?.focus();
    };

    // Let the calendar restore page scrolling and focus before search takes over.
    const calendar = document.querySelector<HTMLDialogElement>(".activity-calendar-dialog[open]");
    if (calendar) {
      calendar.addEventListener("close", openSearch, { once: true });
      calendar.close();
    } else {
      openSearch();
    }
  }, [closeSearch]);

  useEffect(() => {
    function handleShortcut(event: globalThis.KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && !event.altKey && !event.shiftKey &&
        !event.isComposing && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (!event.repeat) toggleSearch();
      }
    }

    function handleHistory() {
      closeSearch();
      // Native history traversal can restore scrolling but leave Tab in the old section.
      const target = document.getElementById(location.hash.slice(1));
      if (target?.matches(".portfolio-section, #main-content")) target.focus({ preventScroll: true });
    }

    window.addEventListener("keydown", handleShortcut);
    window.addEventListener("popstate", handleHistory);
    return () => {
      window.removeEventListener("keydown", handleShortcut);
      window.removeEventListener("popstate", handleHistory);
    };
  }, [closeSearch, toggleSearch]);

  function handleNavigation(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.nativeEvent.isComposing) return;

    if (event.key === "Escape") {
      event.preventDefault();
      closeSearch();
      return;
    }

    // Let the browser keep editing the query after the user has arrowed into the results.
    if (event.target instanceof HTMLElement && event.target.matches(".search-result") &&
      !event.ctrlKey && !event.metaKey && !event.altKey &&
      (event.key === "Backspace" || (event.key.length === 1 &&
        (event.key !== " " || event.target instanceof HTMLAnchorElement)))) {
      input.current?.focus({ preventScroll: true });
      return;
    }

    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;

    const choices = Array.from(event.currentTarget.querySelectorAll<HTMLElement>(".search-result"));
    if (!choices.length) return;

    event.preventDefault();
    const index = choices.findIndex(choice => choice === document.activeElement);
    const next = event.key === "ArrowDown" ? (index + 1) % choices.length : index < 0 ? choices.length - 1 : index - 1;
    triggerHaptic("step");
    (choices[next] ?? input.current)?.focus();
  }

  return (
    <>
      <button
        ref={trigger}
        className="search-trigger"
        type="button"
        aria-haspopup="dialog"
        aria-keyshortcuts="Meta+K Control+K"
        onClick={toggleSearch}
      >
        <Search size={16} aria-hidden="true" />
        <span>Search<span className="sr-only"> portfolio</span></span>
        <kbd aria-hidden="true">⌘ K</kbd>
      </button>

      <dialog
        ref={dialog}
        className="search-dialog"
        aria-label="Search portfolio"
        onClose={event => {
          if (!event.currentTarget.open) setQuery("");
        }}
        onKeyDown={handleNavigation}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeSearch();
        }}
      >
        <form
          className="search-form"
          onSubmit={(event) => {
            event.preventDefault();
            dialog.current?.querySelector<HTMLElement>(".search-result")?.click();
          }}
        >
          <div className="search-field">
            <Search size={18} aria-hidden="true" />
            <input
              ref={input}
              type="search"
              aria-label="Find a section or command"
              placeholder="Find a section or command…"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                dialog.current?.querySelector(".search-results")?.scrollTo(0, 0);
              }}
            />
          </div>
          <button type="button" className="search-close" aria-label="Close search" onClick={closeSearch}>
            <X size={17} aria-hidden="true" />
          </button>
        </form>

        <div className="search-results">
          {results.map(({ title, commands }) => (
            <div key={title} className="command-group">
              <h2>{title}</h2>
              <ul aria-label={title}>
                {commands.map((command) => {
                  const label = <>{command.icon}<span>{command.label}</span></>;

                  return (
                    <li key={"href" in command ? command.href : command.label}>
                      {"href" in command && command.restoreOnBack ? (
                        <Link
                          className="search-result"
                          href={command.href}
                          prefetch={false}
                          onNavigate={rememberPosition}
                          onClick={() => dialog.current?.close()}
                        >
                          {label}<ChevronRight size={14} aria-hidden="true" />
                        </Link>
                      ) : "href" in command ? (
                        <a
                          className="search-result"
                          href={command.href}
                          download={command.download}
                          target={command.external ? "_blank" : undefined}
                          rel={command.external ? "noopener" : undefined}
                          onClick={() => dialog.current?.close()}
                        >
                          {label}
                          {command.download ? <Download size={14} aria-hidden="true" /> :
                            command.external ? <ArrowUpRight size={14} aria-hidden="true" /> : <ChevronRight size={14} aria-hidden="true" />}
                        </a>
                      ) : (
                        <button
                          className="search-result"
                          type="button"
                          aria-pressed={command.pressed}
                          onClick={() => {
                            if (command.pressed === undefined) closeSearch();
                            else if (command.label !== "Sound effects") triggerHaptic("tap");
                            command.run();
                          }}
                        >
                          {label}
                          {command.shortcut && <kbd>{command.shortcut}</kbd>}
                          {command.pressed !== undefined && (
                            <span className="command-state" aria-hidden="true">{command.pressed ? "On" : "Off"}</span>
                          )}
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
          {!results.length && <p className="search-empty" role="status">No matching commands.</p>}
        </div>

        <div className="command-footer" aria-hidden="true">
          <span><kbd>↑</kbd> <kbd>↓</kbd> Move</span>
          <span><kbd>↵</kbd> Open</span>
          <span><kbd>Esc</kbd> <kbd>⌘ K</kbd> Close</span>
        </div>
      </dialog>
    </>
  );
}
